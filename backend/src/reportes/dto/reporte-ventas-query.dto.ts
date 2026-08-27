import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class ReporteVentasQueryDto {
  @ApiPropertyOptional({ description: 'Fecha inicio (ISO 8601), inclusive' })
  @IsOptional()
  @IsISO8601()
  desde?: string;

  @ApiPropertyOptional({ description: 'Fecha fin (ISO 8601), inclusive' })
  @IsOptional()
  @IsISO8601()
  hasta?: string;
}
