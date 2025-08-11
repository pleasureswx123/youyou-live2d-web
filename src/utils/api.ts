import type { APIResponse, UserProfile } from '../types';

const API_BASE = 'http://localhost:8000';

async function request<T = any>(path: string, options: RequestInit = {}): Promise<APIResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${path}`, options);
    let data;
    
    try {
      data = await res.json();
    } catch (e) {
      throw new Error(`Invalid JSON from ${path}`);
    }
    
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    
    return data;
  } catch (error) {
    console.error(`API Error for ${path}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export const API = {
  // 用户会话相关
  async getUserSession(userId: string) {
    return request(`/api/user/${encodeURIComponent(userId)}/session`);
  },

  async getActiveUsers() {
    return request('/memory/users/active');
  },

  async createUserProfile(userId: string, profile: UserProfile) {
    return request(`/memory/user/${encodeURIComponent(userId)}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile || {}),
    });
  },

  // TTS相关
  async ttsSynthesize(payload: any) {
    return request('/tts/synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {}),
    });
  },

  // 文件上传
  async upload(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    const endpoint = file.type.startsWith('image/') ? '/upload/image' : '/upload/file';
    const response = await request(endpoint, { 
      method: 'POST', 
      body: formData 
    });
    
    if (response.success && response.data?.file_url) {
      return `${API_BASE}${response.data.file_url}`;
    }
    
    throw new Error(response.error || '上传失败');
  },

  // 系统状态
  async getStatus() {
    return request('/status');
  },

  // 主动对话
  async proactiveSilenceTimeout(currentUserId: string, payload?: any) {
    return request(`/proactive/silence-timeout/${currentUserId}`, payload ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {}),
    } : {});
  },

  // 控制功能
  async controlDeepReasoning(enabled: boolean) {
    return request('/control/deep_reasoning', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `enabled=${enabled ? 'true' : 'false'}`
    });
  },

  async controlWarmUp() {
    return request('/control/warm_up', { method: 'POST' });
  },
};
