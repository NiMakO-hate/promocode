import { IsMongoId, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ApplyPromocodeDto {
  @IsNumber()
  @Min(0)
  amount!: number;

  @IsString()
  promocodeCode!: string;

  @IsOptional()
  @IsMongoId()
  userId?: string;
}

