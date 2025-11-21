// utils/sse.js
import { EventSourcePolyfill } from 'event-source-polyfill';
import { BASE_URL } from './request';

function buildAbsoluteUrl(endpoint) {
  if (!endpoint) return BASE_URL;
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }
  return `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
}

export class SSEClient {
  /**
   * @param {string} endpoint 相对或绝对路径
   * @param {{method?:string, headers?:Object, body?:any, token?:string, clientId?:string}} options
   */
  constructor(
    endpoint,
    { method = 'GET', headers = {}, body = null, token = '', clientId = 'default' } = {}
  ) {
    this.endpoint = endpoint;
    this.method = method.toUpperCase();
    this.headers = headers;
    this.body = body;
    this.token = token;
    this.clientId = clientId;

    this.eventSource = null;
    this.controller = null; // POST 专用
  }

  // 建立连接
  connect(onMessage, onError, onOpen) {
    if (this.method === 'GET') {
      const baseUrl = buildAbsoluteUrl(this.endpoint);
      const url = new URL(baseUrl);
      if (this.clientId) {
        url.searchParams.set('clientId', this.clientId);
      }

      const headers = {
        ...this.headers,
        token: this.token,
      };

      this.eventSource = new EventSourcePolyfill(url.toString(), {
        headers,
        withCredentials: false,
      });

      this.eventSource.onopen = e => onOpen && onOpen(e);
      this.eventSource.onerror = e => onError && onError(e);
      this.eventSource.onmessage = e => {
        if (!onMessage) return;
        try {
          const data = JSON.parse(e.data);
          onMessage(data, e);
        } catch (err) {
          onMessage(e.data, e);
        }
      };

      return this.eventSource;
    }

    if (this.method === 'POST') {
      this.controller = new AbortController();
      const url = new URL(buildAbsoluteUrl(this.endpoint));
      if (this.clientId) {
        url.searchParams.set('clientId', this.clientId);
      }

      fetch(url.toString(), {
        method: 'POST',
        headers: {
          ...this.headers,
          'Content-Type': 'application/json',
          token: this.token,
        },
        body: this.body ? JSON.stringify(this.body) : null,
        signal: this.controller.signal,
      })
        .then(async res => {
          if (!res.body) {
            onError && onError(new Error('SSE stream error'));
            return;
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();

          onOpen && onOpen();

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const text = decoder.decode(value, { stream: true });
            text.split('\n').forEach(line => {
              if (!line.startsWith('data:')) return;
              const payload = line.replace('data:', '').trim();
              if (!payload) return;
              try {
                const data = JSON.parse(payload);
                onMessage && onMessage(data);
              } catch (err) {
                onMessage && onMessage(payload);
              }
            });
          }
        })
        .catch(err => {
          if (err.name === 'AbortError') return;
          onError && onError(err);
        });
    }
  }

  // 关闭连接
  close() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.controller) {
      this.controller.abort();
      this.controller = null;
    }
  }

  async push(data) {
    const url = new URL('/sensor/parking-data/push', buildAbsoluteUrl('/'));
    if (this.clientId) {
      url.searchParams.set('clientId', this.clientId);
    }
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        token: this.token,
        ...this.headers,
      },
      body: JSON.stringify(data),
      credentials: 'include',
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`推送失败: ${response.status} ${text}`);
    }
    try {
      return await response.json();
    } catch (error) {
      return await response.text();
    }
  }
}

/**
 * 建立地磁数据 SSE 连接
 * @param {Object} options
 * @param {string} options.token 登录获取的 token
 * @param {string} [options.clientId='admin'] 客户端标识
 * @param {(data: any, event: MessageEvent) => void} [options.onMessage]
 * @param {(event: Event) => void} [options.onOpen]
 * @param {(event: Event) => void} [options.onError]
 * @returns {() => void} 取消连接方法
 */
export function startParkingDataSSE({
  token,
  clientId = 'admin',
  onMessage,
  onOpen,
  onError,
} = {}) {
  if (!token) {
    throw new Error('startParkingDataSSE 需要提供 token');
  }

  const url = `${BASE_URL}/sensor/parking-data/stream?clientId=${encodeURIComponent(clientId)}`;

  const source = new EventSourcePolyfill(url, {
    headers: {
      token,
    },
    withCredentials: false,
  });

  source.onopen = event => {
    onOpen?.(event);
  };

  source.onerror = event => {
    onError?.(event);
  };

  source.onmessage = event => {
    if (!onMessage) return;
    try {
      const data = JSON.parse(event.data);
      onMessage(data, event);
    } catch (error) {
      onMessage(event.data, event);
    }
  };

  return () => {
    source.close();
  };
}
