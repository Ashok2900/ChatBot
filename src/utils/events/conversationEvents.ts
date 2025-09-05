type EventCallback = (data?: any) => void;

class ConversationEventEmitter {
  private listeners: { [key: string]: EventCallback[] } = {};

  on(event: string, callback: EventCallback): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: EventCallback): void {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  emit(event: string, data?: any): void {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    });
  }

  removeAllListeners(event?: string): void {
    if (event) {
      delete this.listeners[event];
    } else {
      this.listeners = {};
    }
  }

  getListenerCount(event: string): number {
    return this.listeners[event]?.length || 0;
  }
}

export const conversationEvents = new ConversationEventEmitter();

export const CONVERSATION_EVENTS = {
  TITLE_UPDATED: 'title_updated',
  CONVERSATION_CREATED: 'conversation_created',
  CONVERSATION_UPDATED: 'conversation_updated',
  CONVERSATION_DELETED: 'conversation_deleted',
  CONVERSATIONS_REFRESHED: 'conversations_refreshed',
  CONVERSATIONS_CLEARED: 'conversations_cleared',
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received',
  TYPING_START: 'typing_start',
  TYPING_END: 'typing_end',
} as const;

export type ConversationEventType = typeof CONVERSATION_EVENTS[keyof typeof CONVERSATION_EVENTS];

export default conversationEvents;
