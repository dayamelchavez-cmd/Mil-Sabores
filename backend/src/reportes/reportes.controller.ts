import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolUsuario } from '../common/constants/enums';
import { ReportesService } from './reportes.service';
import { ReporteVentasQueryDto } from './dto/reporte-ventas-query.dto';

@ApiTags('reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.Administrador)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('ventas')
  @ApiOperation({ summary: 'Reporte de ventas filtrable por rango de fechas (solo Administrador)' })
  reporteVentas(@Query() query: ReporteVentasQueryDto) {
    return this.reportesService.reporteVentas(query);
  }

  @Get('inventario')
  @ApiOperation({ summary: 'Reporte de inventario actual (solo Administrador)' })
  reporteInventario() {
    return this.reportesService.reporteInventario();
  }

  @Get('clientes')
  @ApiOperation({ summary: 'Reporte de listado de clientes (solo Administrador)' })
  reporteClientes() {
    return this.reportesService.reporteClientes();
  }
}
