import React from 'react';
import { TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Send } from 'react-native-gifted-chat';

const SendButton = (props: any) => {
  const { text, user, onSend, hasFileOrVoice } = props;

  return (
    <Send {...props}>
      <TouchableOpacity
        style={styles.sendButton}
        onPress={() => {
          if (text && onSend) {
            onSend(
              [
                {
                  _id: Date.now(),
                  text: text.trim(),
                  createdAt: new Date(),
                  user,
                  useResponsesAPI: hasFileOrVoice || false,
                },
              ],
              true
            );
          }
        }}
      >
      <Image source={require('../assets/images/direction.png')} style={styles.sendImage} />
      </TouchableOpacity>
    </Send>
  );
};

const styles = StyleSheet.create({
  sendButton: {
   marginTop:10,
  },
  sendImage:{width:30,height:30,resizeMode:'contain'},
});

export default SendButton;
