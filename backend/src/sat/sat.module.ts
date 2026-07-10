import { Module } from '@nestjs/common';
import { SatService } from './sat.service';
import { SatController } from './sat.controller';

@Module({
  providers: [SatService],
  controllers: [SatController],
})
export class SatModule {}
