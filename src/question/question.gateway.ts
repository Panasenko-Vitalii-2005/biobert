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

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class QuestionGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private readonly questionService: QuestionService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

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