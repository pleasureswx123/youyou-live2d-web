import { createContext, useContext, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { Message, FileAttachment } from '../types';

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  currentFile: FileAttachment | null;
  inputText: string;
}

type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: { id: string; updates: Partial<Message> } }
  | { type: 'SET_TYPING'; payload: boolean }
  | { type: 'SET_FILE'; payload: FileAttachment | null }
  | { type: 'SET_INPUT_TEXT'; payload: string }
  | { type: 'CLEAR_MESSAGES' };

const initialState: ChatState = {
  messages: [
    {
      id: '1',
      type: 'bot',
      content: '你好！我是悠悠，刚上大一，学动漫设计的。平时喜欢画画，也关注一些有趣的事情。有什么想聊的吗？',
      timestamp: new Date(),
    }
  ],
  isTyping: false,
  currentFile: null,
  inputText: '',
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map(msg =>
          msg.id === action.payload.id
            ? { ...msg, ...action.payload.updates }
            : msg
        ),
      };

    case 'SET_TYPING':
      return { ...state, isTyping: action.payload };

    case 'SET_FILE':
      return { ...state, currentFile: action.payload };

    case 'SET_INPUT_TEXT':
      return { ...state, inputText: action.payload };

    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };

    default:
      return state;
  }
}

interface ChatContextType {
  state: ChatState;
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setTyping: (isTyping: boolean) => void;
  setFile: (file: FileAttachment | null) => void;
  setInputText: (text: string) => void;
  clearMessages: () => void;
  sendMessage: (content: string, file?: FileAttachment) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const addMessage = (message: Omit<Message, 'id' | 'timestamp'>): string => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
    };

    dispatch({ type: 'ADD_MESSAGE', payload: newMessage });
    return newMessage.id;
  };

  const updateMessage = (id: string, updates: Partial<Message>): void => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id, updates } });
  };

  const setTyping = (isTyping: boolean): void => {
    dispatch({ type: 'SET_TYPING', payload: isTyping });
  };

  const setFile = (file: FileAttachment | null): void => {
    dispatch({ type: 'SET_FILE', payload: file });
  };

  const setInputText = (text: string): void => {
    dispatch({ type: 'SET_INPUT_TEXT', payload: text });
  };

  const clearMessages = (): void => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  };

  const sendMessage = (content: string, file?: FileAttachment): void => {
    if (!content.trim() && !file) return;

    // 添加用户消息
    const userMessage: Omit<Message, 'id' | 'timestamp'> = {
      type: 'user',
      content: content.trim(),
      attachments: file ? [file] : undefined,
    };

    addMessage(userMessage);

    // 清空输入
    setInputText('');
    setFile(null);

    // 显示打字指示器
    setTyping(true);

    // 触发自定义事件，让使用WebSocket的组件处理发送
    window.dispatchEvent(new CustomEvent('sendChatMessage', {
      detail: { content: content.trim(), file }
    }));
  };

  const contextValue: ChatContextType = {
    state,
    addMessage,
    updateMessage,
    setTyping,
    setFile,
    setInputText,
    clearMessages,
    sendMessage,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextType {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
