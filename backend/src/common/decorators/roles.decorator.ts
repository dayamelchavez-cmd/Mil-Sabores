import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../constants/enums';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RolUsuario[]) => SetMetadata(ROLES_KEY, roles);
