import { Module } from '@nestjs/common';
import { DocumentService } from './document.service';
import { DocumentController } from './document.controller';
import { MinioService } from './minio.service';

@Module({
  providers: [DocumentService, MinioService],
  controllers: [DocumentController],
})
export class DocumentModule {}
