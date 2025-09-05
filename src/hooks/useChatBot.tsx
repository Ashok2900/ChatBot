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

export const useChatBot = (conversationId?: string) => {
    const [messages, setMessages] = useState<MyMessage[]>([]);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [showIntro, setShowIntro] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (conversationId) {
            const convMessages = getConversationMessages(conversationId);
            const conv = getConversations().find(c => c.id === conversationId);
            if (conv) {
                setConversation(conv);
                setMessages(convMessages);
                return;
            }
        }
        const newConv = createNewConversation();
        setConversation(newConv);
        setMessages([]);
        setShowIntro(true);
    }, [conversationId]);

    useEffect(() => {
        if (!conversation) return;

        const timeoutId = setTimeout(() => {
            saveConversation({
                ...conversation,
                messages,
                updatedAt: new Date().toISOString(),
            });
        }, 500); // Debounce by 500ms

        return () => clearTimeout(timeoutId);
    }, [messages, conversation]);

    useEffect(() => {
        const s = createSocket(API_URL);
        socketRef.current = s;
        s.on('connect', () => console.log('socket connected', s.id));
        s.on('disconnect', () => console.log('socket disconnected'));
        return () => { s.disconnect(); }
    }, []);

    const onSend = useCallback(
        async (newMessages: MyMessage[] = []) => {
            setMessages(prev => GiftedChat.append(prev, newMessages));
            setIsTyping(true);
            const userMessage = newMessages[0].text;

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
            history.push({ role: 'user', content: userMessage });

            if (!s || !s.connected) {
                try {
                    const reply = await fetchGroqAI(userMessage);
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
                prompt: userMessage,
                conversationId: conversation?.id,
                history,
            });
        },
        [messages, conversation]
    );

    return { messages, setMessages, onSend, showIntro, setShowIntro, isTyping };
};
