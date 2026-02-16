import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';
import { PromoUsageService } from '../services/promo-usage.service';

@UseGuards(JwtAuthGuard)
@Controller('promo-usage')
export class PromoUsageController {
  constructor(private readonly promoUsageService: PromoUsageService) {}

  @Get()
  findAll() {
    return this.promoUsageService.findAll();
  }
}
