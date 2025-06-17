import {
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import * as jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SocketGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  /**
   * Handles a new WebSocket client connection.
   * Validates the JWT token from the connection query and joins the user to their personal room.
   * If the token is missing or invalid, the socket is disconnected.
   *
   * @param socket - The socket instance representing the connected client
   */
  handleConnection(socket: Socket) {
    const token = socket.handshake.query?.token;
    console.log(token);
    if (!token) {
      socket.disconnect(true);
      return;
    }

    try {
      const payload = jwt.verify(token as string, process.env.JWT_SECRET!);
      socket.data.user = payload;
      socket.join(payload.sub as string);
      console.log(`User ${payload.sub} connected`);
    } catch (e) {
      console.log("Invalid token");
      socket.disconnect(true);
    }
  }

  /**
   * Emits an event to a specific user's room.
   *
   * @param userId - The ID of the user to emit the event to
   * @param event - The name of the event to emit
   * @param data - The data to send with the event
   */
  emitToUser(userId: string, event: string, data: any) {
    this.server.to(userId).emit(event, data);
  }
}
