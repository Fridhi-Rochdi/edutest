import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';
import { DocumentModule } from './document/document.module';
import { ChatModule } from './chat/chat.module';
import { TranscriptModule } from './transcript/transcript.module';
import { TutorModule } from './tutor/tutor.module';
import { SearchModule } from './search/search.module';
import { EssayModule } from './essay/essay.module';
import { SatModule } from './sat/sat.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    AiModule,
    DocumentModule,
    ChatModule,
    TranscriptModule,
    TutorModule,
    SearchModule,
    EssayModule,
    SatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
