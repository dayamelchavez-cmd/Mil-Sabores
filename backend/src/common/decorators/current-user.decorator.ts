import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RolUsuario } from '../constants/enums';

export interface JwtPayload {
  sub: number;
  nombreUsuario: string;
  rol: RolUsuario;
}

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): JwtPayload => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
