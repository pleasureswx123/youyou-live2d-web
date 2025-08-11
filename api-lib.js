(function () {
  const API_BASE = 'http://localhost:8000';

  async function request(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);
    let data;
    try {
      data = await res.json();
    } catch (e) {
      throw new Error(`Invalid JSON from ${path}`);
    }
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  }

  const API = {

    getUserSession(userId) {
      return request(`/api/user/${encodeURIComponent(userId)}/session`);
    },
    getActiveUsers() {
      return request('/memory/users/active');
    },
    createUserProfile(userId, profile) {
      return request(`/memory/user/${encodeURIComponent(userId)}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile || {}),
      });
    },
    ttsSynthesize(payload) {
      return request('/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {}),
      });
    },
    async upload(file) {
      const formData = new FormData();
      formData.append('file', file);
      const endpoint = file && file.type && file.type.startsWith('image/') ? '/upload/image' : '/upload/file';
      const data = await request(endpoint, { method: 'POST', body: formData });
      if (data && data.success && data.file_url) {
        return `${API_BASE}${data.file_url}`;
      }
      throw new Error((data && data.error) || '上传失败');
    },
    getStatus() {
      return request('/status');
    },
    proactiveSilenceTimeout(currentUserId, payload) {
      return request(`/proactive/silence-timeout/${currentUserId}`, payload ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload || {}),
      } : {});
    },
    controlDeepReasoning(enabled) {
      return request('/control/deep_reasoning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `enabled=${enabled ? 'true' : 'false'}`
      });
    },
    controlWarmUp() {
      return request('/control/warm_up', { method: 'POST' });
    },
  };

  window.API = API;
})();
