import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsNumber, IsOptional, IsPositive, ValidateNested } from 'class-validator';

export class DetalleVentaInputDto {
  @ApiProperty()
  @IsInt()
  @IsPositive()
  productoId: number;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  cantidad: number;
}

export class CreateVentaDto {
  @ApiPropertyOptional({ description: 'Si no se envia, se usa el cliente "Consumidor Final"' })
  @IsOptional()
  @IsInt()
  @IsPositive()
  clienteId?: number;

  @ApiProperty({ type: [DetalleVentaInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DetalleVentaInputDto)
  detalles: DetalleVentaInputDto[];
}
