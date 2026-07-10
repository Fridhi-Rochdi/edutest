import { Global, Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { EmbeddingService } from './embedding.service';
import { NvidiaNimProvider } from './providers/nvidia-nim.provider';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [HttpModule],
  providers: [
    AiService,
    EmbeddingService,
    {
      provide: 'AI_PROVIDER',
      useClass: NvidiaNimProvider,
    },
  ],
  exports: [AiService, EmbeddingService, 'AI_PROVIDER'],
})
export class AiModule {}
