import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { NatsModule } from './nats/nats.module';
import { NatsService } from './nats/nats.service';

@Module({
  imports: [NatsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
