import type { User } from '../types';
import { API } from './api';

export class UserSessionManager {
  private static readonly SESSION_KEY = 'user_session_v2';
  private static readonly SYNC_INTERVAL = 60 * 60 * 1000; // 1小时同步间隔
  private session: User | null = null;

  // 保存完整会话信息
  saveSession(userData: Partial<User>): User {
    const session: User = {
      userId: userData.userId || userData.userId || '',
      userName: userData.userName || userData.userName || '',
      profile: userData.profile || {
        name: userData.userName || userData.userName || '',
        age: (userData.profile as any)?.age || null,
        gender: (userData.profile as any)?.gender || null,
        style: (userData.profile as any)?.style || '友好',
        interests: (userData.profile as any)?.interests || []
      },
      lastSync: new Date().toISOString(),
      isOffline: false,
      sessionToken: userData.sessionToken || undefined
    };

    localStorage.setItem(UserSessionManager.SESSION_KEY, JSON.stringify(session));
    this.session = session;
    console.log('✅ 完整用户会话已保存:', session);
    return session;
  }

  // 加载会话信息
  loadSession(): User | null {
    try {
      const data = localStorage.getItem(UserSessionManager.SESSION_KEY);
      if (data) {
        this.session = JSON.parse(data);
        console.log('✅ 从本地存储恢复用户会话:', this.session);
        return this.session;
      }
      
      // 兼容旧版localStorage
      return this.migrateOldSession();
    } catch (error) {
      console.error('❌ 加载会话失败:', error);
      return null;
    }
  }

  // 迁移旧版localStorage数据
  private migrateOldSession(): User | null {
    const oldUserId = localStorage.getItem('currentUserId');
    const oldUserName = localStorage.getItem('currentUserName');
    
    if (oldUserId && oldUserName) {
      console.log('🔄 迁移旧版用户数据...');
      const session = this.saveSession({
        userId: oldUserId,
        userName: oldUserName
      });
      
      // 清理旧数据
      localStorage.removeItem('currentUserId');
      localStorage.removeItem('currentUserName');
      return session;
    }
    
    return null;
  }

  // 检查会话是否过期
  isSessionExpired(): boolean {
    if (!this.session || !this.session.lastSync) return true;
    
    const lastSync = new Date(this.session.lastSync);
    const now = new Date();
    const expired = (now.getTime() - lastSync.getTime()) > UserSessionManager.SYNC_INTERVAL;
    
    console.log(`🕒 会话检查: 上次同步 ${lastSync.toLocaleString()}, ${expired ? '已过期' : '有效'}`);
    return expired;
  }

  // 刷新会话（从服务器获取最新数据）
  async refreshSession(showLoading = false): Promise<User> {
    if (!this.session) {
      throw new Error('没有活跃会话');
    }

    try {
      if (showLoading) {
        this.showSyncStatus('正在同步用户数据...', 'loading');
      }

      console.log('🔄 开始刷新用户会话...');
      const response = await API.getUserSession(this.session.userId);
      
      if (response.success && response.data?.profile) {
        // 更新会话数据
        const updatedSession = this.saveSession({
          userId: this.session.userId,
          userName: response.data.profile.name,
          profile: response.data.profile,
          sessionToken: this.session.sessionToken
        });

        // 标记为在线状态
        updatedSession.isOffline = false;
        this.saveSession(updatedSession);

        if (showLoading) {
          this.showSyncStatus('同步成功！', 'success');
        }

        console.log('✅ 会话刷新成功:', updatedSession);
        return updatedSession;
      } else {
        throw new Error(response.error || '用户验证失败');
      }
    } catch (error) {
      console.error('❌ 会话刷新失败:', error);
      
      // 标记为离线状态
      if (this.session) {
        this.session.isOffline = true;
        this.saveSession(this.session);
      }

      if (showLoading) {
        this.showSyncStatus('同步失败，使用离线模式', 'error');
      }

      throw error;
    }
  }

  // 清除会话
  clearSession(): void {
    localStorage.removeItem(UserSessionManager.SESSION_KEY);
    this.session = null;
    console.log('✅ 用户会话已清除');
  }

  // 获取当前会话
  getCurrentSession(): User | null {
    return this.session || this.loadSession();
  }

  // 显示同步状态
  private showSyncStatus(message: string, type: 'info' | 'loading' | 'success' | 'error' = 'info'): void {
    // 这个方法可以通过事件系统或回调来通知UI组件
    console.log(`[${type.toUpperCase()}] ${message}`);
  }
}
