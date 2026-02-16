import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreatePromocodeDto {
  @IsString()
  code!: string;

  @IsInt()
  @Min(0)
  @Max(100)
  discountPercent!: number;

  @IsInt()
  @Min(0)
  totalLimit!: number;

  @IsInt()
  @Min(0)
  perUserLimit!: number;

  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

