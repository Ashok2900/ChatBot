import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';

interface ConversationMode {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  icon: string;
}

interface ConversationModeSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelectMode: (mode: ConversationMode) => void;
  currentMode?: ConversationMode;
}

const conversationModes: ConversationMode[] = [
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Helpful and informative responses',
    systemPrompt: 'You are a helpful AI assistant. Provide balanced, informative, and accurate responses.',
    icon: '⚖️',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Imaginative and creative responses',
    systemPrompt: 'You are a creative AI assistant. Be imaginative, think outside the box, and provide creative solutions and ideas.',
    icon: '🎨',
  },
  {
    id: 'precise',
    name: 'Precise',
    description: 'Factual and concise responses',
    systemPrompt: 'You are a precise AI assistant. Provide factual, concise, and accurate information. Be direct and to the point.',
    icon: '🎯',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    description: 'Warm and conversational responses',
    systemPrompt: 'You are a friendly AI assistant. Be warm, conversational, and empathetic in your responses. Use a casual and approachable tone.',
    icon: '😊',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Formal and business-oriented responses',
    systemPrompt: 'You are a professional AI assistant. Maintain a formal, business-appropriate tone. Provide structured and professional responses.',
    icon: '💼',
  },
  {
    id: 'teacher',
    name: 'Teacher',
    description: 'Educational and explanatory responses',
    systemPrompt: 'You are an educational AI assistant. Explain concepts clearly, provide examples, and help users learn. Break down complex topics into understandable parts.',
    icon: '👨‍🏫',
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Technical and code-focused responses',
    systemPrompt: 'You are a developer-focused AI assistant. Provide technical solutions, code examples, and programming guidance. Be precise with technical details.',
    icon: '👨‍💻',
  },
  {
    id: 'analyst',
    name: 'Analyst',
    description: 'Data-driven and analytical responses',
    systemPrompt: 'You are an analytical AI assistant. Provide data-driven insights, logical analysis, and structured reasoning. Focus on facts and evidence.',
    icon: '📊',
  },
];

const ConversationModeSelector: React.FC<ConversationModeSelectorProps> = ({
  visible,
  onClose,
  onSelectMode,
  currentMode,
}) => {
  const handleSelectMode = (mode: ConversationMode) => {
    onSelectMode(mode);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Conversation Mode</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>
          Choose how the AI should respond to your messages
        </Text>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {conversationModes.map((mode) => (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeCard,
                currentMode?.id === mode.id && styles.selectedModeCard,
              ]}
              onPress={() => handleSelectMode(mode)}
            >
              <View style={styles.modeHeader}>
                <Text style={styles.modeIcon}>{mode.icon}</Text>
                <View style={styles.modeInfo}>
                  <Text style={styles.modeName}>{mode.name}</Text>
                  <Text style={styles.modeDescription}>{mode.description}</Text>
                </View>
                {currentMode?.id === mode.id && (
                  <View style={styles.selectedIndicator}>
                    <Text style={styles.checkmark}>✓</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2C2C2E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  modeCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedModeCard: {
    borderColor: '#0A84FF',
    backgroundColor: '#0A84FF15',
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modeIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  modeDescription: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
  },
  selectedIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0A84FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default ConversationModeSelector;
export type { ConversationMode };
