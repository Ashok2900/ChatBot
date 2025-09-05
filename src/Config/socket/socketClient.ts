import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function createSocket(url: string) {
  if (!socket) {
    socket = io(url, { transports: ['websocket'], reconnection: true });
  }
  return socket;
}

export function getSocket() {
  return socket;
}
