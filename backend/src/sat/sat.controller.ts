import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SatService } from './sat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GenerateSatQuestionDto, EvaluateSatAnswerDto } from './dto/sat.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('sat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/sat')
export class SatController {
  constructor(private readonly satService: SatService) {}

  @Post('generate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate a SAT question based on a topic' })
  @ApiResponse({ status: 200, description: 'Question generated successfully' })
  generateQuestion(@Body() dto: GenerateSatQuestionDto) {
    return this.satService.generateQuestion(dto.topic);
  }

  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Evaluate student answer for a SAT question' })
  @ApiResponse({ status: 200, description: 'Answer evaluated successfully' })
  evaluateAnswer(@Body() dto: EvaluateSatAnswerDto) {
    return this.satService.evaluateAnswer(dto.question, dto.studentAnswer);
  }
}
