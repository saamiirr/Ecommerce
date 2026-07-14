import { Module } from '@nestjs/common';
import { RealtimeGateWay } from './realtime.gateway';
import { CacheService, TokenService } from 'src/common/service';

@Module({
  providers: [RealtimeGateWay, TokenService, CacheService],
})
export class RealtimeModule {}
