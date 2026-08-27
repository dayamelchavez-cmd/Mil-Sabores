import { ApiProperty } from '@nestjs/swagger';
import { RolUsuario } from '../../common/constants/enums';

export class UsuarioResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  nombreUsuario: string;

  @ApiProperty({ enum: RolUsuario })
  rol: RolUsuario;

  @ApiProperty()
  creadoEn: Date;
}
