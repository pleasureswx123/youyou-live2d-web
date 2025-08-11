// import React from 'react';
import { useUser } from '../../contexts/UserContext';
import { useSystem } from '../../contexts/SystemContext';
import { UserInfo } from '../controls/UserInfo';
import { SystemStatus } from '../controls/SystemStatus';
import { VoiceControls } from '../controls/VoiceControls';
import { ConversationStage } from '../controls/ConversationStage';
import { PerformanceMonitor } from '../controls/PerformanceMonitor';
import { useWebSocket } from '../../hooks/useWebSocket';
import { API } from '../../utils/api';

export function Sidebar() {
  const { state: userState } = useUser();
  const { state: systemState, setLLMStatus, setDeepThinking, setSearchEnabled, updateAudio, updateConversation, resetPerformance } = useSystem();
  const { changeVoice, changeSpeed, changeASR } = useWebSocket();

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col border-r border-gray-600">
      {/* 侧边栏头部 */}
      <div className="p-4 border-b border-gray-600">
        <h1 className="text-lg font-semibold text-white mb-0">悠悠</h1>

        {/* 用户信息 */}
        {userState.isLoggedIn && userState.currentUser && (
          <UserInfo user={userState.currentUser} />
        )}
      </div>

      {/* 侧边栏内容 */}
      <div className="flex-1 p-2 overflow-y-auto">
        {/* 系统状态 */}
        <SystemStatus
          status={systemState.status}
          onWarmUp={async () => {
            setLLMStatus('warming');
            try {
              await API.controlWarmUp();
              setLLMStatus('ready');
            } catch (error) {
              setLLMStatus('error');
              console.error('Warm up failed:', error);
            }
          }}
          onToggleThinking={async () => {
            const newState = !systemState.status.isDeepThinking;
            try {
              await API.controlDeepReasoning(newState);
              setDeepThinking(newState);
            } catch (error) {
              console.error('Toggle thinking failed:', error);
            }
          }}
          onToggleSearch={() => {
            setSearchEnabled(!systemState.status.isSearchEnabled);
          }}
        />

        {/* 主动对话控制 */}
        <div className="mt-5 pt-5 border-t border-gray-600">
          <div className="mb-3">
            <p className="text-sm font-semibold text-white mb-1">🤖 智能主动对话</p>
            <small className="text-xs text-gray-300 block leading-tight">
              AI会在初始化和沉默时自动开启对话
            </small>
          </div>

          <div className="mb-3">
            <label className="block text-xs text-gray-300 mb-2">
              沉默触发时间: <span className="text-white">{systemState.proactive.silenceTimeout}</span>秒
            </label>
            <input
              type="range"
              min="5"
              max="120"
              step="5"
              value={systemState.proactive.silenceTimeout}
              onChange={(e) => {/* TODO: 更新沉默时间 */}}
              className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
            />
            <button className="w-full mt-2 bg-blue-600 text-white text-xs py-1 px-2 rounded hover:bg-blue-700 transition-colors">
              应用设置
            </button>
          </div>

          <div className="text-xs text-center text-gray-300">
            智能对话: {systemState.proactive.enabled ? '已启用' : '已禁用'}
          </div>
        </div>

        {/* 音色和语速控制 */}
        <VoiceControls
          settings={systemState.audio}
          onUpdateSettings={(settings) => {
            updateAudio(settings);

            // 同步到WebSocket
            if (settings.voice) {
              changeVoice(settings.voice);
            }
            if (settings.speed) {
              changeSpeed(settings.speed);
            }
            if (settings.asrType) {
              changeASR(settings.asrType);
            }
          }}
        />

        {/* 对话阶段显示 */}
        <ConversationStage
          conversation={systemState.conversation}
          onStageChange={(stage) => {
            updateConversation({ stage });
          }}
        />

        {/* 性能监测 */}
        <PerformanceMonitor
          metrics={systemState.performance}
          onReset={resetPerformance}
        />
      </div>
    </div>
  );
}

// 自定义滑块样式
const sliderStyles = `
  .slider::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  .slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;

// 将样式注入到文档中
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = sliderStyles;
  document.head.appendChild(styleElement);
}
