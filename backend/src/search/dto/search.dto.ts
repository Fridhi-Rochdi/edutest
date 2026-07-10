import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SearchQueryDto {
  @ApiProperty({
    example: 'Computer Science degrees in Paris',
    description: 'The search query',
  })
  @IsString()
  @IsNotEmpty()
  query: string;
}
