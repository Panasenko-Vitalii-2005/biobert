import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { QuestionService } from './question.service';

/**
 * WebSocket gateway that handles real-time question submission from clients.
 * 
 * - Clients connect via WebSocket.
 * - Listens for `question` event.
 * - Sends processed question with `answer` event or error if fails.
 */
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class QuestionGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private readonly questionService: QuestionService) {}

  /**
   * Triggered when a new WebSocket client connects.
   * @param client The connected socket client
   */
  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  /**
   * Handles 'question' event from a connected socket client.
   * 
   * @param data The question string sent from the client
   * @param client The socket client sending the question
   * @returns The created question object or error response
   */
  @SubscribeMessage('question')
  async handleQuestion(
    @MessageBody() data: string,
    @ConnectedSocket() client: Socket,
  ): Promise<WsResponse<any>> {
    try {
			const user_id = client.data.user.sub;
			console.log("Recieved question from " + user_id);
			const question = await this.questionService.create({question: data, user_id});

      return { event: 'question', data: question };
    } catch (err) {
      console.error('Error in handleQuestion:', err);
      client.emit('error', 'Internal server error');
      return { event: 'error', data: 'Something went wrong' };
    }
  }
}