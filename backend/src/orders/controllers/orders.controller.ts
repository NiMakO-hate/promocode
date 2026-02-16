import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { OrdersService } from '../services/orders.service';
import { ApplyPromocodeDto } from '../dto/apply-promocode.dto';
import { JwtAuthGuard } from '../../auth/jwt/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('apply-promocode')
  async applyPromocode(@Req() req: any, @Body() dto: ApplyPromocodeDto) {
    const userId = req.user.userId ?? req.user.sub;
    return this.ordersService.applyPromocodeForUser(userId, dto);
  }

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get('my')
  findMy(@Req() req: any) {
    const userId = req.user.userId ?? req.user.sub;
    return this.ordersService.findForUser(userId);
  }
}
