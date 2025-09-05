import React from 'react';
import { StatusBar, useColorScheme, View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GiftedChat } from 'react-native-gifted-chat';
import styles from './styles';
import AnimationIntro from '../../components/AnimationIntro';
import ChatBubble from '../../components/ChatBubble';
import RenderInputTool from '../../components/RenderInputTool';
import SendButton from '../../components/SendButton';
import SuggestedPrompts from '../../components/SuggestedPrompt';
import TypingIndicator from '../../components/TypingIndicator';
import ConversationModeSelector, { ConversationMode } from '../../components/ConversationModeSelector';
import { useEnhancedChatBot } from '../../hooks/useEnhancedChatBot';
import { useFileAndAudio } from '../../hooks/useAudioFile';
import { useTheme } from '../../context/ThemeContext';

interface ChatBotScreenProps {
  route?: any;
  navigation?: any;
  onIntroStateChange?: (showIntro: boolean) => void;
}

const ChatBotScreen = ({ route, onIntroStateChange }: ChatBotScreenProps) => {
  const { colors } = useTheme();
  const {
    messages,
    setMessages,
    onSend,
    showIntro,
    setShowIntro,
    isTyping,
  } = useEnhancedChatBot(route?.params?.conversationId);

  const { handleFileSelect, handleVoiceRecording } =
    useFileAndAudio(setMessages);
  const colorScheme = useColorScheme();
  const [showModeSelector, setShowModeSelector] = React.useState(false);
  const [currentMode, setCurrentMode] = React.useState<ConversationMode>({
    id: 'balanced',
    name: 'Balanced',
    description: 'Helpful and informative responses',
    systemPrompt: 'You are a helpful AI assistant. Provide balanced, informative, and accurate responses.',
    icon: '⚖️',
  });

  // Notify parent component about intro state changes
  React.useEffect(() => {
    onIntroStateChange?.(showIntro);
  }, [showIntro, onIntroStateChange]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <View style={[styles.headerContainer, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.modeButton, { backgroundColor: colors.surface }]}
          onPress={() => setShowModeSelector(true)}
        >
          <Text style={styles.modeIcon}>{currentMode.icon}</Text>
          <Text style={[styles.modeText, { color: colors.text }]}>{currentMode.name}</Text>
          <Text style={[styles.chevron, { color: colors.textSecondary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {showIntro && (
        <AnimationIntro onAnimationComplete={() => setShowIntro(false)} />
      )}

      {!showIntro && messages.length === 0 && (
        <View style={styles.welcomeContainer}>
          <Text style={[styles.welcomeText, { color: colors.text }]}>
            What's on your mind today?
          </Text>
        </View>
      )}

      <TypingIndicator isTyping={isTyping} />
      <GiftedChat
        messages={messages}
        onSend={onSend}
        user={{ _id: 1 }}
        placeholder="Message ChatBot..."
        alwaysShowSend
        showUserAvatar={false}
        renderAvatar={null}
        renderBubble={ChatBubble}
        renderInputToolbar={props => (
          <RenderInputTool
            {...props}
            onFileSelect={handleFileSelect}
            onRecordVoice={handleVoiceRecording}
          />
        )}
        renderSend={SendButton}
        renderChatFooter={() =>
          messages.length === 0 && (
            <SuggestedPrompts
              prompts={[
                { title: 'Explain React Native', text: "like I'm five years old" },
                { title: 'Suggest fun activities', text: 'for a family visiting San Francisco' },
                { title: 'How to optimize', text: 'my JavaScript code?' },
                { title: 'Write a short poem', text: 'about summer' },
              ]}
              onSelect={(prompt) =>
                onSend([
                  {
                    _id: Date.now(),
                    text: prompt,
                    createdAt: new Date(),
                    user: { _id: 1 },
                  },
                ])
              }
            />
          )
        }
        timeTextStyle={{
          left: styles.timeTextLeft,
          right: styles.timeTextRight,
        }}
      />

      <ConversationModeSelector
        visible={showModeSelector}
        onClose={() => setShowModeSelector(false)}
        onSelectMode={setCurrentMode}
        currentMode={currentMode}
      />
    </SafeAreaView>
  );
};

export default ChatBotScreen;
