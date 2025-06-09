import { Injectable } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import * as jwt from 'jsonwebtoken';
import { ServerOptions, Server as SocketIOServer } from 'socket.io';

@Injectable()
export class AuthenticatedSocketIoAdapter extends IoAdapter {
  createIOServer(port: number, options?: ServerOptions): SocketIOServer {
    const server = super.createIOServer(port, options);

    server.use((socket, next) => {
      const token = socket.handshake.query?.token;
      if (!token) return next(new Error('Token is missing'));

      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!);
        socket.data.user = payload;
        next();
      } catch {
        next(new Error('Invalid token'));
      }
    });

    return server;
  }
}
