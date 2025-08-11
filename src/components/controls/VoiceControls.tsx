import React, { useState } from 'react';
import { AudioSettings } from '../../types';

interface VoiceControlsProps {
  settings: AudioSettings;
  onUpdateSettings: (settings: Partial<AudioSettings>) => void;
}

export function VoiceControls({ settings, onUpdateSettings }: VoiceControlsProps) {
  const [tempSpeed, setTempSpeed] = useState(settings.speed);

  const voiceOptions = [
    { value: 'zh_female_meilinvyou_emo_v2_mars_bigtts', label: '魅力女友 (默认)' },
    { value: 'zh_female_roumeinvyou_emo_v2_mars_bigtts', label: '柔美女友' },
  ];

  const asrOptions = [
    { value: 'xfyun', label: '讯飞ASR (默认)' },
    { value: 'doubao', label: '豆包ASR' },
  ];

  const handleVoiceChange = (voice: string) => {
    onUpdateSettings({ voice });
  };

  const handleSpeedChange = (speed: number) => {
    setTempSpeed(speed);
  };

  const handleSpeedCommit = () => {
    onUpdateSettings({ speed: tempSpeed });
  };

  const handleASRChange = (asrType: 'xfyun' | 'doubao') => {
    onUpdateSettings({ asrType });
  };

  const getVoiceLabel = () => {
    const option = voiceOptions.find(opt => opt.value === settings.voice);
    return option ? option.label : '未知音色';
  };

  const getASRLabel = () => {
    const option = asrOptions.find(opt => opt.value === settings.asrType);
    return option ? option.label : '未知ASR';
  };

  return (
    <div className="space-y-5">
      {/* 音色选择器 */}
      <div className="mt-5 pt-5 border-t border-gray-600">
        <div className="text-sm font-semibold text-white mb-3 text-center border-b border-gray-600 pb-2">
          🎵 音色选择
        </div>
        
        <select
          value={settings.voice}
          onChange={(e) => handleVoiceChange(e.target.value)}
          className="w-full p-2 bg-gray-600 text-white border border-gray-500 rounded text-xs hover:border-blue-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-20"
        >
          {voiceOptions.map(option => (
            <option key={option.value} value={option.value} className="bg-gray-600 text-white">
              {option.label}
            </option>
          ))}
        </select>
        
        <div className="text-xs text-gray-400 text-center mt-2">
          当前: {getVoiceLabel().split(' ')[0]}
        </div>
      </div>

      {/* 语速调节器 */}
      <div className="mt-5 pt-5 border-t border-gray-600">
        <div className="text-sm font-semibold text-white mb-3 text-center border-b border-gray-600 pb-2">
          🎚️ 语速调节
        </div>
        
        <div className="px-2 mb-2">
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={tempSpeed}
            onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            onMouseUp={handleSpeedCommit}
            onTouchEnd={handleSpeedCommit}
            className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer speed-slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1 px-0.5">
            <span>慢</span>
            <span>正常</span>
            <span>快</span>
          </div>
        </div>
        
        <div className="text-xs text-gray-400 text-center mt-2">
          当前: {tempSpeed.toFixed(1)}x
        </div>
      </div>

      {/* ASR选择器 */}
      <div className="bg-white rounded-lg p-4 mb-4 shadow-lg">
        <div className="font-bold text-sm mb-2 text-gray-800 text-center">
          🎤 语音识别
        </div>
        
        <select
          value={settings.asrType}
          onChange={(e) => handleASRChange(e.target.value as 'xfyun' | 'doubao')}
          className="w-full p-2 border border-gray-300 rounded text-xs bg-white hover:border-blue-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-25"
        >
          {asrOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        <div className="text-xs text-gray-600 text-center mt-2">
          当前: {getASRLabel().split(' ')[0]}
        </div>
      </div>
    </div>
  );
}

// 语速滑块的自定义样式
const speedSliderStyles = `
  .speed-slider::-webkit-slider-thumb {
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: background 0.2s;
  }

  .speed-slider::-webkit-slider-thumb:hover {
    background: #2563eb;
  }

  .speed-slider::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #3b82f6;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  .speed-slider:hover {
    opacity: 1;
  }
`;

// 将样式注入到文档中
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = speedSliderStyles;
  document.head.appendChild(styleElement);
}
