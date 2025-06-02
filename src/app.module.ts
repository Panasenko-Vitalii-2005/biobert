import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ModelModule } from './model/model.module';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}), ModelModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
