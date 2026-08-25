import { Controller, Get, Post, Patch, Param, Body, Headers, BadRequestException } from '@nestjs/common';
import { RadnikService } from './radnik.service';
import { TenantService } from '../provisioning/tenant.service';
import { CreateRadnikDto } from './dto/create-radnik.dto';
import { UpdateRadnikDto } from './dto/update-radnik.dto';

@Controller('api/radnici')
export class RadnikController {
  constructor(
    private readonly radnikService: RadnikService,
    private readonly tenantService: TenantService,
  ) {}

  private getDbInstance(tenantIdHeader?: string, tenantDbHeader?: string) {
    const tenantId = tenantIdHeader || tenantDbHeader;

    if (!tenantId || tenantId.trim() === '' || tenantId === 'undefined') {
      throw new BadRequestException('Nedostaje važeći "x-tenant-id" ili "x-tenant-db" u zaglavlju (header) zahtjeva.');
    }
    return this.tenantService.getTenantDb(tenantId);
  }

  @Get()
  async getAllRadnici(
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return await this.radnikService.getAllRadnici(db);
  }

  @Post()
  async createRadnik(
    @Body() dto: CreateRadnikDto,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return await this.radnikService.createRadnikWithContract(dto, db);
  }

  // <--- NOVA RUTA ZA EXCEL-LIKE INLINE IZMJENE --->
  @Patch(':id')
  async updateRadnik(
    @Param('id') id: string,
    @Body() dto: UpdateRadnikDto,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    const numericId = parseInt(id, 10);
    return await this.radnikService.updateRadnik(numericId, dto, db);
  }
}