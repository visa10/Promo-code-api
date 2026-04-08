import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreatePromoCodeDto, ActivatePromoCodeDto } from './dto';

@Injectable()
export class PromoCodesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePromoCodeDto) {
    try {
      return await this.prisma.promoCode.create({
        data: {
          code: dto.code.toUpperCase(),
          discountPct: dto.discountPct,
          maxActivations: dto.maxActivations,
          expiresAt: new Date(dto.expiresAt),
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException(`Promo code "${dto.code}" already exists`);
      }
      throw e;
    }
  }

  async findAll(page: number, limit: number) {
    const [data, total] = await Promise.all([
      this.prisma.promoCode.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { activations: true } } },
      }),
      this.prisma.promoCode.count(),
    ]);

    return {
      data: data.map((p) => ({
        id: p.id,
        code: p.code,
        discountPct: p.discountPct,
        maxActivations: p.maxActivations,
        activationsCount: p._count.activations,
        expiresAt: p.expiresAt,
        createdAt: p.createdAt,
      })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const promo = await this.prisma.promoCode.findUnique({
      where: { id },
      include: {
        activations: {
          select: { id: true, email: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { activations: true } },
      },
    });

    if (!promo) {
      throw new NotFoundException('Promo code not found');
    }

    return {
      id: promo.id,
      code: promo.code,
      discountPct: promo.discountPct,
      maxActivations: promo.maxActivations,
      activationsCount: promo._count.activations,
      expiresAt: promo.expiresAt,
      createdAt: promo.createdAt,
      activations: promo.activations,
    };
  }

  async activate(id: string, dto: ActivatePromoCodeDto) {
    const email = dto.email.toLowerCase();

    return this.prisma.$transaction(async (tx) => {
      const promo = await tx.promoCode.findUnique({
        where: { id },
        include: { _count: { select: { activations: true } } },
      });

      if (!promo) {
        throw new NotFoundException('Promo code not found');
      }

      if (promo.expiresAt < new Date()) {
        throw new BadRequestException('Promo code has expired');
      }

      if (promo._count.activations >= promo.maxActivations) {
        throw new BadRequestException('Promo code activation limit reached');
      }

      try {
        const activation = await tx.activation.create({
          data: { email, promoCodeId: id },
        });

        return {
          id: activation.id,
          email: activation.email,
          promoCode: promo.code,
          discountPct: promo.discountPct,
          activatedAt: activation.createdAt,
        };
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
          throw new ConflictException('This email has already activated this promo code');
        }
        throw e;
      }
    });
  }
}
