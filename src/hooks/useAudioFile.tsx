import * as DocumentPicker from '@react-native-documents/picker';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import RNFS from 'react-native-fs';
import { MyMessage } from '../Config/api/storage';
import { GiftedChat } from 'react-native-gifted-chat';

const audioRecorderPlayer = new AudioRecorderPlayer();

export const useFileAndAudio = (setMessages: any) => {
  const handleFileSelect = async () => {
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        allowMultiSelection: false,
      });
      if (res && res.length > 0) {
        const file = res[0];
        const fileMessage: MyMessage = {
          _id: Date.now(),
          text: '',
          createdAt: new Date(),
          user: { _id: 1 },
          image: file.type?.startsWith('image') ? file.uri : undefined,
          video: file.type?.startsWith('video') ? file.uri : undefined,
        };
        setMessages((prev: any) => GiftedChat.append(prev, [fileMessage]));
      }
    } catch (err) {
      console.warn('File pick cancelled or failed', err);
    }
  };

  const handleVoiceRecording = async () => {
    const path = `${RNFS.DocumentDirectoryPath}/voice-${Date.now()}.mp4`;
    await audioRecorderPlayer.startRecorder(path);
    setTimeout(async () => {
      const result = await audioRecorderPlayer.stopRecorder();
      const voiceMessage: MyMessage = {
        _id: Date.now(),
        text: '[Voice Message]',
        createdAt: new Date(),
        user: { _id: 1 },
        audio: result,
      };
      setMessages((prev: any) => GiftedChat.append(prev, [voiceMessage]));
    }, 5000);
  };

  return { handleFileSelect, handleVoiceRecording };
};
