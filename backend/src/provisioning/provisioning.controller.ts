import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { ProvisioningService } from './provisioning.service';
import { TenantService } from './tenant.service';

@Controller('provisioning')
export class ProvisioningController {
  constructor(
    private readonly provisioningService: ProvisioningService,
    private readonly tenantService: TenantService,
  ) {}

  @Get('databases')
  async listDatabases() {
    return this.provisioningService.listDatabases();
  }

  @Post('create-db')
  async createDb(@Body('dbName') dbName: string) {
    return this.provisioningService.createDatabaseFromBlueprint(dbName);
  }

  @Delete('databases/:dbName')
  async removeDb(@Param('dbName') dbName: string) {
    return this.provisioningService.removeDatabase(dbName);
  }
}