import React, { useEffect, useRef } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { Message } from './Message';

export function MessageList() {
  const { state } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  return (
    <div className="flex-1 overflow-y-auto bg-white">
      {/* 消息列表 */}
      {state.messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}

      {/* 打字指示器 */}
      {state.isTyping && (
        <div className="w-full py-4 border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-6 flex gap-3 items-start">
            <div className="w-8 h-7 bg-gray-100 text-gray-600 rounded border border-gray-200 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
              AI
            </div>
            <div className="flex gap-1 items-center">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-typing"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-typing" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-typing" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* 滚动锚点 */}
      <div ref={messagesEndRef} />
    </div>
  );
}
