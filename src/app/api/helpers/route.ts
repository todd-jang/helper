import { NextResponse } from 'next/server';
import { orm } from '@/prisma/db';
import { DEFAULT_COORDS, haversineKm } from '@/lib/geo';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const q = searchParams.get('q')?.trim().toLowerCase();
    const elderly = searchParams.get('elderly');
    const popular = searchParams.get('popular');

    const latParam = searchParams.get('lat');
    const lngParam = searchParams.get('lng');
    const radiusParam = searchParams.get('radiusKm');

    const originLat = latParam && Number.isFinite(Number(latParam)) ? Number(latParam) : DEFAULT_COORDS.lat;
    const originLng = lngParam && Number.isFinite(Number(lngParam)) ? Number(lngParam) : DEFAULT_COORDS.lng;
    const radiusKm = radiusParam && Number.isFinite(Number(radiusParam)) ? Number(radiusParam) : null;

    const profiles = await orm.HelperProfile
      .where({ isActive: true })
      .include('user', (u) =>
        u.select('id', 'name', 'isPhoneVerified', 'membershipType', 'isBlocked'),
      )
      .orderBy((h) => h.rating.desc())
      .all();

    let result = profiles
      .filter((p) => !p.user.isBlocked)
      .map((p) => {
        const distanceKm =
          p.latitude != null && p.longitude != null
            ? haversineKm(originLat, originLng, p.latitude, p.longitude)
            : 1.0;

        return {
          id: p.id,
          userId: p.userId,
          name: p.user.name,
          category: p.category,
          location: p.location,
          latitude: p.latitude,
          longitude: p.longitude,
          distanceKm,
          rating: p.rating,
          reviewCount: p.reviewCount,
          price: p.price,
          currency: p.currency,
          isVerified: p.user.isPhoneVerified,
          isPremium: p.user.membershipType === 'PREMIUM',
          isElderly: p.isElderly,
          isPopular: p.isPopular,
          bio: p.bio,
        };
      });

    if (radiusKm !== null && radiusKm > 0) {
      result = result.filter((h) => h.distanceKm <= radiusKm);
    }

    if (category && category !== '전체') {
      if (category === '어르신') {
        result = result.filter((h) => h.isElderly || h.category.includes('어르신'));
      } else {
        result = result.filter((h) => h.category.includes(category));
      }
    }
    if (elderly === 'true') {
      result = result.filter((h) => h.isElderly);
    }
    if (popular === 'true') {
      result = result.filter((h) => h.isPopular);
    }
    if (q) {
      result = result.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.category.toLowerCase().includes(q) ||
          h.location.toLowerCase().includes(q) ||
          h.bio.toLowerCase().includes(q),
      );
    }

    result.sort((a, b) => a.distanceKm - b.distanceKm);

    return NextResponse.json(result);
  } catch (error) {
    console.error('GET /api/helpers error:', error);
    return NextResponse.json({ error: '헬퍼 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}
