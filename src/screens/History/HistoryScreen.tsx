import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Text, TouchableOpacity, View, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import styles from './styles';
import { getRecentConversations, type Conversation, refreshConversationsCache } from '../../Config/api/storage';
import { conversationEvents, CONVERSATION_EVENTS } from '../../utils/conversationEvents';
import { useTheme } from '../../context/ThemeContext';

interface ConversationListProps {
  navigation: {
    closeDrawer: () => void;
    navigate: (screen: string, params?: any) => void;
  };
}

interface ConversationItemProps {
  conversation: Conversation;
  onPress: (conv: Conversation) => void;
  colors: any;
}

const ConversationItem = React.memo<ConversationItemProps>(({ conversation, onPress, colors }) => {
  const formattedDate = useMemo(() => {
    try {
      return new Date(conversation.updatedAt).toLocaleString();
    } catch {
      return 'Invalid date';
    }
  }, [conversation.updatedAt]);

  const handlePress = useCallback(() => {
    onPress(conversation);
  }, [conversation, onPress]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.item, { backgroundColor: colors.surface }]}
      activeOpacity={0.7}
    >
      <View>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {conversation.title || 'Untitled'}
        </Text>
        <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
          {formattedDate}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

ConversationItem.displayName = 'ConversationItem';

const ConversationList: React.FC<ConversationListProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      setIsLoading(true);

      refreshConversationsCache();
      const convs = getRecentConversations(50);

      const uniqueConvs = convs.filter((conv, index, self) =>
        index === self.findIndex(c => c.id === conv.id)
      );

      setConversations(uniqueConvs);
      setRefreshKey(prev => prev + 1); // Force re-render
    } catch (error) {
      console.error('Failed to load conversations:', error);
      setConversations([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadConversations();
    setIsRefreshing(false);
  }, [loadConversations]);

  useFocusEffect(
    useCallback(() => {
      loadConversations();
    }, [loadConversations])
  );

  useEffect(() => {
    const handleTitleUpdate = () => {
      if (!isLoading && !isRefreshing) {
        loadConversations();
      }
    };

    const handleConversationsRefresh = () => {
      if (!isLoading && !isRefreshing) {
        loadConversations();
      }
    };

    conversationEvents.on(CONVERSATION_EVENTS.TITLE_UPDATED, handleTitleUpdate);
    conversationEvents.on(CONVERSATION_EVENTS.CONVERSATIONS_REFRESHED, handleConversationsRefresh);

    return () => {
      conversationEvents.off(CONVERSATION_EVENTS.TITLE_UPDATED, handleTitleUpdate);
      conversationEvents.off(CONVERSATION_EVENTS.CONVERSATIONS_REFRESHED, handleConversationsRefresh);
    };
  }, [loadConversations, isLoading, isRefreshing]);

  const handleSelect = useCallback((conv: Conversation) => {
    navigation.closeDrawer();
    navigation.navigate('ChatBot', { conversationId: conv.id });
  }, [navigation]);

  const renderItem = useCallback(({ item }: { item: Conversation }) => (
    <ConversationItem conversation={item} onPress={handleSelect} colors={colors} />
  ), [handleSelect, colors]);

  const keyExtractor = useCallback((item: Conversation, index: number) => `${item.id}-${index}-${refreshKey}`, [refreshKey]);

  const renderEmptyComponent = useCallback(() => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No conversations yet</Text>
      <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Start a new chat to see your history here</Text>
    </View>
  ), [colors]);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.header, { color: colors.text }]}>History</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading conversations...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.text }]}>History</Text>
      <FlatList
        data={conversations}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={renderEmptyComponent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#666"
            colors={['#666']}
          />
        }
        getItemLayout={(_data, index) => ({
          length: 60, // Approximate item height
          offset: 60 * index,
          index,
        })}
      />
    </View>
  );
};

export default ConversationList;