import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser, type JwtPayload } from '../common/decorators/current-user.decorator';
import { RolUsuario } from '../common/constants/enums';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';

@ApiTags('ventas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar una venta (Administrador y Vendedor)' })
  create(@Body() dto: CreateVentaDto, @CurrentUser() user: JwtPayload) {
    return this.ventasService.create(dto, user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Consultar ventas: Administrador ve todas, Vendedor ve solo las propias' })
  findAll(@CurrentUser() user: JwtPayload) {
    return this.ventasService.findAll(user.sub, user.rol === RolUsuario.Administrador);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una venta puntual' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
    return this.ventasService.findOne(id, user.sub, user.rol === RolUsuario.Administrador);
  }
}
