import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EvaluateEssayDto {
  @ApiProperty({
    example: 'The impact of AI on modern education...',
    description: 'The content of the essay to evaluate',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(50, { message: 'Essay must be at least 50 characters long.' })
  text: string;
}
