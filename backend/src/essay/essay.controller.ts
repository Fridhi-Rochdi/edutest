import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EssayService } from './essay.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EvaluateEssayDto } from './dto/evaluate-essay.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('essay')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/essay')
export class EssayController {
  constructor(private readonly essayService: EssayService) {}

  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Evaluate an essay and provide AI feedback' })
  @ApiResponse({ status: 200, description: 'Essay evaluated successfully' })
  evaluateEssay(@Body() evaluateEssayDto: EvaluateEssayDto) {
    return this.essayService.evaluateEssay(evaluateEssayDto.text);
  }
}
