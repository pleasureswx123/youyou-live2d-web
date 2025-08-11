import React from 'react';
import { PerformanceMetrics } from '../../types';

interface PerformanceMonitorProps {
  metrics: PerformanceMetrics;
  onReset: () => void;
}

export function PerformanceMonitor({ metrics, onReset }: PerformanceMonitorProps) {
  const formatTime = (time: number | null) => {
    if (time === null) return '--';
    return `${time.toFixed(0)}ms`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'text-yellow-400';
      case 'measuring': return 'text-blue-400';
      case 'completed': return 'text-green-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return '等待中';
      case 'measuring': return '测量中';
      case 'completed': return '已完成';
      case 'error': return '错误';
      default: return '未知';
    }
  };

  return (
    <div className="mt-5 pt-5 border-t border-gray-600">
      <div className="text-sm font-semibold text-white mb-3 text-center border-b border-gray-600 pb-2">
        ⚡ 性能监测
      </div>

      <div className="space-y-3">
        {/* LLM首字响应 */}
        <div className="p-2 bg-gray-700 bg-opacity-50 rounded border-l-3 border-blue-500">
          <div className="text-xs text-gray-400 mb-1 font-medium">
            LLM首字响应
          </div>
          <div className="text-sm font-bold text-white mb-0.5">
            {formatTime(metrics.llmFirstToken)}
          </div>
          <div className={`text-xs ${getStatusColor(metrics.status.llm)}`}>
            {getStatusText(metrics.status.llm)}
          </div>
        </div>

        {/* TTS首包回复 */}
        <div className="p-2 bg-gray-700 bg-opacity-50 rounded border-l-3 border-blue-500">
          <div className="text-xs text-gray-400 mb-1 font-medium">
            TTS首包回复
          </div>
          <div className="text-sm font-bold text-white mb-0.5">
            {formatTime(metrics.ttsFirstPacket)}
          </div>
          <div className={`text-xs ${getStatusColor(metrics.status.tts)}`}>
            {getStatusText(metrics.status.tts)}
          </div>
        </div>

        {/* 端到端延迟 */}
        <div className="p-2 bg-gray-700 bg-opacity-50 rounded border-l-3 border-blue-500">
          <div className="text-xs text-gray-400 mb-1 font-medium">
            端到端延迟
          </div>
          <div className="text-sm font-bold text-white mb-0.5">
            {formatTime(metrics.endToEnd)}
          </div>
          <div className={`text-xs ${getStatusColor(metrics.status.e2e)}`}>
            {getStatusText(metrics.status.e2e)}
          </div>
        </div>

        {/* 重置按钮 */}
        <button
          onClick={onReset}
          className="w-full py-1.5 bg-gradient-to-r from-blue-600 to-blue-800 text-white border-none rounded text-xs font-medium cursor-pointer mt-2 transition-opacity hover:opacity-90 active:transform active:translate-y-px"
        >
          🔄 重置统计
        </button>
      </div>
    </div>
  );
}
