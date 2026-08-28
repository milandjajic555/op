import { Module } from '@nestjs/common';
import { RadnikController } from './radnik.controller';
import { RadnikService } from './radnik.service';
import { ProvisioningModule } from '../provisioning/provisioning.module';

@Module({
  imports: [ProvisioningModule],
  controllers: [RadnikController],
  providers: [RadnikService],
  exports: [RadnikService],
})
export class RadnikModule {}