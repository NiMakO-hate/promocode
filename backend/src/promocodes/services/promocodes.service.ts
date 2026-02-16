import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Promocode, PromocodeDocument } from '../schemas/promocode.schema';
import { CreatePromocodeDto } from '../dto/create-promocode.dto';
import { UpdatePromocodeDto } from '../dto/update-promocode.dto';

@Injectable()
export class PromocodesService {
  constructor(
    @InjectModel(Promocode.name)
    private readonly promocodeModel: Model<PromocodeDocument>,
  ) {}

  async create(dto: CreatePromocodeDto): Promise<PromocodeDocument> {
    const doc = new this.promocodeModel({
      ...dto,
      startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
      endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
    });

    try {
      return await doc.save();
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new BadRequestException('Promocode with this code already exists');
      }
      throw error;
    }
  }

  async findAll(): Promise<PromocodeDocument[]> {
    return this.promocodeModel.find().exec();
  }

  async findByCode(code: string): Promise<PromocodeDocument | null> {
    return this.promocodeModel.findOne({ code }).exec();
  }

  async findOne(id: string): Promise<PromocodeDocument> {
    const promo = await this.promocodeModel.findById(id).exec();
    if (!promo) {
      throw new NotFoundException('Promocode not found');
    }
    return promo;
  }

  async update(
    id: string,
    dto: UpdatePromocodeDto,
  ): Promise<PromocodeDocument> {
    const update: any = { ...dto };
    if (dto.startsAt) update.startsAt = new Date(dto.startsAt);
    if (dto.endsAt) update.endsAt = new Date(dto.endsAt);

    const promo = await this.promocodeModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();
    if (!promo) {
      throw new NotFoundException('Promocode not found');
    }
    return promo;
  }

  async deactivate(id: string): Promise<PromocodeDocument> {
    const promo = await this.promocodeModel
      .findByIdAndUpdate(id, { isActive: false }, { new: true })
      .exec();
    if (!promo) {
      throw new NotFoundException('Promocode not found');
    }
    return promo;
  }

  async remove(id: string): Promise<void> {
    const res = await this.promocodeModel.findByIdAndDelete(id).exec();
    if (!res) {
      throw new NotFoundException('Promocode not found');
    }
  }
}
