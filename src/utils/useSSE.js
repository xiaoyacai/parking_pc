import { EventSourcePolyfill } from 'event-source-polyfill';
import { BASE_URL } from './request';

const STREAM_PATH = '/parking/parking-data/stream';
const PUSH_PATH = '/parking/parking-data/push';

export default class SSEClient {
  constructor(options = {}) {
    this.token = options.token; // GET 流需要 token
    this.clientId = options.clientId || 'admin';
    this.onMessage = options.onMessage || function () {};
    this.onError = options.onError || function () {};
    this.onOpen = options.onOpen || function () {};
    this.eventSource = null;

    // 心跳（默认 10s）
    this.heartbeatIntervalMs = options.heartbeatIntervalMs || 10000;
    this._heartbeatTimer = null;
  }

  _startHeartbeat() {
    this._stopHeartbeat();
    this._heartbeatTimer = setInterval(() => {
      this.push({ type: 'heartbeat', clientId: this.clientId, timestamp: Date.now() }).catch(
        () => {}
      );
    }, this.heartbeatIntervalMs);
  }

  _stopHeartbeat() {
    if (this._heartbeatTimer) {
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
    }
  }

  connect() {
    if (!this.token || !this.clientId) {
      console.error('SSE 连接缺少 token 或 clientId');
      return;
    }

    const fullUrl = `${BASE_URL}${STREAM_PATH}?clientId=${encodeURIComponent(this.clientId)}`;

    this.eventSource = new EventSourcePolyfill(fullUrl, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
      withCredentials: false,
    });

    this.eventSource.onopen = e => {
      console.log('SSE 连接成功');
      this._startHeartbeat();
      this.onOpen(e);
    };

    this.eventSource.onmessage = e => {
      let data = null;
      try {
        data = JSON.parse(e.data);
      } catch {
        data = e.data;
      }
      this.onMessage(data);
    };

    this.eventSource.onerror = err => {
      console.error('SSE 错误：', err);
      this.onError(err);
    };
  }

  async push(payload) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
      headers.token = this.token;
    }

    const response = await fetch(`${BASE_URL}${PUSH_PATH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      credentials: 'omit',
    });

    const raw = await response.text();

    if (!response.ok) {
      throw new Error(`推送失败: ${response.status} ${raw}`);
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      return raw;
    }
  }

  close() {
    this._stopHeartbeat();
    if (this.eventSource) {
      this.eventSource.close();
      console.log('SSE 已关闭');
      this.eventSource = null;
    }
  }
}
