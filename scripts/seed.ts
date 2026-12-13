import 'dotenv/config';
import { createHash } from 'node:crypto';
import { db, orm } from '../src/prisma/db.ts';

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

async function seed() {
  console.log('Seeding Helper Match database...');

  const existingUser = await orm.User.first();
  if (existingUser) {
    console.log('Database already has seeded users. Skipping seed.');
    await db.close();
    return;
  }

  // 1. Badges
  const badges = [
    { name: '본인인증 완료', description: '휴대폰 본인인증 완료', icon: '✅', category: 'VERIFICATION' },
    { name: '프리미엄 회원', description: '프리미엄 멤버십 가입', icon: '👑', category: 'MEMBERSHIP' },
    { name: '베스트 헬퍼', description: '평점 4.8 이상, 리뷰 20개 이상', icon: '⭐', category: 'ACTIVITY' },
    { name: '어르신 헬퍼', description: '어르신 돌봄/경력 인증', icon: '🌟', category: 'ACTIVITY' },
    { name: '밋업 리더', description: '커뮤니티 밋업 5회 이상 주최', icon: '🎉', category: 'COMMUNITY' },
  ];
  const createdBadges = [];
  for (const b of badges) {
    createdBadges.push(await orm.Badge.create(b));
  }

  // 2. Users
  const demoPassword = hashPassword('helper1234');
  const kim = await orm.User.create({
    phone: '010-1234-5678',
    email: 'kim@helper.kr',
    passwordHash: demoPassword,
    name: '김영수',
    nickname: '청소마스터',
    membershipType: 'PREMIUM',
    isPhoneVerified: true,
    isIdentityVerified: true,
    riskLevel: 'LOW',
    isHelper: true,
    helperType: 'GENERAL',
  });

  const park = await orm.User.create({
    phone: '010-2345-6789',
    email: 'park@helper.kr',
    passwordHash: demoPassword,
    name: '박순자',
    nickname: '따뜻한돌봄',
    membershipType: 'FREE',
    isPhoneVerified: true,
    isIdentityVerified: true,
    riskLevel: 'LOW',
    isHelper: true,
    helperType: 'SENIOR',
  });

  const lee = await orm.User.create({
    phone: '010-3456-7890',
    email: 'lee@helper.kr',
    passwordHash: demoPassword,
    name: '이철수',
    nickname: '만능수리공',
    membershipType: 'FREE',
    isPhoneVerified: false,
    isIdentityVerified: false,
    riskLevel: 'MEDIUM',
    isHelper: true,
    helperType: 'GENERAL',
  });

  const jimin = await orm.User.create({
    phone: '010-4567-8901',
    email: 'jimin@helper.kr',
    passwordHash: demoPassword,
    name: '박지민',
    nickname: '보드게임러',
    membershipType: 'FREE',
    isPhoneVerified: true,
    isIdentityVerified: false,
    riskLevel: 'LOW',
    isHelper: false,
  });

  const demoUser = await orm.User.create({
    phone: '010-0000-0000',
    email: 'demo@helper.kr',
    passwordHash: demoPassword,
    name: '홍길동',
    nickname: '체험회원',
    membershipType: 'FREE',
    isPhoneVerified: true,
    isIdentityVerified: false,
    riskLevel: 'LOW',
    isHelper: false,
  });

  // 3. UserBadges
  await orm.UserBadge.create({ userId: kim.id, badgeId: createdBadges[0]!.id });
  await orm.UserBadge.create({ userId: kim.id, badgeId: createdBadges[1]!.id });
  await orm.UserBadge.create({ userId: kim.id, badgeId: createdBadges[2]!.id });
  await orm.UserBadge.create({ userId: park.id, badgeId: createdBadges[0]!.id });
  await orm.UserBadge.create({ userId: park.id, badgeId: createdBadges[3]!.id });
  await orm.UserBadge.create({ userId: jimin.id, badgeId: createdBadges[0]!.id });
  await orm.UserBadge.create({ userId: demoUser.id, badgeId: createdBadges[0]!.id });

  // 4. HelperProfiles
  await orm.HelperProfile.create({
    userId: kim.id,
    category: '청소',
    categoriesJson: JSON.stringify(['청소', '정리수납']),
    location: '강남구',
    address: '서울특별시 강남구 역삼동',
    latitude: 37.5006,
    longitude: 127.0364,
    price: 30000,
    pricePerJob: 90000,
    rating: 4.9,
    reviewCount: 42,
    isElderly: false,
    isPopular: true,
    bio: '10년 경력의 청소 전문가입니다. 입주/거주 청소 및 정리수납 깔끔하게 도와드립니다.',
    availableDaysJson: JSON.stringify(['월', '화', '수', '목', '금', '토']),
    availableHours: '09:00-19:00',
    certificationsJson: JSON.stringify(['신원인증 완료', '위생교육 수료']),
    experience: 10,
  });

  await orm.HelperProfile.create({
    userId: park.id,
    category: '어르신 돌봄',
    categoriesJson: JSON.stringify(['어르신 돌봄', '병원 동행', '가사 도움']),
    location: '서초구',
    address: '서울특별시 서초구 반포동',
    latitude: 37.5045,
    longitude: 127.0112,
    price: 25000,
    pricePerJob: 70000,
    rating: 4.8,
    reviewCount: 25,
    isElderly: true,
    isPopular: false,
    bio: '노인 돌봄 경력 15년, 정성이 담긴 돌봄 서비스. 병원 동행과 식사 준비 가능합니다.',
    availableDaysJson: JSON.stringify(['월', '수', '금']),
    availableHours: '08:00-17:00',
    certificationsJson: JSON.stringify(['요양보호사 1급', '신원인증 완료']),
    experience: 15,
  });

  await orm.HelperProfile.create({
    userId: lee.id,
    category: '수리',
    categoriesJson: JSON.stringify(['수리', '설치', '이사']),
    location: '송파구',
    address: '서울특별시 송파구 잠실동',
    latitude: 37.5133,
    longitude: 127.1001,
    price: 40000,
    pricePerJob: 60000,
    rating: 4.7,
    reviewCount: 18,
    isElderly: false,
    isPopular: true,
    bio: '가전/가구 수리 전문, 방문 수리 및 벽걸이 선반 설치 가능.',
    availableDaysJson: JSON.stringify(['화', '목', '토', '일']),
    availableHours: '10:00-20:00',
    certificationsJson: JSON.stringify(['전기기능사']),
    experience: 7,
  });

  // 5. Meetups + Participants + ChatRooms + Messages
  const meetup1 = await orm.Meetup.create({
    title: '주말 자전거 라이딩',
    description: '한강 따라서 자전거 라이딩 하실 분~ 초보자 환영! 안전모 필수입니다.',
    category: 'HOBBY',
    location: '반포한강공원',
    latitude: 37.5103,
    longitude: 126.996,
    startTime: '2026-09-14T10:00:00+09:00',
    maxParticipants: 15,
    authorId: kim.id,
  });

  const meetup2 = await orm.Meetup.create({
    title: '금요일 저녁 보드게임',
    description: '직장인들의 보드게임 모임입니다. 초보도 룰 설명해드려요.',
    category: 'REGULAR',
    location: '강남역 보드게임 카페',
    latitude: 37.4979,
    longitude: 127.0276,
    startTime: '2026-09-12T19:00:00+09:00',
    maxParticipants: 12,
    authorId: jimin.id,
  });

  await orm.MeetupParticipant.create({ userId: kim.id, meetupId: meetup1.id, status: 'APPROVED' });
  await orm.MeetupParticipant.create({ userId: park.id, meetupId: meetup1.id, status: 'APPROVED' });
  await orm.MeetupParticipant.create({ userId: demoUser.id, meetupId: meetup1.id, status: 'APPROVED' });

  await orm.MeetupParticipant.create({ userId: jimin.id, meetupId: meetup2.id, status: 'APPROVED' });
  await orm.MeetupParticipant.create({ userId: kim.id, meetupId: meetup2.id, status: 'APPROVED' });

  const room1 = await orm.ChatRoom.create({
    meetupId: meetup1.id,
    name: '주말 자전거 라이딩 채팅방',
  });
  const room2 = await orm.ChatRoom.create({
    meetupId: meetup2.id,
    name: '금요일 저녁 보드게임 채팅방',
  });

  await orm.ChatMessage.create({
    roomId: room1.id,
    senderId: kim.id,
    content: '안녕하세요! 이번 주 토요일 오전 10시에 반포한강공원에서 만나요 🚴',
    type: 'TEXT',
  });
  await orm.ChatMessage.create({
    roomId: room1.id,
    senderId: park.id,
    content: '저도 참여합니다! 물 챙겨갈게요~',
    type: 'TEXT',
  });
  await orm.ChatMessage.create({
    roomId: room2.id,
    senderId: jimin.id,
    content: '이번 주 보드게임은 카탄이랑 스플렌더 준비했어요!',
    type: 'TEXT',
  });

  // 6. MarketItems
  await orm.MarketItem.create({
    sellerId: kim.id,
    title: '아이폰 15 케이스 (새것)',
    description: '미개봉 투명 맥세이프 케이스입니다. 강남역 직거래 가능해요.',
    type: 'SELL',
    category: '디지털',
    price: 5000,
    isFree: false,
    location: '강남구',
    address: '서울특별시 강남구 역삼동',
    status: 'ACTIVE',
  });

  await orm.MarketItem.create({
    sellerId: park.id,
    title: '유아용 장난감 나눔',
    description: '아이가 커서 깨끗하게 닦아두고 무료나눔 합니다. 필요하신 분 가져가세요.',
    type: 'FREE',
    category: '유아/아동',
    price: 0,
    isFree: true,
    location: '서초구',
    address: '서울특별시 서초구 반포동',
    status: 'ACTIVE',
  });

  await orm.MarketItem.create({
    sellerId: lee.id,
    title: '원목 2인용 식탁',
    description: '사용감 거의 없는 원목 식탁입니다. 직접 가져가셔야 합니다.',
    type: 'SELL',
    category: '가구',
    price: 45000,
    isFree: false,
    location: '송파구',
    address: '서울특별시 송파구 잠실동',
    status: 'ACTIVE',
  });

  // 7. Reviews
  await orm.Review.create({
    authorId: demoUser.id,
    targetId: kim.id,
    rating: 5,
    content: '시간 약속을 정확히 지키시고 구석구석 정말 깨끗하게 청소해주셨어요!',
    itemType: 'HELPER',
    itemId: 1,
  });
  await orm.Review.create({
    authorId: jimin.id,
    targetId: park.id,
    rating: 5,
    content: '어머니 병원 동행을 너무 따뜻하게 잘 해주셔서 감사했습니다.',
    itemType: 'HELPER',
    itemId: 2,
  });

  // 8. Notifications
  await orm.Notification.create({
    userId: demoUser.id,
    title: '헬퍼매치에 오신 것을 환영합니다!',
    content: '주변의 검증된 헬퍼를 찾고 커뮤니티 밋업에 참여해보세요.',
    type: 'SYSTEM',
    link: '/helpers',
  });
  await orm.Notification.create({
    userId: demoUser.id,
    title: '주말 자전거 라이딩 밋업 참여 승인',
    content: '김영수님이 밋업 참여를 승인했습니다. 채팅방에서 인사해보세요!',
    type: 'MEETUP',
    link: `/community/${meetup1.id}/chat`,
  });

  console.log('Seed completed successfully!');
  await db.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
