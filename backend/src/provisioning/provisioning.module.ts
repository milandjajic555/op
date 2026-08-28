import { Module } from '@nestjs/common';
import { ProvisioningService } from './provisioning.service';
import { ProvisioningController } from './provisioning.controller';
import { TenantService } from './tenant.service';

@Module({
  controllers: [ProvisioningController],
  providers: [ProvisioningService, TenantService],
  exports: [ProvisioningService, TenantService],
})
export class ProvisioningModule {}