import React from 'react';
import { ConversationState, ConversationStage as StageType } from '../../types';

interface ConversationStageProps {
  conversation: ConversationState;
  onStageChange: (stage: StageType) => void;
}

export function ConversationStage({ conversation, onStageChange }: ConversationStageProps) {
  const stageOptions = [
    { value: 'initial_meeting', label: '初识阶段' },
    { value: 'getting_to_know', label: '了解阶段' },
    { value: 'new_friends', label: '新朋友阶段' },
    { value: 'close_friends', label: '普通朋友阶段' },
    { value: 'ambiguous', label: '暧昧阶段' },
    { value: 'love', label: '恋爱阶段' },
  ];

  const getStageLabel = (stage: StageType) => {
    const option = stageOptions.find(opt => opt.value === stage);
    return option ? option.label : '未知阶段';
  };

  const getStageDescription = (stage: StageType) => {
    const descriptions = {
      initial_meeting: '悠悠比较害羞试探，希望了解用户基本信息',
      getting_to_know: '开始深入了解用户的兴趣和背景',
      new_friends: '建立初步友谊，分享更多个人信息',
      close_friends: '成为好朋友，可以聊更私密的话题',
      ambiguous: '关系变得暧昧，有一些亲密的互动',
      love: '恋爱关系，可以表达爱意和亲密感情',
    };
    return descriptions[stage] || '未知阶段描述';
  };

  return (
    <div className="mt-5 pt-5 border-t border-gray-600">
      <div className="text-sm font-semibold text-white mb-3 text-center border-b border-gray-600 pb-2">
        💬 对话阶段
      </div>

      <div className="space-y-3">
        {/* 当前阶段信息 */}
        <div className="text-center">
          <div className="text-xs font-semibold text-green-400 mb-1 py-1 px-2 bg-green-400 bg-opacity-10 rounded">
            {getStageLabel(conversation.stage)}
          </div>
          <div className="text-xs text-gray-400 mb-2">
            第 {conversation.turnCount} 轮对话
          </div>
          <div className="text-xs text-gray-300 leading-tight p-2 bg-gray-700 rounded border border-gray-600">
            {getStageDescription(conversation.stage)}
          </div>
        </div>

        {/* 关键信息状态 */}
        <div className="mt-3 p-2 bg-gray-800 rounded border border-gray-600">
          <div className="space-y-1 mb-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">姓名</span>
              <span className="text-xs">{conversation.keyInfo.name ? '✅' : '❌'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">身份</span>
              <span className="text-xs">{conversation.keyInfo.identity ? '✅' : '❌'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">爱好</span>
              <span className="text-xs">{conversation.keyInfo.hobbies ? '✅' : '❌'}</span>
            </div>
          </div>
          <div className="text-xs text-gray-400 text-center pt-1 border-t border-gray-600">
            信息完成度: {conversation.completion}%
          </div>
        </div>

        {/* 阶段手动调节 */}
        <div className="mt-3 pt-3 border-t border-gray-500">
          <div className="text-xs font-semibold text-white mb-2 text-center">
            🎛️ 手动调节
          </div>
          <select
            value={conversation.stage}
            onChange={(e) => onStageChange(e.target.value as StageType)}
            className="w-full p-1.5 text-xs rounded border border-gray-500 bg-gray-600 text-white mb-1.5"
          >
            {stageOptions.map(option => (
              <option key={option.value} value={option.value} className="bg-gray-600 text-white">
                {option.label}
              </option>
            ))}
          </select>
          <div className="text-xs text-gray-400 text-center">
            自动模式
          </div>
        </div>
      </div>
    </div>
  );
}
