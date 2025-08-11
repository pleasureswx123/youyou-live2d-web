import React from 'react';
import { Message as MessageType } from '../../types';

interface MessageProps {
  message: MessageType;
}

export function Message({ message }: MessageProps) {
  const isUser = message.type === 'user';

  const formatContent = (content: string) => {
    // 简单的文本格式化，支持换行
    return content.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < content.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  const renderAttachments = () => {
    if (!message.attachments || message.attachments.length === 0) return null;

    return (
      <div className="mt-2 space-y-2">
        {message.attachments.map((attachment) => (
          <div key={attachment.id} className="flex items-center gap-2">
            {attachment.type.startsWith('image/') ? (
              <img
                src={attachment.preview || attachment.url}
                alt={attachment.name}
                className="max-w-xs max-h-64 rounded-lg border border-gray-200"
              />
            ) : (
              <div className="bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-2 text-sm text-gray-600">
                <span>📎</span>
                <span>{attachment.name}</span>
                <span className="text-xs text-gray-400">
                  ({(attachment.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={`w-full py-4 ${isUser ? 'bg-gray-50' : 'bg-white'} ${
      message !== undefined ? 'border-b border-gray-100' : ''
    }`}>
      <div className="max-w-3xl mx-auto px-6 flex gap-3 items-start">
        {/* 头像 */}
        <div className={`w-8 h-7 rounded border flex items-center justify-center text-xs flex-shrink-0 mt-0.5 ${
          isUser 
            ? 'bg-gray-100 text-gray-600 border-gray-200' 
            : 'bg-gray-100 text-gray-600 border-gray-200'
        }`}>
          {isUser ? '你' : 'AI'}
        </div>

        {/* 消息内容 */}
        <div className="flex-1 min-w-0">
          <div className="text-gray-800 text-base leading-relaxed">
            {formatContent(message.content)}
          </div>
          
          {/* 附件 */}
          {renderAttachments()}

          {/* 时间戳 */}
          <div className="text-xs text-gray-400 mt-2">
            {message.timestamp.toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
}
