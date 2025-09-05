import React from 'react';
import { StyleSheet} from 'react-native';
import { InputToolbar, Composer } from 'react-native-gifted-chat';

const RenderInputTool = (props: any) => {
  return (
    <InputToolbar
      {...props}
      containerStyle={styles.container}
      primaryStyle={styles.primary}
      renderComposer={(composerProps) => (
        <Composer
          {...composerProps}
          textInputStyle={styles.input}
          placeholderTextColor="#888"
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F1F1F1',
    borderRadius: 30,
    marginHorizontal: 12,
    borderTopWidth: 0,
    paddingHorizontal: 8,
    marginBottom:20
  },
  input: {
    color: '#000',
    backgroundColor: 'transparent',
    fontSize: 16,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  primary:{ alignItems: 'center' }
});

export default RenderInputTool;
