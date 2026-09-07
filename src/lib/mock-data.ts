export type Helper = {
  id: number;
  name: string;
  category: string;
  location: string;
  rating: number;
  reviewCount: number;
  price: number;
  isVerified: boolean;
  isPremium: boolean;
  isElderly: boolean;
  isPopular: boolean;
  bio: string;
};

export const mockHelpers: Helper[] = [
  {
    id: 1,
    name: '김영수',
    category: '청소',
    location: '강남구',
    rating: 4.9,
    reviewCount: 42,
    price: 30000,
    isVerified: true,
    isPremium: true,
    isElderly: false,
    isPopular: true,
    bio: '10년 경력의 청소 전문가입니다.',
  },
  {
    id: 2,
    name: '박순자',
    category: '어르신 돌봄',
    location: '서초구',
    rating: 4.8,
    reviewCount: 25,
    price: 25000,
    isVerified: true,
    isPremium: false,
    isElderly: true,
    isPopular: false,
    bio: '노인 돌봄 경력 15년, 정성이 담긴 돌봄 서비스.',
  },
  {
    id: 3,
    name: '이철수',
    category: '수리',
    location: '송파구',
    rating: 4.7,
    reviewCount: 18,
    price: 40000,
    isVerified: false,
    isPremium: false,
    isElderly: false,
    isPopular: true,
    bio: '가전/가구 수리 전문, 방문 수리 가능.',
  },
];

export type Meetup = {
  id: number;
  title: string;
  description: string;
  location: string;
  date: Date;
  participantCount: number;
  maxParticipants: number;
  host: { name: string; isVerified: boolean; isPremium: boolean };
};

export const mockMeetups: Meetup[] = [
  {
    id: 1,
    title: '주말 자전거 라이딩',
    description: '한강 따라서 자전거 라이딩 하실 분~ 초보자 환영!',
    location: '반포한강공원',
    date: new Date('2026-09-14T10:00:00'),
    participantCount: 8,
    maxParticipants: 15,
    host: { name: '김영수', isVerified: true, isPremium: true },
  },
  {
    id: 2,
    title: '금요일 저녁 보드게임',
    description: '직장인들의 보드게임 모임입니다.',
    location: '강남역 보드게임 카페',
    date: new Date('2026-09-12T19:00:00'),
    participantCount: 12,
    maxParticipants: 12,
    host: { name: '박지민', isVerified: true, isPremium: false },
  },
];

export type MarketItem = {
  id: number;
  title: string;
  price: number;
  isFree: boolean;
  location: string;
  category: string;
  seller: { name: string; isVerified: boolean };
};

export const mockMarketItems: MarketItem[] = [
  {
    id: 1,
    title: '아이폰 15 케이스 (새것)',
    price: 5000,
    isFree: false,
    location: '강남구',
    category: '디지털',
    seller: { name: '김영수', isVerified: true },
  },
  {
    id: 2,
    title: '유아용 장난감 나눔',
    price: 0,
    isFree: true,
    location: '서초구',
    category: '육아',
    seller: { name: '박순자', isVerified: true },
  },
  {
    id: 3,
    title: '옷장 (사용감 있음)',
    price: 20000,
    isFree: false,
    location: '송파구',
    category: '가구',
    seller: { name: '이철수', isVerified: false },
  },
];

export type ChatMessage = {
  id: number;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
};

export const mockChatMessages: ChatMessage[] = [
  {
    id: 1,
    senderId: '1',
    senderName: '김영수',
    text: '안녕하세요! 주말 라이딩 참여하시는 분들 환영합니다~',
    createdAt: new Date('2026-09-12T18:30:00'),
  },
  {
    id: 2,
    senderId: '2',
    senderName: '박지민',
    text: '저도 참여합니다!',
    createdAt: new Date('2026-09-12T18:35:00'),
  },
];