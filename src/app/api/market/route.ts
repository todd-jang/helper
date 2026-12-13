import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { orm } from '@/prisma/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // SELL | FREE
    const q = searchParams.get('q')?.trim().toLowerCase();

    const rows = await orm.MarketItem
      .include('seller')
      .orderBy((m) => m.createdAt.desc())
      .all();

    let items = rows
      .filter((m) => !m.seller.isBlocked)
      .map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        price: m.price,
        currency: m.currency,
        isFree: m.isFree,
        type: m.type,
        location: m.location,
        category: m.category,
        status: m.status,
        seller: {
          id: m.seller.id,
          name: m.seller.name,
          isVerified: m.seller.isPhoneVerified,
        },
        createdAt: m.createdAt,
      }));

    if (type === 'FREE') {
      items = items.filter((i) => i.isFree);
    } else if (type === 'SELL') {
      items = items.filter((i) => !i.isFree);
    }

    if (q) {
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q),
      );
    }

    return NextResponse.json({ items });
  } catch (error) {
    console.error('GET /api/market error:', error);
    return NextResponse.json({ error: '마켓 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: '차단된 계정입니다.' }, { status: 403 });
  }

  const body = await request.json();
  const title = String(body?.title ?? '').trim();
  const description = String(body?.description ?? '').trim();
  const category = String(body?.category ?? '기타').trim();
  const location = String(body?.location ?? '강남구').trim();
  const isFree = Boolean(body?.isFree) || Number(body?.price ?? 0) === 0;
  const price = isFree ? 0 : Math.max(0, Number(body?.price ?? 0));

  if (!title || !description) {
    return NextResponse.json({ error: '제목과 설명을 입력해주세요.' }, { status: 400 });
  }

  const created = await orm.MarketItem.create({
    sellerId: user.id,
    title,
    description,
    type: isFree ? 'FREE' : 'SELL',
    category,
    price,
    isFree,
    location,
    status: 'ACTIVE',
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
