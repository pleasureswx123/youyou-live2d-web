import { WSMessage } from '../types';

class Emitter {
  private _m = new Map<string, Set<Function>>();

  on(type: string, fn: Function) {
    if (!this._m.has(type)) this._m.set(type, new Set());
    this._m.get(type)!.add(fn);
    return () => this.off(type, fn);
  }

  off(type: string, fn: Function) {
    if (this._m.has(type)) {
      this._m.get(type)!.delete(fn);
      if (this._m.get(type)!.size === 0) this._m.delete(type);
    }
  }

  emit(type: string, data?: any) {
    if (this._m.has(type)) {
      for (const fn of Array.from(this._m.get(type)!)) {
        try {
          fn(data);
        } catch (e) {
          console.error('Event handler error:', e);
        }
      }
    }
  }
}

interface WSClientOptions {
  url?: string;
  protocols?: string | string[];
  autoReconnect?: boolean;
  minDelay?: number;
  maxDelay?: number;
  getInitPayload?: () => any;
}

export class WSClient {
  private url: string | null;
  private protocols?: string | string[];
  private autoReconnect: boolean;
  private minDelay: number;
  private maxDelay: number;
  private getInitPayload?: () => any;
  private _retries = 0;
  private _shouldReconnect = true;
  private ws: WebSocket | null = null;
  private queue: string[] = [];
  public events = new Emitter();
  public userId: string | null = null;

  constructor(opts: WSClientOptions = {}) {
    this.url = opts.url || null;
    this.protocols = opts.protocols;
    this.autoReconnect = opts.autoReconnect !== undefined ? opts.autoReconnect : true;
    this.minDelay = opts.minDelay || 2000;
    this.maxDelay = opts.maxDelay || 15000;
    this.getInitPayload = opts.getInitPayload;
  }

  connect(url?: string) {
    if (url) this.url = url;
    if (!this.url) throw new Error('WS URL required');
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(this.url, this.protocols);
    this.ws = ws;

    ws.onopen = () => {
      this._retries = 0;
      this.events.emit('open');
      
      if (this.getInitPayload) {
        try {
          const payload = this.getInitPayload();
          if (payload) this.send(payload);
        } catch (e) {
          console.error('Init payload error:', e);
        }
      }
      
      this._flush();
    };

    ws.onmessage = (ev) => {
      let data = null;
      try {
        data = JSON.parse(ev.data);
      } catch (e) {
        data = ev.data;
      }
      
      this.events.emit('message', data);
      if (data && data.type) {
        this.events.emit(data.type, data);
      }
    };

    ws.onclose = () => {
      this.events.emit('close');
      if (this.autoReconnect && this._shouldReconnect) {
        const delay = Math.min(this.minDelay * (Math.pow(2, this._retries) || 1), this.maxDelay);
        this._retries++;
        setTimeout(() => this.connect(), delay);
      }
    };

    ws.onerror = (e) => {
      this.events.emit('error', e);
    };
  }

  close(code?: number) {
    this._shouldReconnect = false;
    if (this.ws) {
      try {
        this.ws.close(code);
      } catch (e) {
        console.error('Close error:', e);
      }
      this.ws = null;
    }
  }

  private _flush() {
    while (this.queue.length && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(this.queue.shift()!);
    }
  }

  private stringify(payload: any): string {
    return typeof payload === 'string' ? payload : JSON.stringify(payload);
  }

  send(payload: WSMessage | string) {
    const str = this.stringify(payload);
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(str);
    } else {
      this.queue.push(str);
    }
  }

  setUser(userId: string) {
    this.userId = userId;
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.userId) {
      this.send({ type: 'init', user_id: this.userId });
    }
  }

  isOpen(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  // 聊天相关方法
  chat(content: string, extras?: any) {
    const data = Object.assign({ type: 'chat', content: content || '' }, extras || {});
    this.send(data);
  }

  // ASR相关方法
  startASR() {
    this.send({ type: 'start_asr' });
  }

  stopASR() {
    this.send({ type: 'stop_asr' });
  }

  audioChunk(base64: string) {
    this.send({ type: 'audio_chunk', audio_data: base64 });
  }

  changeASR(asrType: string) {
    this.send({ type: 'change_asr', asr_type: asrType });
  }

  // TTS相关方法
  changeSpeed(speed: number) {
    this.send({ type: 'change_speed', speed });
  }

  changeVoice(voiceId: string) {
    this.send({ type: 'change_voice', voice_id: voiceId });
  }

  syncTTSSettings(settings: any) {
    this.send(Object.assign({ type: 'sync_tts_settings' }, settings || {}));
  }
}
