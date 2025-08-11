// 用户相关类型
export interface User {
  userId: string;
  userName: string;
  profile: UserProfile;
  lastSync?: string;
  isOffline?: boolean;
  sessionToken?: string;
}

export interface UserProfile {
  name: string;
  age?: number;
  gender?: string;
  style?: string;
  interests?: string[];
  location?: string;
  career?: string;
}

// 消息相关类型
export interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  attachments?: FileAttachment[];
  isTyping?: boolean;
}

export interface FileAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  preview?: string;
}

// WebSocket消息类型
export interface WSMessage {
  type: string;
  content?: string;
  user_id?: string;
  audio_data?: string;
  asr_type?: string;
  speed?: number;
  voice_id?: string;
  [key: string]: any;
}

// 系统状态类型
export interface SystemStatus {
  connection: 'online' | 'offline' | 'connecting';
  llm: 'ready' | 'warming' | 'error';
  isDeepThinking: boolean;
  isSearchEnabled: boolean;
}

// 对话阶段类型
export type ConversationStage = 
  | 'initial_meeting'
  | 'getting_to_know'
  | 'new_friends'
  | 'close_friends'
  | 'ambiguous'
  | 'love';

export interface ConversationState {
  stage: ConversationStage;
  turnCount: number;
  keyInfo: {
    name: boolean;
    identity: boolean;
    hobbies: boolean;
  };
  completion: number;
}

// 音频设置类型
export interface AudioSettings {
  voice: string;
  speed: number;
  asrType: 'xfyun' | 'doubao';
}

// 性能指标类型
export interface PerformanceMetrics {
  llmFirstToken: number | null;
  ttsFirstPacket: number | null;
  endToEnd: number | null;
  status: {
    llm: 'waiting' | 'measuring' | 'completed' | 'error';
    tts: 'waiting' | 'measuring' | 'completed' | 'error';
    e2e: 'waiting' | 'measuring' | 'completed' | 'error';
  };
}

// 记忆活动类型
export interface MemoryActivity {
  id: string;
  type: string;
  content: string;
  timestamp: Date;
}

// API响应类型
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 主动对话设置
export interface ProactiveSettings {
  enabled: boolean;
  silenceTimeout: number;
  recentTopics: string[];
}
