import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const helperId = Number(id);
  if (!Number.isFinite(helperId)) {
    return NextResponse.json({ error: '잘못된 헬퍼 ID입니다.' }, { status: 400 });
  }

  const profile = await orm.HelperProfile
    .where({ id: helperId })
    .include('user', (u) =>
      u.select('id', 'name', 'phone', 'isPhoneVerified', 'membershipType'),
    )
    .first();

  if (!profile) {
    return NextResponse.json({ error: '헬퍼를 찾을 수 없습니다.' }, { status: 404 });
  }

  const reviews = await orm.Review
    .where({ targetId: profile.userId, itemType: 'HELPER' })
    .include('author', (a) => a.select('id', 'name'))
    .orderBy((r) => r.createdAt.desc())
    .all();

  return NextResponse.json({
    helper: {
      id: profile.id,
      userId: profile.userId,
      name: profile.user.name,
      category: profile.category,
      categories: JSON.parse(profile.categoriesJson) as string[],
      location: profile.location,
      address: profile.address,
      rating: profile.rating,
      reviewCount: profile.reviewCount,
      price: profile.price,
      pricePerJob: profile.pricePerJob,
      isVerified: profile.user.isPhoneVerified,
      isPremium: profile.user.membershipType === 'PREMIUM',
      isElderly: profile.isElderly,
      isPopular: profile.isPopular,
      bio: profile.bio,
      availableDays: JSON.parse(profile.availableDaysJson) as string[],
      availableHours: profile.availableHours,
      certifications: JSON.parse(profile.certificationsJson) as string[],
      experience: profile.experience,
    },
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      content: r.content,
      authorName: r.author.name,
      createdAt: r.createdAt,
    })),
  });
}
