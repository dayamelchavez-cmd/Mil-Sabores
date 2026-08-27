import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, type JwtPayload } from '../common/decorators/current-user.decorator';
import { RolUsuario } from '../common/constants/enums';
import { InventarioService } from './inventario.service';
import { CreateEntradaDto } from './dto/create-entrada.dto';

@ApiTags('inventario')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventario')
export class InventarioController {
  constructor(private readonly inventarioService: InventarioService) {}

  @Post('entradas')
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Registrar entrada de inventario (solo Administrador)' })
  registrarEntrada(@Body() dto: CreateEntradaDto, @CurrentUser() user: JwtPayload) {
    return this.inventarioService.registrarEntrada(dto, user.sub);
  }

  @Get('stock')
  @ApiOperation({ summary: 'Consultar stock actual (Administrador y Vendedor)' })
  findStockActual() {
    return this.inventarioService.findStockActual();
  }

  @Get('stock/:productoId')
  @ApiOperation({ summary: 'Consultar stock de un producto (Administrador y Vendedor)' })
  findStockPorProducto(@Param('productoId', ParseIntPipe) productoId: number) {
    return this.inventarioService.findStockPorProducto(productoId);
  }

  @Get('movimientos')
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Consultar movimientos de inventario (solo Administrador)' })
  findMovimientos(@Query('productoId') productoId?: string) {
    return this.inventarioService.findMovimientos(productoId ? Number(productoId) : undefined);
  }
}
