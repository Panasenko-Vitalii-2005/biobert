import * as jwt from 'jsonwebtoken';
import { Socket } from 'socket.io';
import { SocketGateway } from './socket.gateway';

jest.mock('jsonwebtoken');

describe('SocketGateway', () => {
  let gateway: SocketGateway;

  const mockSocket = (): Partial<Socket> => ({
    handshake: {
      headers: {},
			time: new Date().toISOString(),
			address: '127.0.0.1',
			xdomain: false,
			secure: false,
			issued: Date.now(),
			url: '/socket.io/',
			query: {},
			auth: {}
    },
    disconnect: jest.fn(),
    join: jest.fn(),
    data: {},
  });

  beforeEach(() => {
    gateway = new SocketGateway();
    gateway.server = {
      to: jest.fn().mockReturnValue({ emit: jest.fn() }),
    } as any;
  });

  describe('handleConnection', () => {
    it('should disconnect socket if no token provided', () => {
      const socket = mockSocket() as Socket;

      gateway.handleConnection(socket);

      expect(socket.disconnect).toHaveBeenCalledWith(true);
    });

    it('should disconnect socket if token is invalid', () => {
      const socket = mockSocket() as Socket;
      socket.handshake.query.token = 'invalid_token';

      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('invalid token');
      });

      gateway.handleConnection(socket);

      expect(socket.disconnect).toHaveBeenCalledWith(true);
    });

    it('should join user room and attach payload if token is valid', () => {
      const socket = mockSocket() as Socket;
      socket.handshake.query.token = 'valid_token';

      const payload = { sub: 'user123', name: 'Test User', email: 'test@example.com' };

      (jwt.verify as jest.Mock).mockReturnValue(payload);

      gateway.handleConnection(socket);

      expect(socket.data.user).toEqual(payload);
      expect(socket.join).toHaveBeenCalledWith('user123');
    });
  });

  describe('emitToUser', () => {
    it('should emit event to specific user room', () => {
      const emitMock = jest.fn();
      const toMock = jest.fn().mockReturnValue({ emit: emitMock });

      gateway.server = {
        to: toMock,
      } as any;

      gateway.emitToUser('user123', 'eventName', { key: 'value' });

      expect(toMock).toHaveBeenCalledWith('user123');
      expect(emitMock).toHaveBeenCalledWith('eventName', { key: 'value' });
    });
  });
});
