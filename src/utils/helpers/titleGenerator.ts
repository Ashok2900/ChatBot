const QUESTION_STARTERS = [
  'how', 'what', 'why', 'when', 'where', 'who', 'can', 'could',
  'should', 'would', 'is', 'are', 'do', 'does', 'did', 'will'
];

const ACTION_WORDS = [
  'help', 'explain', 'create', 'make', 'build', 'write', 'code',
  'develop', 'design', 'solve', 'fix', 'debug', 'teach', 'show',
  'tell', 'generate', 'calculate', 'analyze', 'review'
];

const TOPIC_KEYWORDS = [
  'about', 'regarding', 'concerning', 'on', 'for', 'with',
  'using', 'in', 'to', 'from'
];

const CODE_KEYWORDS = [
  'function', 'class', 'method', 'variable', 'array', 'object',
  'javascript', 'python', 'react', 'node', 'api', 'database',
  'sql', 'html', 'css', 'typescript', 'java', 'c++', 'swift'
];

const isQuestion = (words: string[]): boolean => {
  return QUESTION_STARTERS.includes(words[0]);
};

const isActionRequest = (words: string[]): boolean => {
  return ACTION_WORDS.some(action => words.includes(action));
};

const isTopicBased = (words: string[]): boolean => {
  return TOPIC_KEYWORDS.some(keyword => words.includes(keyword));
};

const isCodeRelated = (words: string[]): boolean => {
  return CODE_KEYWORDS.some(keyword => words.includes(keyword));
};

export const generateTitle = (firstMessage: string): string => {
  if (!firstMessage || firstMessage.trim().length === 0) {
    return 'New Chat';
  }

  const cleanMessage = firstMessage.trim();

  if (cleanMessage.length <= 35) {
    return cleanMessage;
  }

  const words = cleanMessage.toLowerCase().split(/\s+/);
  let title = '';

  if (isQuestion(words)) {
    title = handleQuestion(cleanMessage, words);
  } else if (isActionRequest(words)) {
    title = handleActionRequest(cleanMessage, words);
  } else if (isTopicBased(words)) {
    title = handleTopicBased(cleanMessage, words);
  } else if (isCodeRelated(words)) {
    title = handleCodeRelated(cleanMessage);
  } else {
    title = handleGeneric(cleanMessage);
  }

  return finalizeTitle(title, cleanMessage);
};

const handleQuestion = (cleanMessage: string, words: string[]): string => {
  if (words[0] === 'how' && words[1] === 'to') {
    return cleanMessage.split(' ').slice(0, 7).join(' ');
  } else if (words[0] === 'what' && words[1] === 'is') {
    return cleanMessage.split(' ').slice(0, 6).join(' ');
  } else {
    return cleanMessage.split(' ').slice(0, 6).join(' ');
  }
};

const handleActionRequest = (cleanMessage: string, words: string[]): string => {
  const actionIndex = words.findIndex(word => ACTION_WORDS.includes(word));
  if (actionIndex !== -1) {
    const startIndex = Math.max(0, actionIndex - 1);
    const endIndex = Math.min(words.length, actionIndex + 5);
    return cleanMessage.split(' ').slice(startIndex, endIndex).join(' ');
  }
  return cleanMessage.split(' ').slice(0, 5).join(' ');
};

const handleTopicBased = (cleanMessage: string, words: string[]): string => {
  const keywordIndex = words.findIndex(word => TOPIC_KEYWORDS.includes(word));
  if (keywordIndex !== -1 && keywordIndex < words.length - 1) {
    const startIndex = Math.max(0, keywordIndex - 2);
    const endIndex = Math.min(words.length, keywordIndex + 4);
    return cleanMessage.split(' ').slice(startIndex, endIndex).join(' ');
  }
  return cleanMessage.split(' ').slice(0, 5).join(' ');
};

const handleCodeRelated = (cleanMessage: string): string => {
  return cleanMessage.split(' ').slice(0, 6).join(' ');
};

const handleGeneric = (cleanMessage: string): string => {
  return cleanMessage.split(' ').slice(0, 5).join(' ');
};

const finalizeTitle = (title: string, originalMessage: string): string => {
  if (title.length > 40) {
    title = title.substring(0, 40);
    const lastSpace = title.lastIndexOf(' ');
    if (lastSpace > 20) {
      title = title.substring(0, lastSpace);
    }
  }

  if (title.length < originalMessage.length && !title.match(/[.!?]$/)) {
    title += '...';
  }

  title = title.trim();
  if (title.length > 0) {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return title || 'New Chat';
};

export const generateTitlesForConversations = (conversations: any[]): any[] => {
  return conversations.map(conversation => {
    if (conversation.title === 'New Chat' && conversation.messages.length > 0) {
      const firstUserMessage = conversation.messages.find((msg: any) => msg.user._id === 1);
      if (firstUserMessage && firstUserMessage.text) {
        return {
          ...conversation,
          title: generateTitle(firstUserMessage.text),
          updatedAt: new Date().toISOString(),
        };
      }
    }
    return conversation;
  });
};

export interface TitleGeneratorInterface {
  generateTitle: (firstMessage: string) => string;
  generateTitlesForConversations: (conversations: any[]) => any[];
}

export const createTitleGenerator = (): TitleGeneratorInterface => ({
  generateTitle,
  generateTitlesForConversations,
});

export const titleGenerator = createTitleGenerator();

export default {
  generateTitle,
  generateTitlesForConversations,
  createTitleGenerator,
  titleGenerator,
};
