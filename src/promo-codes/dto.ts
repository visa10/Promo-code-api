import {
  IsString,
  IsInt,
  Min,
  Max,
  IsDateString,
  IsEmail,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePromoCodeDto {
  @ApiProperty({example: 'SUMMER20', description: 'Unique promo code string'})
  @IsString()
  code: string;

  @ApiProperty({example: 20, minimum: 1, maximum: 100, description: 'Discount percent'})
  @IsInt()
  @Min(1)
  @Max(100)
  discountPct: number;

  @ApiProperty({example: 100, minimum: 1, description: 'Maximum number of activations'})
  @IsInt()
  @Min(1)
  maxActivations: number;

  @ApiProperty({example: '2026-12-31T23:59:59.000Z', description: 'Expiration date (ISO 8601)'})
  @IsDateString()
  expiresAt: string;
}

export class ActivatePromoCodeDto {
  @ApiProperty({example: 'user@example.com', description: 'Email of the user activating the promo code'})
  @IsEmail()
  email: string;
}

export class ListPromoCodesQueryDto {
  @ApiPropertyOptional({example: 1, minimum: 1, default: 1, description: 'Page number'})
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100, default: 20, description: 'Items per page' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class PromoCodeDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'SUMMER20' })
  code: string;

  @ApiProperty({ example: 20 })
  discountPct: number;

  @ApiProperty({ example: 100 })
  maxActivations: number;

  @ApiProperty({ example: 42 })
  activationsCount: number;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z' })
  expiresAt: Date;

  @ApiProperty({ example: '2026-04-08T10:00:00.000Z' })
  createdAt: Date;
}

export class ActivationItemDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: '2026-04-08T10:00:00.000Z' })
  createdAt: Date;
}

export class PromoCodeDetailDto extends PromoCodeDto {
  @ApiProperty({ type: [ActivationItemDto] })
  activations: ActivationItemDto[];
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 5 })
  totalPages: number;
}

export class PaginatedPromoCodesDto {
  @ApiProperty({type: [PromoCodeDto]})
  data: PromoCodeDto[];

  @ApiProperty({type: PaginationMetaDto})
  meta: PaginationMetaDto;
}

export class ActivationResponseDto {
  @ApiProperty({example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'})
  id: string;

  @ApiProperty({example: 'user@example.com'})
  email: string;

  @ApiProperty({example: 'SUMMER20'})
  promoCode: string;

  @ApiProperty({example: 20})
  discountPct: number;

  @ApiProperty({example: '2026-04-08T10:00:00.000Z'})
  activatedAt: Date;
}
