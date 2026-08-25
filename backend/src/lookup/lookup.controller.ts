import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Headers, 
  BadRequestException,
  ParseIntPipe
} from '@nestjs/common';
import { LookupService } from './lookup.service';
import { TenantService } from '../provisioning/tenant.service';

@Controller('api/lookup')
export class LookupController {
  constructor(
    private readonly lookupService: LookupService,
    private readonly tenantService: TenantService,
  ) {}

  // Pomoćna metoda za validaciju i dohvatanje konekcije na bazu
  private getDbInstance(tenantIdHeader?: string, tenantDbHeader?: string) {
    const tenantId = tenantIdHeader || tenantDbHeader;

    if (!tenantId || tenantId.trim() === '' || tenantId === 'undefined') {
      throw new BadRequestException('Nedostaje važeći "x-tenant-id" ili "x-tenant-db" u zaglavlju (header) zahtjeva.');
    }
    return this.tenantService.getTenantDb(tenantId);
  }

  @Get(':tableKey')
  async getAll(
    @Param('tableKey') tableKey: string,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return this.lookupService.getAll(tableKey, db);
  }

  @Post()
  async create(
    @Body() dto: any,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return this.lookupService.create(dto, db);
  }

  @Put(':tableKey/:id')
  async update(
    @Param('tableKey') tableKey: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: any,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return this.lookupService.update(tableKey, id, dto, db);
  }

  @Delete(':tableKey/:id')
  async remove(
    @Param('tableKey') tableKey: string,
    @Param('id', ParseIntPipe) id: number,
    @Headers('x-tenant-id') tenantId?: string,
    @Headers('x-tenant-db') tenantDb?: string,
  ) {
    const db = this.getDbInstance(tenantId, tenantDb);
    return this.lookupService.remove(tableKey, id, db);
  }
}