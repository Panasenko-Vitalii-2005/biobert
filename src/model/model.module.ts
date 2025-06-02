import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ModelController } from './model.controller';
import { ModelService } from './model.service';

@Module({
  imports: [HttpModule],
  controllers: [ModelController],
  providers: [ModelService],
})
export class ModelModule {}
