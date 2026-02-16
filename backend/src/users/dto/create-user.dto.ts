import { IsEmail, IsNotEmpty, IsPhoneNumber, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  name!: string;

  @IsPhoneNumber('RU')
  phone!: string;

  @MinLength(6)
  password!: string;
}
