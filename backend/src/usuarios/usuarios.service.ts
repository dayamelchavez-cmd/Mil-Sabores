import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UsuarioResponseDto } from './dto/usuario-response.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUsuarioDto): Promise<UsuarioResponseDto> {
    const existente = await this.prisma.usuario.findUnique({
      where: { nombreUsuario: dto.nombreUsuario },
    });
    if (existente) {
      throw new ConflictException('Ya existe un usuario con ese nombre');
    }

    const contrasenaHash = await bcrypt.hash(dto.contrasena, SALT_ROUNDS);

    const usuario = await this.prisma.usuario.create({
      data: {
        nombreUsuario: dto.nombreUsuario,
        contrasenaHash,
        rol: dto.rol,
      },
    });

    return this.toResponseDto(usuario);
  }

  async findAll(): Promise<UsuarioResponseDto[]> {
    const usuarios = await this.prisma.usuario.findMany({ orderBy: { id: 'asc' } });
    return usuarios.map((u) => this.toResponseDto(u));
  }

  private toResponseDto(usuario: {
    id: number;
    nombreUsuario: string;
    rol: string;
    creadoEn: Date;
  }): UsuarioResponseDto {
    return {
      id: usuario.id,
      nombreUsuario: usuario.nombreUsuario,
      rol: usuario.rol as UsuarioResponseDto['rol'],
      creadoEn: usuario.creadoEn,
    };
  }
}
