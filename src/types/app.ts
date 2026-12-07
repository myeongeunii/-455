export type TabId = 'home' | 'safezone' | 'post' | 'chat' | 'profile';
export type ScreenMode = 'onboarding' | 'main' | 'detail';

export const LISTING_CATEGORIES = [
  '전체',
  '전공서적',
  '전자기기',
  '생활·자취',
  '기타',
] as const;

export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

export const POSTABLE_CATEGORIES = [
  '전공서적',
  '전자기기',
  '생활·자취',
  '기타',
] as const;

export type PostableCategory = (typeof POSTABLE_CATEGORIES)[number];

export const CAMPUS_ZONES = [
  '7호관 1층 로비',
  '도서관 1층 카페',
  '학생회관 앞',
  '종합관 앞',
  '인하대 후문 정류장',
] as const;

export const ZONE_FILTERS = [
  { id: 'all', label: '전체 구역', keywords: [] as string[] },
  { id: 'building7', label: '7호관·종합관', keywords: ['7호관', '종합관'] },
  { id: 'library', label: '도서관 앞', keywords: ['도서관'] },
  { id: 'studenthall', label: '학생회관', keywords: ['학생회관'] },
  { id: 'gate', label: '정문·후문', keywords: ['후문', '정문'] },
] as const;

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
  created_at: string;
}

export interface CreateListingPayload {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string | null;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  department: string;
  entryYear: string;
  verifiedMethod: 'webmail' | 'mobile_id';
  verified: boolean;
  mannerGpa: number;
  salesCount: number;
  purchasesCount: number;
  noShowCount: number;
}

export interface TimetableSlot {
  period: string;
  time: string;
  label: string;
  isFree: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'seller' | 'system';
  text: string;
  timestamp: string;
  appointment?: {
    timeLabel: string;
    zoneLabel: string;
  };
}

export interface ChatThread {
  id: string;
  listingId: string | null;
  listingTitle: string;
  listingPriceKrw: number;
  listingCategory: string;
  listingImageUrl: string | null;
  sellerName: string;
  sellerDepartment: string;
  sellerMannerGpa: number;
  statusLabel: string;
  unreadCount: number;
  sellerSchedule: TimetableSlot[];
  messages: ChatMessage[];
}

export interface PeerReview {
  id: string;
  quote: string;
  reviewer: string;
  createdAtLabel: string;
}
