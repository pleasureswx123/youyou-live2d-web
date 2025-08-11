import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { SystemStatus, PerformanceMetrics, ConversationState, AudioSettings, ProactiveSettings } from '../types';

interface SystemState {
  status: SystemStatus;
  performance: PerformanceMetrics;
  conversation: ConversationState;
  audio: AudioSettings;
  proactive: ProactiveSettings;
}

type SystemAction =
  | { type: 'SET_CONNECTION_STATUS'; payload: SystemStatus['connection'] }
  | { type: 'SET_LLM_STATUS'; payload: SystemStatus['llm'] }
  | { type: 'SET_DEEP_THINKING'; payload: boolean }
  | { type: 'SET_SEARCH_ENABLED'; payload: boolean }
  | { type: 'UPDATE_PERFORMANCE'; payload: Partial<PerformanceMetrics> }
  | { type: 'UPDATE_CONVERSATION'; payload: Partial<ConversationState> }
  | { type: 'UPDATE_AUDIO'; payload: Partial<AudioSettings> }
  | { type: 'UPDATE_PROACTIVE'; payload: Partial<ProactiveSettings> }
  | { type: 'RESET_PERFORMANCE' };

const initialState: SystemState = {
  status: {
    connection: 'offline',
    llm: 'ready',
    isDeepThinking: false,
    isSearchEnabled: false,
  },
  performance: {
    llmFirstToken: null,
    ttsFirstPacket: null,
    endToEnd: null,
    status: {
      llm: 'waiting',
      tts: 'waiting',
      e2e: 'waiting',
    },
  },
  conversation: {
    stage: 'initial_meeting',
    turnCount: 0,
    keyInfo: {
      name: false,
      identity: false,
      hobbies: false,
    },
    completion: 0,
  },
  audio: {
    voice: 'zh_female_meilinvyou_emo_v2_mars_bigtts',
    speed: 1.2,
    asrType: 'xfyun',
  },
  proactive: {
    enabled: true,
    silenceTimeout: 30,
    recentTopics: [],
  },
};

function systemReducer(state: SystemState, action: SystemAction): SystemState {
  switch (action.type) {
    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        status: { ...state.status, connection: action.payload },
      };
    
    case 'SET_LLM_STATUS':
      return {
        ...state,
        status: { ...state.status, llm: action.payload },
      };
    
    case 'SET_DEEP_THINKING':
      return {
        ...state,
        status: { ...state.status, isDeepThinking: action.payload },
      };
    
    case 'SET_SEARCH_ENABLED':
      return {
        ...state,
        status: { ...state.status, isSearchEnabled: action.payload },
      };
    
    case 'UPDATE_PERFORMANCE':
      return {
        ...state,
        performance: { ...state.performance, ...action.payload },
      };
    
    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversation: { ...state.conversation, ...action.payload },
      };
    
    case 'UPDATE_AUDIO':
      return {
        ...state,
        audio: { ...state.audio, ...action.payload },
      };
    
    case 'UPDATE_PROACTIVE':
      return {
        ...state,
        proactive: { ...state.proactive, ...action.payload },
      };
    
    case 'RESET_PERFORMANCE':
      return {
        ...state,
        performance: {
          llmFirstToken: null,
          ttsFirstPacket: null,
          endToEnd: null,
          status: {
            llm: 'waiting',
            tts: 'waiting',
            e2e: 'waiting',
          },
        },
      };
    
    default:
      return state;
  }
}

interface SystemContextType {
  state: SystemState;
  setConnectionStatus: (status: SystemStatus['connection']) => void;
  setLLMStatus: (status: SystemStatus['llm']) => void;
  setDeepThinking: (enabled: boolean) => void;
  setSearchEnabled: (enabled: boolean) => void;
  updatePerformance: (metrics: Partial<PerformanceMetrics>) => void;
  updateConversation: (updates: Partial<ConversationState>) => void;
  updateAudio: (settings: Partial<AudioSettings>) => void;
  updateProactive: (settings: Partial<ProactiveSettings>) => void;
  resetPerformance: () => void;
}

const SystemContext = createContext<SystemContextType | undefined>(undefined);

interface SystemProviderProps {
  children: ReactNode;
}

export function SystemProvider({ children }: SystemProviderProps) {
  const [state, dispatch] = useReducer(systemReducer, initialState);

  const setConnectionStatus = (status: SystemStatus['connection']): void => {
    dispatch({ type: 'SET_CONNECTION_STATUS', payload: status });
  };

  const setLLMStatus = (status: SystemStatus['llm']): void => {
    dispatch({ type: 'SET_LLM_STATUS', payload: status });
  };

  const setDeepThinking = (enabled: boolean): void => {
    dispatch({ type: 'SET_DEEP_THINKING', payload: enabled });
  };

  const setSearchEnabled = (enabled: boolean): void => {
    dispatch({ type: 'SET_SEARCH_ENABLED', payload: enabled });
  };

  const updatePerformance = (metrics: Partial<PerformanceMetrics>): void => {
    dispatch({ type: 'UPDATE_PERFORMANCE', payload: metrics });
  };

  const updateConversation = (updates: Partial<ConversationState>): void => {
    dispatch({ type: 'UPDATE_CONVERSATION', payload: updates });
  };

  const updateAudio = (settings: Partial<AudioSettings>): void => {
    dispatch({ type: 'UPDATE_AUDIO', payload: settings });
  };

  const updateProactive = (settings: Partial<ProactiveSettings>): void => {
    dispatch({ type: 'UPDATE_PROACTIVE', payload: settings });
  };

  const resetPerformance = (): void => {
    dispatch({ type: 'RESET_PERFORMANCE' });
  };

  const contextValue: SystemContextType = {
    state,
    setConnectionStatus,
    setLLMStatus,
    setDeepThinking,
    setSearchEnabled,
    updatePerformance,
    updateConversation,
    updateAudio,
    updateProactive,
    resetPerformance,
  };

  return (
    <SystemContext.Provider value={contextValue}>
      {children}
    </SystemContext.Provider>
  );
}

export function useSystem(): SystemContextType {
  const context = useContext(SystemContext);
  if (context === undefined) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
}
