import { Module } from '@nestjs/common';
import { TranscriptService } from './transcript.service';
import { TranscriptController } from './transcript.controller';
import { MinioService } from '../document/minio.service';

@Module({
  providers: [TranscriptService, MinioService],
  controllers: [TranscriptController],
})
export class TranscriptModule {}
