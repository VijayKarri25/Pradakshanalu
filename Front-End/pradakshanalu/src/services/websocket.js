import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

let stompClient = null;

export const connectWebSocket = (sessionId, onLocationReceived, onRoundUpdate) => {
  if (stompClient?.active) {
    stompClient.deactivate();
  }

  stompClient = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,

    onConnect: () => {
      console.log('WebSocket connected for session:', sessionId);

      stompClient.subscribe(`/topic/session/${sessionId}/location`, (message) => {
        try {
          onLocationReceived(JSON.parse(message.body));
        } catch (e) {
          console.warn('Failed to parse location message:', e);
        }
      });

      stompClient.subscribe(`/topic/session/${sessionId}/round-update`, (message) => {
        try {
          onRoundUpdate(JSON.parse(message.body));
        } catch (e) {
          console.warn('Failed to parse round update:', e);
        }
      });
    },

    onStompError: (frame) => {
      console.error('STOMP error:', frame.headers?.message);
    },

    onWebSocketClose: (event) => {
      console.warn('WebSocket closed. Code:', event.code);
    },

    onWebSocketError: (event) => {
      console.error('WebSocket native error:', event);
    },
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
    console.log('WebSocket disconnected');
  }
};