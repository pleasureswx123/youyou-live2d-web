import { useEffect, useRef, useCallback } from 'react';
import { WSClient } from '../utils/websocket';
import { useUser } from '../contexts/UserContext';
import { useChat } from '../contexts/ChatContext';
import { useSystem } from '../contexts/SystemContext';

export function useWebSocket() {
  const wsClientRef = useRef<WSClient | null>(null);
  const { state: userState } = useUser();
  const { addMessage, setTyping } = useChat();
  const { setConnectionStatus, updatePerformance } = useSystem();

  const connect = useCallback(() => {
    if (wsClientRef.current) {
      wsClientRef.current.close();
    }

    const wsClient = new WSClient({
      url: 'ws://localhost:8000/ws',
      autoReconnect: true,
      getInitPayload: () => {
        if (userState.currentUser) {
          return { type: 'init', user_id: userState.currentUser.userId };
        }
        return null;
      }
    });

    // 连接事件
    wsClient.events.on('open', () => {
      console.log('WebSocket connected');
      setConnectionStatus('online');

      // 设置用户ID
      if (userState.currentUser) {
        wsClient.setUser(userState.currentUser.userId);
      }
    });

    wsClient.events.on('close', () => {
      console.log('WebSocket disconnected');
      setConnectionStatus('offline');
    });

    wsClient.events.on('error', (error: any) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('offline');
    });

    // 消息事件处理
    wsClient.events.on('message', (data: any) => {
      console.log('WebSocket message:', data);
    });

    // 聊天响应
    wsClient.events.on('chat_response', (data: any) => {
      setTyping(false);
      if (data.content) {
        addMessage({
          type: 'bot',
          content: data.content,
        });
      }
    });

    // 流式响应开始
    wsClient.events.on('stream_start', (data: any) => {
      setTyping(true);
      // 可以在这里开始性能计时
      updatePerformance({
        status: { ...useSystem().state.performance.status, llm: 'measuring' }
      });
    });

    // 流式响应数据
    wsClient.events.on('stream_data', (data: any) => {
      if (data.content) {
        // 这里可以实现流式显示
        console.log('Stream data:', data.content);
      }
    });

    // 流式响应结束
    wsClient.events.on('stream_end', (data: any) => {
      setTyping(false);
      updatePerformance({
        status: { ...useSystem().state.performance.status, llm: 'completed' }
      });
    });

    // ASR相关事件
    wsClient.events.on('asr_result', (data: any) => {
      console.log('ASR result:', data);
      if (data.text) {
        // 可以将ASR结果填入输入框
      }
    });

    // TTS相关事件
    wsClient.events.on('tts_audio', (data: any) => {
      console.log('TTS audio received:', data);
      // 这里可以播放音频
    });

    // 性能指标事件
    wsClient.events.on('performance_metrics', (data: any) => {
      updatePerformance({
        llmFirstToken: data.llm_first_token,
        ttsFirstPacket: data.tts_first_packet,
        endToEnd: data.end_to_end,
      });
    });

    wsClientRef.current = wsClient;
    wsClient.connect();
  }, [userState.currentUser, setConnectionStatus, addMessage, setTyping, updatePerformance]);

  const disconnect = useCallback(() => {
    if (wsClientRef.current) {
      wsClientRef.current.close();
      wsClientRef.current = null;
    }
  }, []);

  const sendMessage = useCallback((content: string, extras?: any) => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.chat(content, extras);
    }
  }, []);

  const sendAudioChunk = useCallback((base64: string) => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.audioChunk(base64);
    }
  }, []);

  const startASR = useCallback(() => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.startASR();
    }
  }, []);

  const stopASR = useCallback(() => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.stopASR();
    }
  }, []);

  const changeVoice = useCallback((voiceId: string) => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.changeVoice(voiceId);
    }
  }, []);

  const changeSpeed = useCallback((speed: number) => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.changeSpeed(speed);
    }
  }, []);

  const changeASR = useCallback((asrType: string) => {
    if (wsClientRef.current && wsClientRef.current.isOpen()) {
      wsClientRef.current.changeASR(asrType);
    }
  }, []);

  // 监听发送消息事件
  useEffect(() => {
    const handleSendMessage = (event: any) => {
      const { content, file } = event.detail;
      sendMessage(content, file ? { file_url: file.url } : undefined);
    };

    window.addEventListener('sendChatMessage', handleSendMessage);
    return () => {
      window.removeEventListener('sendChatMessage', handleSendMessage);
    };
  }, [sendMessage]);

  // 当用户登录时自动连接
  useEffect(() => {
    if (userState.isLoggedIn && userState.currentUser) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [userState.isLoggedIn, userState.currentUser, connect, disconnect]);

  return {
    isConnected: wsClientRef.current?.isOpen() || false,
    connect,
    disconnect,
    sendMessage,
    sendAudioChunk,
    startASR,
    stopASR,
    changeVoice,
    changeSpeed,
    changeASR,
  };
}
