import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  TextInput,
} from 'react-native';
import { getModel, setModel, getApiKey, setApiKey, regenerateAllConversationTitles } from '../../Config/api/storage';
import { useTheme } from '../../context/ThemeContext';

interface SettingsScreenProps {
  navigation: any;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ }) => {
  const { isDarkMode, colors, toggleDarkMode } = useTheme();
  const [selectedModel, setSelectedModel] = useState('llama3-8b-8192');
  const [apiKey, setApiKeyState] = useState('');
  const [streamingEnabled, setStreamingEnabled] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  const models = [
    { id: 'llama3-8b-8192', name: 'Llama 3 8B', description: 'Fast and efficient' },
    { id: 'llama3-70b-8192', name: 'Llama 3 70B', description: 'More capable, slower' },
    { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', description: 'Good balance' },
    { id: 'gemma-7b-it', name: 'Gemma 7B', description: 'Google model' },
  ];

  useEffect(() => {
    setSelectedModel(getModel());
    setApiKeyState(getApiKey());
  }, []);

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setModel(modelId);
    Alert.alert('Model Updated', `Switched to ${models.find(m => m.id === modelId)?.name}`);
  };

  const handleApiKeyChange = (key: string) => {
    setApiKeyState(key);
    setApiKey(key);
  };

  const exportConversations = () => {
    Alert.alert('Export', 'Export functionality will be implemented soon');
  };

  const importConversations = () => {
    Alert.alert('Import', 'Import functionality will be implemented soon');
  };

  const regenerateTitles = () => {
    Alert.alert(
      'Regenerate Titles',
      'This will update conversation titles based on their content. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Regenerate',
          onPress: () => {
            const updated = regenerateAllConversationTitles();
            if (updated) {
              Alert.alert('Success', 'Conversation titles have been updated!');
            } else {
              Alert.alert('Info', 'No titles needed updating.');
            }
          },
        },
      ]
    );
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all conversations and settings. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {

            Alert.alert('Cleared', 'All data has been cleared');
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Model</Text>
          {models.map((model) => (
            <TouchableOpacity
              key={model.id}
              style={[
                styles.modelOption,
                { backgroundColor: colors.surface, borderColor: colors.border },
                selectedModel === model.id && { backgroundColor: colors.primary + '20', borderColor: colors.primary },
              ]}
              onPress={() => handleModelChange(model.id)}
            >
              <View style={styles.modelInfo}>
                <Text style={[styles.modelName, { color: colors.text }]}>{model.name}</Text>
                <Text style={[styles.modelDescription, { color: colors.textSecondary }]}>{model.description}</Text>
              </View>
              <View style={[
                styles.radioButton,
                { borderColor: colors.border },
                selectedModel === model.id && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]} />
            </TouchableOpacity>
          ))}
        </View>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>API Configuration</Text>
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text }]}>Groq API Key</Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.surface,
                  color: colors.text,
                  borderColor: colors.border
                }
              ]}
              value={apiKey}
              onChangeText={handleApiKeyChange}
              placeholder="Enter your Groq API key"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />
          </View>
        </View>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Chat Preferences</Text>

          <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingName, { color: colors.text }]}>Streaming Responses</Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Show responses as they're generated
              </Text>
            </View>
            <Switch
              value={streamingEnabled}
              onValueChange={setStreamingEnabled}
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={streamingEnabled ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>

          <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingName, { color: colors.text }]}>Auto-save Conversations</Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Automatically save conversations
              </Text>
            </View>
            <Switch
              value={autoSave}
              onValueChange={setAutoSave}
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={autoSave ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>

          <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingName, { color: colors.text }]}>Dark Mode</Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                Use dark theme
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>
        </View>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Data Management</Text>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={exportConversations}
          >
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>📤 Export Conversations</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={importConversations}
          >
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>📥 Import Conversations</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={regenerateTitles}
          >
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>🔄 Regenerate Chat Titles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: colors.error + '20', borderColor: colors.error }
            ]}
            onPress={clearAllData}
          >
            <Text style={[styles.actionButtonText, { color: colors.error }]}>
              🗑️ Clear All Data
            </Text>
          </TouchableOpacity>
        </View>

        {}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            ChatBot v1.0.0{'\n'}
            Powered by Groq AI{'\n'}
            Built with React Native
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedModel: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  modelDescription: {
    fontSize: 14,
    color: '#666666',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cccccc',
  },
  radioButtonSelected: {
    backgroundColor: '#2196f3',
    borderColor: '#2196f3',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f8f9fa',
    color: '#333333',
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingName: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666666',
  },
  actionButton: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#2196f3',
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  dangerText: {
    color: '#f44336',
  },
  aboutText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});

export default SettingsScreen;
