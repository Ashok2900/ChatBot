import { httpClient } from '../../api/client/httpClient';
import { sendMessage } from '../../api/services/chatService';
import { getApiKey } from '../../services/storage/storageService';
import { ChatMessage } from '../../types/api';
import { API_URL } from '@env';

export const fetchGroqAI = async (prompt: string, hasFileOrVoice: boolean = false): Promise<string> => {
  try {
    const apiKey = getApiKey();

    if (apiKey) {
      const messages: ChatMessage[] = [
        {
          role: 'user',
          content: prompt,
        },
      ];

      const response = await sendMessage(apiKey, messages);
      return response.choices[0]?.message?.content?.trim() || 'No response.';
    }

    if (API_URL) {
      const response = await httpClient.post<{ reply: string }>('/chat', {
        prompt,
        hasFileOrVoice,
      });

      return response.data.reply?.trim() || 'No response.';
    }

    throw new Error('No API configuration available');
  } catch (error) {
    console.error('fetchGroqAI error:', error);

    if (error && typeof error === 'object' && 'message' in error) {
      throw new Error(`AI Service Error: ${error.message}`);
    }

    throw new Error('Failed to get AI response');
  }
};
