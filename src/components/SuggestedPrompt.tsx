import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

interface Prompt {
  title: string;
  text: string;
}

interface SuggestedPromptsProps {
  prompts: Prompt[];
  onSelect: (prompt: string) => void;
}

const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({ prompts, onSelect }) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {prompts.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => onSelect(`${item.title} ${item.text}`)}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.text}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 16,
  },
  card: {
    backgroundColor: Colors.input,
    padding: 14,
    borderRadius: 10,
    width: 220,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color:Colors.dark
  },
  subtitle: {
    color: Colors.grey,
    fontSize: 14,
    fontWeight:'400'

  },
});

export default SuggestedPrompts;
