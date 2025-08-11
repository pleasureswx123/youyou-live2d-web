import React, { useState } from 'react';
import { User } from '../../types';
import { useUser } from '../../contexts/UserContext';

interface UserInfoProps {
  user: User;
}

export function UserInfo({ user }: UserInfoProps) {
  const [lastSyncTime, setLastSyncTime] = useState<string>('未同步');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const { syncUser, logout } = useUser();

  const handleSync = async () => {
    setSyncStatus('syncing');
    try {
      await syncUser();
      setSyncStatus('success');
      setLastSyncTime(new Date().toLocaleTimeString());
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (error) {
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 3000);
    }
  };

  const handleSwitchUser = () => {
    // TODO: 实现用户切换功能
    console.log('Switch user clicked');
  };

  const getSyncStatusColor = () => {
    switch (syncStatus) {
      case 'syncing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'success': return 'bg-green-100 text-green-800 border-green-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return '';
    }
  };

  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'syncing': return '同步中...';
      case 'success': return '同步成功！';
      case 'error': return '同步失败';
      default: return '';
    }
  };

  return (
    <div className="bg-gray-700 bg-opacity-50 rounded-lg p-3 mt-3 border border-gray-600">
      <h3 className="text-white text-sm font-semibold mb-1">{user.userName}</h3>
      <p className="text-gray-300 text-xs mb-3">
        ID: {user.userId}
        {user.isOffline && <span className="text-red-400 ml-2">(离线)</span>}
      </p>
      
      <div className="space-y-2">
        <button
          onClick={handleSync}
          disabled={syncStatus === 'syncing'}
          className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:transform hover:-translate-y-0.5 flex items-center justify-center gap-1"
          title="手动同步用户数据"
        >
          {syncStatus === 'syncing' ? (
            <>
              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
              <span>同步中</span>
            </>
          ) : (
            <>
              🔄 <span>同步</span>
            </>
          )}
        </button>
        
        <button
          onClick={handleSwitchUser}
          className="w-full bg-green-600 text-white text-xs py-2 px-3 rounded hover:bg-green-700 transition-all duration-200 hover:transform hover:-translate-y-0.5 flex items-center justify-center gap-1"
          title="切换到其他用户"
        >
          👥 <span>切换用户</span>
        </button>
        
        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-400">上次同步: {lastSyncTime}</span>
          <span className={`${user.isOffline ? 'text-red-400' : 'text-green-400'}`}>
            {user.isOffline ? '●' : '●'}
          </span>
        </div>
      </div>

      {/* 同步状态显示 */}
      {syncStatus !== 'idle' && (
        <div className={`mt-2 p-2 rounded text-xs text-center border ${getSyncStatusColor()}`}>
          {getSyncStatusText()}
        </div>
      )}
    </div>
  );
}
