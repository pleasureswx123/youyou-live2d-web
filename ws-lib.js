(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory)
  } else if (typeof exports === 'object') {
    module.exports = factory()
  } else {
    root.YuYuWS = factory()
  }
})(this, function () {
  function Emitter() {
    this._m = new Map()
  }
  Emitter.prototype.on = function (t, f) {
    if (!this._m.has(t)) this._m.set(t, new Set());
    this._m.get(t).add(f);
    return () => this.off(t, f)
  };
  Emitter.prototype.off = function (t, f) {
    if (this._m.has(t)) {
      this._m.get(t).delete(f);
      if (this._m.get(t).size === 0) this._m.delete(t)
    }
  };
  Emitter.prototype.emit = function (t, d) {
    if (this._m.has(t)) {
      for (const f of Array.from(this._m.get(t))) try {
        f(d)
      } catch (e) {
      }
    }
  };
  function j(v) {
    return typeof v === 'string' ? v : JSON.stringify(v)
  }
  class Client {
    constructor(opts) {
      this.url = opts && opts.url ? opts.url : null;
      this.protocols = opts && opts.protocols ? opts.protocols : void 0;
      this.autoReconnect = opts && opts.autoReconnect !== void 0 ? opts.autoReconnect : true;
      this.minDelay = opts && opts.minDelay || 2000;
      this.maxDelay = opts && opts.maxDelay || 15000;
      this.getInitPayload = opts && opts.getInitPayload || null;
      this._retries = 0;
      this._shouldReconnect = true;
      this.ws = null;
      this.queue = [];
      this.events = new Emitter();
      this.userId = null
    }
    connect(u) {
      if (u) this.url = u;
      if (!this.url) throw new Error('WS URL required');
      if (this.ws && this.ws.readyState === 1) return;
      const ws = new WebSocket(this.url, this.protocols);
      this.ws = ws;
      ws.onopen = () => {
        this._retries = 0;
        this.events.emit('open');
        if (this.getInitPayload) {
          try {
            const p = this.getInitPayload();
            if (p) this.send(p)
          } catch (e) {
          }
        }
        this._flush()
      };
      ws.onmessage = (ev) => {
        let data = null;
        try {
          data = JSON.parse(ev.data)
        } catch (e) {
          data = ev.data
        }
        this.events.emit('message', data);
        if (data && data.type) this.events.emit(data.type, data)
      };
      ws.onclose = () => {
        this.events.emit('close');
        if (this.autoReconnect && this._shouldReconnect) {
          const d = Math.min(this.minDelay * (Math.pow(2, this._retries) || 1), this.maxDelay);
          this._retries++;
          setTimeout(() => this.connect(), d)
        }
      };
      ws.onerror = (e) => {
        this.events.emit('error', e)
      }
    }
    close(c) {
      this._shouldReconnect = false;
      if (this.ws) {
        try {
          this.ws.close(c)
        } catch (e) {
        }
        this.ws = null
      }
    }
    _flush() {
      while (this.queue.length && this.ws && this.ws.readyState === 1) {
        this.ws.send(this.queue.shift())
      }
    }
    send(payload) {
      const s = j(payload);
      if (this.ws && this.ws.readyState === 1) {
        this.ws.send(s)
      } else {
        this.queue.push(s)
      }
    }
    setUser(userId) {
      this.userId = userId;
      if (this.ws && this.ws.readyState === 1 && this.userId) {
        this.send({type: 'init', user_id: this.userId})
      }
    }
    isOpen() {
      return this.ws && this.ws.readyState === 1
    }
    chat(content, extras) {
      const data = Object.assign({type: 'chat', content: content || ''}, extras || {});
      this.send(data)
    }
    startASR() {
      this.send({type: 'start_asr'})
    }
    stopASR() {
      this.send({type: 'stop_asr'})
    }
    audioChunk(base64) {
      this.send({type: 'audio_chunk', audio_data: base64})
    }
    changeASR(asr_type) {
      this.send({type: 'change_asr', asr_type})
    }
    changeSpeed(speed) {
      this.send({type: 'change_speed', speed})
    }
    changeVoice(voice_id) {
      this.send({type: 'change_voice', voice_id})
    }
    syncTTSSettings(settings) {
      this.send(Object.assign({type: 'sync_tts_settings'}, settings || {}))
    }
  }
  return {Client}
});
