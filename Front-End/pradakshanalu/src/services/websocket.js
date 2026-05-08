import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
let stompClient = null;

export const connectWebSocket = (sessionId, onLocation, onRound, onSession) => {
  if (stompClient?.active) stompClient.deactivate();
  stompClient = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      console.log('✅ WebSocket connected for session:', sessionId);

      stompClient.subscribe(`/topic/session/${sessionId}/location`, (m) => {
        try {
          onLocation(JSON.parse(m.body));
        } catch {
          console.warn('⚠️ Failed to parse location:', m.body);
        }
      });

      stompClient.subscribe(`/topic/session/${sessionId}/round-update`, (m) => {
        try {
          onRound(JSON.parse(m.body));
        } catch {
          console.warn('⚠️ Failed to parse round-update:', m.body);
        }
      });

      stompClient.subscribe(`/topic/session/${sessionId}/updates`, (m) => {
        try {
          onSession(JSON.parse(m.body));
        } catch {
          console.warn('⚠️ Failed to parse session update:', m.body);
        }
      });
    },
    onStompError: (f) => console.error('❌ STOMP error:', f.headers?.message, f.body),
    onWebSocketClose: (e) => console.warn('⚠️ WS closed. Code:', e.code),
    onWebSocketError: (e) => console.error('❌ WS error:', e),
  });
  stompClient.activate();
};

export const sendLocation = (sessionId, latitude, longitude, accuracy) => {
  if (stompClient?.active) {
    stompClient.publish({
      destination: `/app/location/${sessionId}`,
      body: JSON.stringify({ latitude, longitude, accuracy }),
    });
  }
};

export const disconnectWebSocket = () => {
  if (stompClient?.active) {
    stompClient.deactivate();
    stompClient = null;
    console.log('🔌 WebSocket disconnected');
  }
};