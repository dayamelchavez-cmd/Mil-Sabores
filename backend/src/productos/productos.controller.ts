import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolUsuario } from '../common/constants/enums';
import { ProductosService } from './productos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';

@ApiTags('productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('productos')
export class ProductosController {
  constructor(private readonly productosService: ProductosService) {}

  @Post()
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Registrar producto (solo Administrador)' })
  create(@Body() dto: CreateProductoDto) {
    return this.productosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar productos (Administrador y Vendedor)' })
  findAll(@Query('soloActivos') soloActivos?: string) {
    return this.productosService.findAll(soloActivos === 'true');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un producto (Administrador y Vendedor)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.findOne(id);
  }

  @Patch(':id')
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Modificar producto (solo Administrador)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductoDto) {
    return this.productosService.update(id, dto);
  }

  @Delete(':id')
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Eliminar o desactivar producto segun trazabilidad (solo Administrador)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.remove(id);
  }

  @Patch(':id/reactivar')
  @Roles(RolUsuario.Administrador)
  @ApiOperation({ summary: 'Reactivar un producto previamente desactivado (solo Administrador)' })
  reactivar(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.reactivar(id);
  }
}
