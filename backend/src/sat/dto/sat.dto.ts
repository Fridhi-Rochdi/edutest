import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateSatQuestionDto {
  @ApiProperty({
    example: 'Math',
    description: 'The topic for the SAT question',
  })
  @IsString()
  @IsNotEmpty()
  topic: string;
}

export class EvaluateSatAnswerDto {
  @ApiProperty({
    example: 'A question about algebra',
    description: 'The SAT question',
  })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({ example: 'x = 42', description: 'The student answer' })
  @IsString()
  @IsNotEmpty()
  studentAnswer: string;
}
