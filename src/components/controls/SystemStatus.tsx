import React from 'react';
import { SystemStatus as SystemStatusType } from '../../types';

interface SystemStatusProps {
  status: SystemStatusType;
  onWarmUp: () => void;
  onToggleThinking: () => void;
  onToggleSearch: () => void;
}

export function SystemStatus({ status, onWarmUp, onToggleThinking, onToggleSearch }: SystemStatusProps) {
  const getConnectionDotColor = () => {
    switch (status.connection) {
      case 'online': return 'bg-green-500';
      case 'connecting': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getLLMDotColor = () => {
    switch (status.llm) {
      case 'ready': return 'bg-green-500';
      case 'warming': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getConnectionText = () => {
    switch (status.connection) {
      case 'online': return '已连接';
      case 'connecting': return '连接中';
      case 'offline': return '离线';
      default: return '未知';
    }
  };

  const getLLMText = () => {
    switch (status.llm) {
      case 'ready': return 'LLM就绪';
      case 'warming': return 'LLM预热中';
      case 'error': return 'LLM错误';
      default: return 'LLM未知';
    }
  };

  return (
    <div className="space-y-4">
      {/* 连接状态 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getConnectionDotColor()}`}></div>
          <span className="text-sm text-gray-300">{getConnectionText()}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getLLMDotColor()}`}></div>
          <span className="text-sm text-gray-300">{getLLMText()}</span>
        </div>
      </div>

      {/* 控制按钮 */}
      <div className="space-y-2">
        <button
          onClick={onWarmUp}
          disabled={status.llm === 'warming'}
          className="w-full py-2 px-3 text-xs bg-gray-600 text-white rounded hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-gray-500"
        >
          {status.llm === 'warming' ? '预热中...' : '预热LLM'}
        </button>
        
        <button
          onClick={onToggleThinking}
          className={`w-full py-2 px-3 text-xs rounded transition-colors border ${
            status.isDeepThinking
              ? 'bg-blue-600 text-white border-blue-500 hover:bg-blue-700'
              : 'bg-gray-600 text-white border-gray-500 hover:bg-gray-500'
          }`}
        >
          {status.isDeepThinking ? '关闭深度思考' : '开启深度思考'}
        </button>
        
        <button
          onClick={onToggleSearch}
          className={`w-full py-2 px-3 text-xs rounded transition-colors border ${
            status.isSearchEnabled
              ? 'bg-green-600 text-white border-green-500 hover:bg-green-700'
              : 'bg-gray-600 text-white border-gray-500 hover:bg-gray-500'
          }`}
        >
          {status.isSearchEnabled ? '关闭联网搜索' : '开启联网搜索'}
        </button>
      </div>
    </div>
  );
}
