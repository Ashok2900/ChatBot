import { useCallback, useEffect, useRef, useState } from 'react';
import { GiftedChat } from 'react-native-gifted-chat';
import { Socket } from 'socket.io-client';
import {
    MyMessage,
    Conversation,
    getConversationMessages,
    saveConversation,
    createNewConversation,
    getConversations,
    updateConversationTitle,
} from '../Config/api/storage';
import { API_URL } from '@env';
import { fetchGroqAI } from '../Config/api/action';
import { createSocket } from '../Config/socket/socketClient';
import enhancedMemoryService from '../services/memory/memoryService';
import { ContextInjection, ConversationContext } from '../types/memory';

export const useEnhancedChatBot = (conversationId?: string) => {
    const [messages, setMessages] = useState<MyMessage[]>([]);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [showIntro, setShowIntro] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [contextInjection, setContextInjection] = useState<ContextInjection | null>(null);
    const [smartSuggestions, setSmartSuggestions] = useState<string[]>([]);
    const socketRef = useRef<Socket | null>(null);

    // Load conversation with enhanced context
    useEffect(() => {
        if (conversationId) {
            const convMessages = getConversationMessages(conversationId);
            const conv = getConversations().find(c => c.id === conversationId);
            if (conv) {
                setConversation(conv);
                setMessages(convMessages);
                
                // Load enhanced context for this conversation
                const context = enhancedMemoryService.getContextForConversation(conversationId);
                setContextInjection(context);
                
                // Generate smart suggestions based on context
                generateSmartSuggestions(context, convMessages);
                return;
            }
        }
        
        const newConv = createNewConversation();
        setConversation(newConv);
        setMessages([]);
        setShowIntro(true);
        
        // Load user profile for new conversations
        const userProfile = enhancedMemoryService.getUserProfile();
        if (userProfile) {
            const context = enhancedMemoryService.getContextForConversation(newConv.id);
            setContextInjection(context);
            generateSmartSuggestions(context, []);
        }
    }, [conversationId]);

    // Save enhanced conversation data
    useEffect(() => {
        if (!conversation || messages.length === 0) return;

        const timeoutId = setTimeout(() => {
            // Save to original storage
            saveConversation({
                ...conversation,
                messages,
                updatedAt: new Date().toISOString(),
            });

            // Save to enhanced memory service
            enhancedMemoryService.saveEnhancedConversation(
                conversation.id,
                messages,
                {
                    title: conversation.title,
                    model: conversation.model,
                    systemPrompt: conversation.systemPrompt,
                }
            );

            // Update context injection after saving
            const updatedContext = enhancedMemoryService.getContextForConversation(conversation.id);
            setContextInjection(updatedContext);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [messages, conversation]);

    // Socket setup
    useEffect(() => {
        const s = createSocket(API_URL);
        socketRef.current = s;
        s.on('connect', () => console.log('socket connected', s.id));
        s.on('disconnect', () => console.log('socket disconnected'));
        return () => { s.disconnect(); }
    }, []);

    const generateSmartSuggestions = useCallback((context: ContextInjection, currentMessages: MyMessage[]) => {
        const suggestions: string[] = [];
        
        // Generate suggestions based on user profile
        if (context.userProfile?.personalInfo?.interests) {
            const interests = context.userProfile.personalInfo.interests.slice(0, 2);
            interests.forEach(interest => {
                suggestions.push(`Tell me more about ${interest}`);
            });
        }

        // Generate suggestions based on related conversations
        if (context.relatedConversations.length > 0) {
            const relatedTopics = context.relatedConversations[0].keyTopics.slice(0, 2);
            relatedTopics.forEach(topic => {
                suggestions.push(`Continue our discussion about ${topic}`);
            });
        }

        // Generate suggestions based on conversation context
        if (currentMessages.length > 0) {
            const lastUserMessage = currentMessages.find(m => m.user._id === 1);
            if (lastUserMessage) {
                suggestions.push('Can you elaborate on that?');
                suggestions.push('What are the next steps?');
            }
        } else {
            // Default suggestions for new conversations
            suggestions.push('Help me learn something new');
            suggestions.push('Let\'s have a creative discussion');
            suggestions.push('I need help with a problem');
        }

        setSmartSuggestions(suggestions.slice(0, 4));
    }, []);

    const buildEnhancedPrompt = useCallback((userMessage: string, history: any[]): string => {
        if (!contextInjection) return userMessage;

        let enhancedPrompt = '';

        // Add user profile context
        if (contextInjection.userProfile) {
            const profile = contextInjection.userProfile;
            enhancedPrompt += `[User Context: `;
            
            if (profile.personalInfo?.profession) {
                enhancedPrompt += `Profession: ${profile.personalInfo.profession}. `;
            }
            
            if (profile.communicationStyle) {
                enhancedPrompt += `Prefers ${profile.communicationStyle.responseLength} responses in a ${profile.communicationStyle.preferredTone} tone at ${profile.communicationStyle.technicalLevel} level. `;
            }
            
            if (profile.personalInfo?.interests && profile.personalInfo.interests.length > 0) {
                enhancedPrompt += `Interested in: ${profile.personalInfo.interests.slice(0, 3).join(', ')}. `;
            }
            
            enhancedPrompt += `] `;
        }

        // Add relevant memories
        if (contextInjection.relevantMemories.length > 0) {
            enhancedPrompt += `[Relevant Context: `;
            contextInjection.relevantMemories.slice(0, 2).forEach(memory => {
                enhancedPrompt += `"${memory.summary}" `;
            });
            enhancedPrompt += `] `;
        }

        // Add related conversation context
        if (contextInjection.relatedConversations.length > 0) {
            const relatedConv = contextInjection.relatedConversations[0];
            enhancedPrompt += `[Previous Discussion: We previously talked about ${relatedConv.keyTopics.slice(0, 2).join(', ')}] `;
        }

        // Add current context
        if (contextInjection.currentContext) {
            enhancedPrompt += `[Current: ${contextInjection.currentContext.timeOfDay}] `;
        }

        enhancedPrompt += userMessage;
        return enhancedPrompt;
    }, [contextInjection]);

    const onSend = useCallback(
        async (newMessages: MyMessage[] = []) => {
            setMessages(prev => GiftedChat.append(prev, newMessages));
            setIsTyping(true);
            const userMessage = newMessages[0].text;

            // Update conversation title if it's the first message
            if (conversation && messages.length === 0 && userMessage) {
                updateConversationTitle(conversation.id, userMessage);

                const updatedConversations = getConversations();
                const updatedConv = updatedConversations.find(c => c.id === conversation.id);
                if (updatedConv) {
                    setConversation(updatedConv);
                }
            }

            const aiId = Date.now() + 1;
            const aiMessage: MyMessage = {
                _id: aiId,
                text: 'Thinking...',
                createdAt: new Date(),
                user: { _id: 2, name: 'AI' },
            };
            setMessages(prev => GiftedChat.append(prev, [aiMessage]));

            const s = socketRef.current;
            const history = messages.slice().reverse().map(m => ({
                role: m.user._id === 1 ? 'user' : 'assistant',
                content: m.text,
            }));

            // Build enhanced prompt with context
            const enhancedUserMessage = buildEnhancedPrompt(userMessage, history);
            history.push({ role: 'user', content: enhancedUserMessage });

            if (!s || !s.connected) {
                try {
                    const reply = await fetchGroqAI(enhancedUserMessage);
                    setMessages(prev =>
                        prev.map(m => (m._id === aiId ? { ...m, text: reply } : m))
                    );
                } catch (error: any) {
                    setMessages(prev =>
                        prev.map(m =>
                            m._id === aiId
                                ? { ...m, text: 'Error: ' + (error || 'Unknown error') }
                                : m
                        )
                    );
                } finally {
                    setIsTyping(false);
                }
                return;
            }

            let buffer = '';
            const partialHandler = ({ conversationId: id, chunk }: any) => {
                if (id !== conversation?.id) return;
                buffer += chunk;
                setMessages(prev =>
                    prev.map(m => (m._id === aiId ? { ...m, text: buffer } : m))
                );
            };
            
            const doneHandler = () => {
                s.off('partial', partialHandler);
                s.off('done', doneHandler);
                s.off('error', errorHandler);
                setIsTyping(false);
                
                // Update smart suggestions after AI response
                if (contextInjection) {
                    generateSmartSuggestions(contextInjection, [...messages, newMessages[0], { ...aiMessage, text: buffer }]);
                }
            };
            
            const errorHandler = (err: { message: string }) => {
                s.off('partial', partialHandler);
                s.off('done', doneHandler);
                s.off('error', errorHandler);
                setIsTyping(false);
                setMessages(prev =>
                    prev.map(m =>
                        m._id === aiId ? { ...m, text: 'Error: ' + err.message } : m
                    )
                );
            };

            s.on('partial', partialHandler);
            s.on('done', doneHandler);
            s.on('error', errorHandler);

            s.emit('start_chat', {
                prompt: enhancedUserMessage,
                conversationId: conversation?.id,
                history,
            });
        },
        [messages, conversation, contextInjection, buildEnhancedPrompt, generateSmartSuggestions]
    );

    // Get conversation insights
    const getConversationInsights = useCallback(() => {
        if (!conversation) return null;
        
        const enhancedConversations = enhancedMemoryService.getEnhancedConversations();
        const currentConversation = enhancedConversations.find(c => c.id === conversation.id);
        
        return {
            keyTopics: currentConversation?.keyTopics || [],
            mood: currentConversation?.conversationMood || 'casual',
            relatedConversations: currentConversation?.relatedConversations || [],
            userPreferences: currentConversation?.userPreferences,
            summary: currentConversation?.summary,
        };
    }, [conversation]);

    // Get memory analytics
    const getMemoryAnalytics = useCallback(() => {
        return enhancedMemoryService.getMemoryAnalytics();
    }, []);

    // Search across all conversations
    const searchConversations = useCallback((query: string) => {
        return enhancedMemoryService.searchSemanticMemories({
            query,
            limit: 10,
            minRelevanceScore: 0.1,
        });
    }, []);

    return {
        messages,
        setMessages,
        onSend,
        showIntro,
        setShowIntro,
        isTyping,
        // Enhanced memory features work behind the scenes
        // No UI components needed - just smarter conversations
    };
};
