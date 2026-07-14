import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Types } from 'mongoose';
import { Server, Socket } from 'socket.io';
import { Auth, User } from 'src/common/decorator';
import { RoleEnum } from 'src/common/enum';
import type { HUserDocument } from 'src/common/model';
import { CacheService, TokenService } from 'src/common/service';
import { getAuthSocket } from 'src/common/utils';

@WebSocketGateway()
export class RealtimeGateWay
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    private readonly tokenService: TokenService,
    private readonly redisService: CacheService,
  ) {}
  @WebSocketServer()
  private server!: Server; // io

  afterInit(server: Server) {
    console.log('GateWay is running');
  }

  async handleConnection(client: Socket) {
    try {
      console.log(`Connected ${client.id}`);
      const { user, decoded } = await this.tokenService.decodedToken({
        token: getAuthSocket(client),
      });
      client.data = { user, decoded };
      await this.redisService.addSocket(user._id, client.id);
    } catch (error: any) {
      client.emit('custom_error', error.message);
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      await this.redisService.removeSocket(client.data.user._id, client.id);

      const connections =
        (await this.redisService.getSockets(client.data.user._id)) || [];
      if (connections.length < 1) {
        this.server.emit('offline_user', { userId: client.data.user._id });
      }
      console.log(`Disconnected ${client.id}`);
    } catch (error) {
      client.emit('custom_error', error);
    }
  }

  @Auth([RoleEnum.ADMIN])
  @SubscribeMessage('sayHi')
  sayHi(
    @User() user: HUserDocument,
    @MessageBody() body: any,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      console.log('sayHi called');

      console.log({ user });
      console.log({ body, client });
      this.server.emit('sayHi', 'LOLOL');

      return 'Recieved';
    } catch (error) {
      client.emit('custom_error', error);
    }
  }

  changeStock(products: { productId: Types.ObjectId; stock: number }[]) {
    this.server.emit('stock', products);
  }
}
