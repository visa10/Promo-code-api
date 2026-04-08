import { Controller, Post, Get, Param, Body, Query, ParseUUIDPipe } from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiBody,
    ApiQuery,
} from '@nestjs/swagger';
import { PromoCodesService } from './promo-codes.service';
import {
    CreatePromoCodeDto,
    ActivatePromoCodeDto,
    ListPromoCodesQueryDto,
    PromoCodeDto,
    PromoCodeDetailDto,
    PaginatedPromoCodesDto,
    ActivationResponseDto,
} from './dto';

@ApiTags('promo-codes')
@Controller('promo-codes')
export class PromoCodesController {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new promo code' })
  @ApiBody({ type: CreatePromoCodeDto })
  @ApiResponse({ status: 201, description: 'Promo code created successfully', type: PromoCodeDto })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Promo code with this code already exists' })
  create(@Body() dto: CreatePromoCodeDto) {
    return this.promoCodesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get paginated list of promo codes' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number (default: 1)' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 20,
    description: 'Items per page (default: 20, max: 100)'
  })
  @ApiResponse({ status: 200, description: 'Paginated list of promo codes', type: PaginatedPromoCodesDto })
  findAll(@Query() query: ListPromoCodesQueryDto) {
      return this.promoCodesService.findAll(query.page!, query.limit!);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single promo code with activations list' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Promo code UUID',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @ApiResponse({ status: 200, description: 'Promo code details with activations', type: PromoCodeDetailDto })
  @ApiResponse({ status: 400, description: 'Invalid UUID format' })
  @ApiResponse({ status: 404, description: 'Promo code not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.promoCodesService.findOne(id);
  }

  @Post(':id/activate')
  @ApiOperation({ summary: 'Activate a promo code for a given email' })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Promo code UUID',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  @ApiBody({ type: ActivatePromoCodeDto })
  @ApiResponse({ status: 201, description: 'Promo code activated successfully', type: ActivationResponseDto })
  @ApiResponse({ status: 400, description: 'Promo code expired or activation limit reached' })
  @ApiResponse({ status: 404, description: 'Promo code not found' })
  @ApiResponse({ status: 409, description: 'This email has already activated this promo code' })
  activate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActivatePromoCodeDto,
  ) {
    return this.promoCodesService.activate(id, dto);
  }
}
