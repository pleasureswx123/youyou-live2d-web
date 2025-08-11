import React, { useState, useEffect } from 'react';
import { useUser } from '../../contexts/UserContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [username, setUsername] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { state, login } = useUser();

  useEffect(() => {
    if (state.isLoggedIn) {
      onClose();
    }
  }, [state.isLoggedIn, onClose]);

  const handleLogin = async () => {
    if (!username.trim()) return;

    try {
      await login(username.trim());
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    
    // 模拟用户建议（在实际应用中，这里会调用API获取建议）
    if (value.length > 0) {
      const mockSuggestions = [
        '张三',
        '李四',
        '王五',
        '赵六'
      ].filter(name => name.includes(value));
      
      setSuggestions(mockSuggestions);
      setShowSuggestions(mockSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setUsername(suggestion);
    setShowSuggestions(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl animate-fadeIn">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            👋 欢迎使用悠悠AI
          </h2>
          <p className="text-gray-600 text-sm">
            请输入您的用户名开始聊天
          </p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              用户名
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入您的用户名..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-colors focus:border-blue-500 focus:outline-none focus:ring-3 focus:ring-blue-100"
              autoComplete="off"
              disabled={state.isLoading}
            />
            
            {/* 用户建议下拉框 */}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-32 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    onClick={() => selectSuggestion(suggestion)}
                    className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex justify-between items-center"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-800">{suggestion}</span>
                      <span className="text-xs text-gray-500">ID: {suggestion}</span>
                    </div>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      用户
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleLogin}
              disabled={!username.trim() || state.isLoading}
              className="flex-1 bg-blue-500 text-white py-3 px-5 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {state.isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>登录中...</span>
                </>
              ) : (
                <span>开始聊天</span>
              )}
            </button>
            
            <button
              onClick={() => {/* TODO: 实现管理用户功能 */}}
              className="bg-gray-100 text-gray-700 py-3 px-5 rounded-lg font-medium hover:bg-gray-200 transition-colors border border-gray-300"
            >
              📊 管理用户
            </button>
            
            <button
              onClick={() => {/* TODO: 实现注销功能 */}}
              className="bg-red-500 text-white py-3 px-5 rounded-lg font-medium hover:bg-red-600 transition-colors"
            >
              🚪 注销登录
            </button>
          </div>

          {state.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{state.error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
