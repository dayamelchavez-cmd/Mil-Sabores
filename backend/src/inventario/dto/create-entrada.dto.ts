import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsPositive } from 'class-validator';

export class CreateEntradaDto {
  @ApiProperty()
  @IsInt()
  @IsPositive()
  productoId: number;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  cantidad: number;
}
