import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsUrl()
  @IsOptional()
  website?: string;

  @IsString()
  @IsNotEmpty()
  primaryContactName: string;

  @IsEmail()
  @IsNotEmpty()
  primaryContactEmail: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
