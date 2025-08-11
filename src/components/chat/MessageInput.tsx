import React, { useState, useRef, useCallback } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { FileAttachment } from '../../types';
import { API } from '../../utils/api';

export function MessageInput() {
  const { state, setInputText, setFile, sendMessage } = useChat();
  const [isRecording, setIsRecording] = useState(false);
  const [asrStatus, setAsrStatus] = useState<'idle' | 'recording' | 'processing'>('idle');
  const [asrText, setAsrText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动调整文本框高度
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    adjustTextareaHeight();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (state.inputText.trim() || state.currentFile) {
      sendMessage(state.inputText, state.currentFile || undefined);
      // 重置文本框高度
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // 创建预览
      const preview = file.type.startsWith('image/') 
        ? URL.createObjectURL(file) 
        : undefined;

      const fileAttachment: FileAttachment = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size,
        type: file.type,
        preview,
      };

      // 如果是图片，直接设置预览
      if (file.type.startsWith('image/')) {
        setFile(fileAttachment);
      } else {
        // 对于其他文件类型，可能需要上传到服务器
        try {
          const url = await API.upload(file);
          setFile({ ...fileAttachment, url });
        } catch (error) {
          console.error('File upload failed:', error);
          alert('文件上传失败');
        }
      }
    } catch (error) {
      console.error('File processing failed:', error);
      alert('文件处理失败');
    }

    // 清空文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = () => {
    if (state.currentFile?.preview) {
      URL.revokeObjectURL(state.currentFile.preview);
    }
    setFile(null);
  };

  const toggleASR = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    setIsRecording(true);
    setAsrStatus('recording');
    setAsrText('正在识别语音...');
    // TODO: 实现实际的语音识别功能
    console.log('Start ASR recording');
  };

  const stopRecording = () => {
    setIsRecording(false);
    setAsrStatus('idle');
    setAsrText('');
    // TODO: 停止语音识别
    console.log('Stop ASR recording');
  };

  const renderFilePreview = () => {
    if (!state.currentFile) return null;

    return (
      <div className="mt-3 p-3 bg-gray-50 rounded-lg flex items-center gap-3">
        {state.currentFile.type.startsWith('image/') ? (
          <img
            src={state.currentFile.preview}
            alt={state.currentFile.name}
            className="w-15 h-15 object-cover rounded"
          />
        ) : (
          <div className="w-15 h-15 bg-gray-200 rounded flex items-center justify-center">
            <span className="text-gray-500 text-sm">📎</span>
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-800 truncate">
            {state.currentFile.name}
          </div>
          <div className="text-xs text-gray-500">
            {(state.currentFile.size / 1024).toFixed(1)} KB
          </div>
        </div>
        
        <button
          onClick={handleRemoveFile}
          className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
        >
          ✕
        </button>
      </div>
    );
  };

  return (
    <div className="px-6 py-6 bg-white border-t border-gray-200">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white border border-gray-300 rounded-xl p-3 shadow-sm focus-within:border-green-500 focus-within:shadow-md transition-all">
          <div className="flex items-end gap-2">
            {/* 文件上传按钮 */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors flex-shrink-0"
            >
              📎
            </button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept="image/*,.pdf,.txt,.doc,.docx"
              className="hidden"
            />

            {/* 文本输入框 */}
            <textarea
              ref={textareaRef}
              value={state.inputText}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="发送消息给悠悠..."
              className="flex-1 border-none outline-none resize-none text-base leading-6 min-h-6 max-h-30"
              rows={1}
            />

            {/* ASR录音按钮 */}
            <button
              onClick={toggleASR}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white transition-all flex-shrink-0 ${
                isRecording 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse-custom' 
                  : 'bg-green-500 hover:bg-green-600'
              }`}
              title="请使用长按空格键进行语音输入"
            >
              🎤
            </button>

            {/* 发送按钮 */}
            <button
              onClick={handleSend}
              disabled={!state.inputText.trim() && !state.currentFile}
              className="px-4 py-1.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              发送
            </button>
          </div>

          {/* 文件预览 */}
          {renderFilePreview()}

          {/* ASR状态显示 */}
          {asrStatus !== 'idle' && (
            <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full animate-wave"></div>
              <span className="text-sm text-green-700 font-medium">{asrText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
