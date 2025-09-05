import React from 'react';
import { Bubble } from 'react-native-gifted-chat';

const SimpleChatBubble = (props: any) => (
  <Bubble
    {...props}
    wrapperStyle={{
      left: {
        backgroundColor: '#2B2B2F',
        padding: 8,
        borderRadius: 18,
        marginBottom: 4,
      },
      right: {
        backgroundColor: '#0A84FF',
        padding: 8,
        borderRadius: 18,
        marginBottom: 4,
      },
    }}
    textStyle={{
      left: { color: '#FFFFFF', fontSize: 15, lineHeight: 20 },
      right: { color: '#FFFFFF', fontSize: 15, lineHeight: 20 },
    }}
  />
);

export default SimpleChatBubble;
