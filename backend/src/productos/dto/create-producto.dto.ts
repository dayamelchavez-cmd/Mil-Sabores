import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { UnidadVenta } from '../../common/constants/enums';

export class CreateProductoDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  clasificacion: string;

  @ApiProperty({ enum: UnidadVenta })
  @IsEnum(UnidadVenta)
  unidadVenta: UnidadVenta;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  precioUnitario: number;
}
