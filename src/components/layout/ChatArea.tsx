import React from 'react';
import { useSystem } from '../../contexts/SystemContext';
import { MessageList } from '../chat/MessageList';
import { MessageInput } from '../chat/MessageInput';

export function ChatArea() {
  const { state: systemState } = useSystem();

  const testBrowserAudio = () => {
    // TODO: 实现音频测试功能
    console.log('Testing browser audio...');
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* 聊天头部 */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
        <div className="chat-title">
          <h1 className="text-lg font-semibold text-gray-800">悠悠</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="model-info flex items-center gap-2 text-sm text-gray-600">
            <span>doubao-seed-1-6-flash-250715</span>
            <div className={`px-2 py-1 rounded-full text-xs ${
              systemState.status.isDeepThinking 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              思考模式: {systemState.status.isDeepThinking ? '开启' : '关闭'}
            </div>
          </div>
          
          <button
            onClick={testBrowserAudio}
            className="bg-green-500 text-white px-4 py-2 rounded text-xs hover:bg-green-600 transition-colors"
          >
            🔊 测试音频
          </button>
        </div>
      </div>

      {/* 消息列表 */}
      <MessageList />

      {/* 输入区域 */}
      <MessageInput />
    </div>
  );
}
