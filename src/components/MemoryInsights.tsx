import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import enhancedMemoryService from '../services/memory/memoryService';
import { MemoryAnalytics, UserMemoryProfile } from '../types/memory';

interface MemoryInsightsProps {
  visible: boolean;
  onClose: () => void;
}

const MemoryInsights: React.FC<MemoryInsightsProps> = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const [analytics, setAnalytics] = useState<MemoryAnalytics | null>(null);
  const [userProfile, setUserProfile] = useState<UserMemoryProfile | null>(null);
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    if (visible) {
      loadMemoryData();
    }
  }, [visible]);

  const loadMemoryData = async () => {
    try {
      const analyticsData = enhancedMemoryService.getMemoryAnalytics();
      const profileData = enhancedMemoryService.getUserProfile();
      
      setAnalytics(analyticsData);
      setUserProfile(profileData);
    } catch (error) {
      console.error('Failed to load memory data:', error);
    }
  };

  if (!visible || !analytics || !userProfile) return null;

  const renderStatCard = (title: string, value: string | number, icon: string, color: string) => (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Text style={styles.statIconText}>{icon}</Text>
      </View>
      <View style={styles.statContent}>
        <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.statTitle, { color: colors.textSecondary }]}>{title}</Text>
      </View>
    </View>
  );

  const renderTopicChart = () => {
    const maxFrequency = Math.max(...analytics.topTopics.map(t => t.frequency));
    
    return (
      <View style={[styles.chartContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>
          🏷️ Most Discussed Topics
        </Text>
        {analytics.topTopics.slice(0, 5).map((topic, index) => (
          <View key={index} style={styles.topicRow}>
            <Text style={[styles.topicName, { color: colors.text }]}>
              {topic.topic}
            </Text>
            <View style={styles.topicBarContainer}>
              <View
                style={[
                  styles.topicBar,
                  {
                    width: `${(topic.frequency / maxFrequency) * 100}%`,
                    backgroundColor: getTopicColor(index),
                  },
                ]}
              />
              <Text style={[styles.topicFrequency, { color: colors.textSecondary }]}>
                {topic.frequency}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderCommunicationStyle = () => (
    <View style={[styles.styleContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.styleTitle, { color: colors.text }]}>
        💬 Your Communication Style
      </Text>
      
      <View style={styles.styleGrid}>
        <View style={styles.styleItem}>
          <Text style={[styles.styleLabel, { color: colors.textSecondary }]}>Tone</Text>
          <Text style={[styles.styleValue, { color: colors.text }]}>
            {userProfile.communicationStyle.preferredTone}
          </Text>
        </View>
        
        <View style={styles.styleItem}>
          <Text style={[styles.styleLabel, { color: colors.textSecondary }]}>Length</Text>
          <Text style={[styles.styleValue, { color: colors.text }]}>
            {userProfile.communicationStyle.responseLength}
          </Text>
        </View>
        
        <View style={styles.styleItem}>
          <Text style={[styles.styleLabel, { color: colors.textSecondary }]}>Level</Text>
          <Text style={[styles.styleValue, { color: colors.text }]}>
            {userProfile.communicationStyle.technicalLevel}
          </Text>
        </View>
        
        <View style={styles.styleItem}>
          <Text style={[styles.styleLabel, { color: colors.textSecondary }]}>Language</Text>
          <Text style={[styles.styleValue, { color: colors.text }]}>
            {userProfile.communicationStyle.languagePreference.toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderInterests = () => {
    if (!userProfile.personalInfo.interests.length) return null;
    
    return (
      <View style={[styles.interestsContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.interestsTitle, { color: colors.text }]}>
          ⭐ Your Interests
        </Text>
        <View style={styles.interestsGrid}>
          {userProfile.personalInfo.interests.slice(0, 6).map((interest, index) => (
            <View
              key={index}
              style={[
                styles.interestTag,
                { backgroundColor: getInterestColor(index) + '20' }
              ]}
            >
              <Text style={[styles.interestText, { color: getInterestColor(index) }]}>
                {interest}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderMemoryHealth = () => {
    const healthScore = Math.round(
      (analytics.userEngagementScore + analytics.memoryEfficiencyScore) * 50
    );
    
    return (
      <View style={[styles.healthContainer, { backgroundColor: colors.surface }]}>
        <Text style={[styles.healthTitle, { color: colors.text }]}>
          🧠 Memory Health Score
        </Text>
        <View style={styles.healthScoreContainer}>
          <Text style={[styles.healthScore, { color: getHealthColor(healthScore) }]}>
            {healthScore}%
          </Text>
          <Text style={[styles.healthDescription, { color: colors.textSecondary }]}>
            {getHealthDescription(healthScore)}
          </Text>
        </View>
        
        <View style={styles.healthMetrics}>
          <View style={styles.healthMetric}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Engagement
            </Text>
            <Text style={[styles.metricValue, { color: colors.text }]}>
              {Math.round(analytics.userEngagementScore * 100)}%
            </Text>
          </View>
          
          <View style={styles.healthMetric}>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>
              Efficiency
            </Text>
            <Text style={[styles.metricValue, { color: colors.text }]}>
              {Math.round(analytics.memoryEfficiencyScore * 100)}%
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            🧠 Memory Insights
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Stats Overview */}
          <View style={styles.statsGrid}>
            {renderStatCard(
              'Total Conversations',
              analytics.totalConversations,
              '💬',
              '#3b82f6'
            )}
            {renderStatCard(
              'Total Memories',
              analytics.totalMemories,
              '🧠',
              '#8b5cf6'
            )}
            {renderStatCard(
              'Avg Length',
              Math.round(analytics.averageConversationLength),
              '📏',
              '#10b981'
            )}
            {renderStatCard(
              'Growth Rate',
              `${Math.round(analytics.memoryGrowthRate * 100)}%`,
              '📈',
              '#f59e0b'
            )}
          </View>

          {/* Memory Health */}
          {renderMemoryHealth()}

          {/* Communication Style */}
          {renderCommunicationStyle()}

          {/* Top Topics */}
          {renderTopicChart()}

          {/* Interests */}
          {renderInterests()}
        </ScrollView>
      </View>
    </View>
  );
};

const getTopicColor = (index: number): string => {
  const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];
  return colors[index % colors.length];
};

const getInterestColor = (index: number): string => {
  const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
  return colors[index % colors.length];
};

const getHealthColor = (score: number): string => {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
};

const getHealthDescription = (score: number): string => {
  if (score >= 80) return 'Excellent memory retention and engagement';
  if (score >= 60) return 'Good memory performance with room for improvement';
  return 'Consider more regular conversations to improve memory';
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#6b7280',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statIconText: {
    fontSize: 18,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statTitle: {
    fontSize: 12,
    marginTop: 2,
  },
  healthContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  healthTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  healthScoreContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  healthScore: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  healthDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  healthMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  healthMetric: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  styleContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  styleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  styleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  styleItem: {
    width: '48%',
    marginBottom: 12,
  },
  styleLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  styleValue: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  chartContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  topicRow: {
    marginBottom: 12,
  },
  topicName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  topicBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topicBar: {
    height: 8,
    borderRadius: 4,
    flex: 1,
    marginRight: 8,
  },
  topicFrequency: {
    fontSize: 12,
    minWidth: 20,
  },
  interestsContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  interestsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  interestTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  interestText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});

export default MemoryInsights;
