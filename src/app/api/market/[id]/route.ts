import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isFinite(itemId)) {
    return NextResponse.json({ error: '잘못된 상품 ID입니다.' }, { status: 400 });
  }

  const item = await orm.MarketItem
    .where({ id: itemId })
    .include('seller')
    .first();

  if (!item) {
    return NextResponse.json({ error: '상품을 찾을 수 없습니다.' }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      id: item.id,
      title: item.title,
      description: item.description,
      price: item.price,
      isFree: item.isFree,
      type: item.type,
      category: item.category,
      location: item.location,
      address: item.address,
      status: item.status,
      createdAt: item.createdAt,
      seller: {
        id: item.seller.id,
        name: item.seller.name,
        isVerified: item.seller.isPhoneVerified,
        isPremium: item.seller.membershipType === 'PREMIUM',
      },
    },
  });
}
