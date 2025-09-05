export type RootStackParamList = {
  Main: undefined;
  Chat: {
    conversationId?: string;
    mode?: ConversationMode;
  };
  Settings: undefined;
  History: undefined;
  Profile: undefined;
};

export type DrawerParamList = {
  ChatBot: {
    conversationId?: string;
  };
  History: undefined;
  Settings: undefined;
};

export type TabParamList = {
  Chat: undefined;
  History: undefined;
  Settings: undefined;
};

export interface ChatScreenProps {
  route: {
    params?: {
      conversationId?: string;
      mode?: ConversationMode;
    };
  };
  navigation: any;
}

export interface HistoryScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
    closeDrawer: () => void;
  };
}

export interface SettingsScreenProps {
  navigation: any;
}

export interface ConversationMode {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  icon: string;
  color?: string;
}

export interface NavigationState {
  index: number;
  routes: Array<{
    key: string;
    name: string;
    params?: any;
  }>;
}

export type NavigationAction =
  | { type: 'NAVIGATE'; payload: { name: string; params?: any } }
  | { type: 'GO_BACK' }
  | { type: 'RESET'; payload: NavigationState };

export default RootStackParamList;
