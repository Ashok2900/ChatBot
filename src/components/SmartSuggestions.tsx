import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface SmartSuggestionsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
  contextInfo?: {
    keyTopics?: string[];
    mood?: string;
    relatedConversations?: number;
  };
}

const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  suggestions,
  onSelect,
  contextInfo,
}) => {
  const { colors } = useTheme();
  const screenWidth = Dimensions.get('window').width;

  if (suggestions.length === 0) return null;

  const renderSuggestion = (suggestion: string, index: number) => (
    <TouchableOpacity
      key={index}
      style={[
        styles.suggestionCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          width: screenWidth * 0.7,
        },
      ]}
      onPress={() => onSelect(suggestion)}
      activeOpacity={0.7}
    >
      <Text style={[styles.suggestionText, { color: colors.text }]}>
        {suggestion}
      </Text>
      <View style={styles.suggestionIcon}>
        <Text style={styles.iconText}>✨</Text>
      </View>
    </TouchableOpacity>
  );

  const renderContextInfo = () => {
    if (!contextInfo) return null;

    return (
      <View style={[styles.contextContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.contextTitle, { color: colors.textSecondary }]}>
          💡 Smart Context
        </Text>
        
        {contextInfo.keyTopics && contextInfo.keyTopics.length > 0 && (
          <View style={styles.contextRow}>
            <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>
              Recent topics:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {contextInfo.keyTopics.slice(0, 3).map((topic, index) => (
                <View
                  key={index}
                  style={[styles.topicTag, { backgroundColor: colors.primary + '20' }]}
                >
                  <Text style={[styles.topicText, { color: colors.primary }]}>
                    {topic}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {contextInfo.mood && (
          <View style={styles.contextRow}>
            <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>
              Conversation mood:
            </Text>
            <View style={[styles.moodTag, { backgroundColor: getMoodColor(contextInfo.mood) + '20' }]}>
              <Text style={[styles.moodText, { color: getMoodColor(contextInfo.mood) }]}>
                {getMoodEmoji(contextInfo.mood)} {contextInfo.mood}
              </Text>
            </View>
          </View>
        )}

        {contextInfo.relatedConversations && contextInfo.relatedConversations > 0 && (
          <View style={styles.contextRow}>
            <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>
              Related conversations: {contextInfo.relatedConversations}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderContextInfo()}
      
      <View style={styles.suggestionsHeader}>
        <Text style={[styles.headerText, { color: colors.text }]}>
          💭 Smart Suggestions
        </Text>
        <Text style={[styles.headerSubtext, { color: colors.textSecondary }]}>
          Based on your conversation history
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.suggestionsContainer}
      >
        {suggestions.map(renderSuggestion)}
      </ScrollView>
    </View>
  );
};

const getMoodColor = (mood: string): string => {
  switch (mood) {
    case 'professional': return '#2563eb';
    case 'creative': return '#7c3aed';
    case 'technical': return '#059669';
    case 'supportive': return '#dc2626';
    case 'casual': return '#ea580c';
    default: return '#6b7280';
  }
};

const getMoodEmoji = (mood: string): string => {
  switch (mood) {
    case 'professional': return '💼';
    case 'creative': return '🎨';
    case 'technical': return '⚙️';
    case 'supportive': return '🤝';
    case 'casual': return '😊';
    default: return '💬';
  }
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  contextContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  contextTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  contextLabel: {
    fontSize: 12,
    marginRight: 8,
    minWidth: 80,
  },
  topicTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
  },
  topicText: {
    fontSize: 11,
    fontWeight: '500',
  },
  moodTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  suggestionsHeader: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  headerSubtext: {
    fontSize: 12,
  },
  suggestionsContainer: {
    paddingHorizontal: 16,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginRight: 12,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 60,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  suggestionIcon: {
    marginLeft: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 16,
  },
});

export default SmartSuggestions;
