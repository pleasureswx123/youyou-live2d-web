import React from 'react';
import { useUser } from '../../contexts/UserContext';
import { useSystem } from '../../contexts/SystemContext';

export function ActivityPanel() {
  const { state: userState } = useUser();
  const { state: systemState } = useSystem();

  const calculateProfileProgress = () => {
    if (!userState.currentUser) return 0;
    
    const profile = userState.currentUser.profile;
    let completed = 0;
    let total = 5; // 总共5个字段

    if (profile.name) completed++;
    if (profile.age) completed++;
    if (profile.location) completed++;
    if (profile.career) completed++;
    if (profile.interests && profile.interests.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const getStageLabel = (stage: string) => {
    const stageLabels = {
      initial_meeting: '初识阶段',
      getting_to_know: '了解阶段',
      new_friends: '新朋友阶段',
      close_friends: '普通朋友阶段',
      ambiguous: '暧昧阶段',
      love: '恋爱阶段',
    };
    return stageLabels[stage as keyof typeof stageLabels] || '未知阶段';
  };

  const profileProgress = calculateProfileProgress();

  return (
    <div className="w-80 bg-gray-50 border-l border-gray-200 flex flex-col overflow-hidden">
      {/* 活动面板头部 */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <h3 className="text-base font-semibold text-gray-800 m-0">
          📊 用户档案 & 记忆活动
        </h3>
      </div>

      {/* 活动面板内容 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 用户档案信息 */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3 m-0">
            <div className="w-4 h-4 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs">
              👤
            </div>
            用户档案
          </h4>

          {/* 进度条 */}
          <div className="mb-3">
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-blue-700 transition-all duration-300"
                style={{ width: `${profileProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-600">完成度</span>
              <span className="text-gray-800 font-medium">{profileProgress}%</span>
            </div>
          </div>

          {/* 档案状态 */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">姓名</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                userState.currentUser?.profile.name 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {userState.currentUser?.profile.name ? '已收集' : '待收集'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">身份/职业</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                userState.currentUser?.profile.career 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {userState.currentUser?.profile.career ? '已收集' : '待收集'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">兴趣爱好</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                userState.currentUser?.profile.interests?.length 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {userState.currentUser?.profile.interests?.length ? '已收集' : '待收集'}
              </span>
            </div>
          </div>

          {/* 详细信息 */}
          {userState.currentUser && (
            <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
              {userState.currentUser.profile.name && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">姓名</span>
                  <span className="text-gray-800">{userState.currentUser.profile.name}</span>
                </div>
              )}
              {userState.currentUser.profile.age && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">年龄</span>
                  <span className="text-gray-800">{userState.currentUser.profile.age}</span>
                </div>
              )}
              {userState.currentUser.profile.location && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">位置</span>
                  <span className="text-gray-800">{userState.currentUser.profile.location}</span>
                </div>
              )}
              {userState.currentUser.profile.career && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">职业</span>
                  <span className="text-gray-800">{userState.currentUser.profile.career}</span>
                </div>
              )}
              {userState.currentUser.profile.interests && userState.currentUser.profile.interests.length > 0 && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">兴趣</span>
                  <span className="text-gray-800">{userState.currentUser.profile.interests.join(', ')}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 对话阶段信息 */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3 m-0">
            <div className="w-4 h-4 bg-green-100 text-green-800 rounded-full flex items-center justify-center text-xs">
              💬
            </div>
            对话阶段
          </h4>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">当前阶段</span>
              <span className="text-gray-800 font-medium">{getStageLabel(systemState.conversation.stage)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">对话轮数</span>
              <span className="text-gray-800 font-medium">{systemState.conversation.turnCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-600">信息完成度</span>
              <span className="text-gray-800 font-medium">{systemState.conversation.completion}%</span>
            </div>
          </div>
        </div>

        {/* 记忆活动 */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3 m-0">
            <div className="w-4 h-4 bg-yellow-100 text-yellow-800 rounded-full flex items-center justify-center text-xs">
              🧠
            </div>
            记忆活动
          </h4>

          <div className="text-center text-gray-500 text-xs py-5">
            暂无记忆活动
          </div>
        </div>

        {/* 档案转换活动 */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3 m-0">
            <div className="w-4 h-4 bg-purple-100 text-purple-800 rounded-full flex items-center justify-center text-xs">
              ⚡
            </div>
            档案转换
          </h4>

          <div className="text-center text-gray-500 text-xs py-5">
            暂无转换活动
          </div>
        </div>
      </div>
    </div>
  );
}
