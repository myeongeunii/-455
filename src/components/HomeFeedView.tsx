import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  ChevronDown,
  Copy,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  LISTING_CATEGORIES,
  ZONE_FILTERS,
  type Listing,
  type ListingCategory,
} from '../types/app';
import { formatKrw, formatRelativeTime, SUPABASE_SQL_FIX } from '../lib/supabase';
import { ProductVisual } from './ProductVisual';

interface HomeFeedViewProps {
  listings: Listing[];
  loading: boolean;
  error: { code?: string; message: string; isPermissionError: boolean } | null;
  selectedCategory: ListingCategory;
  onSelectCategory: (cat: ListingCategory) => void;
  selectedZoneFilter: string;
  onSelectZoneFilter: (zoneId: string) => void;
  onOpenDetail: (listing: Listing) => void;
  onOpenPost: () => void;
  onOpenSafeZone: () => void;
  onRefresh: () => void;
}

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: '7호관 1층 로비 안전거래 알림',
    body: '오늘 교내 직거래 38건이 안전하게 완료되었습니다.',
    time: '방금 전',
  },
  {
    id: 'n2',
    title: '공강 시간표 매칭 도착',
    body: '김도영 학우가 오늘 5교시(13시) 직거래를 희망합니다.',
    time: '12분 전',
  },
  {
    id: 'n3',
    title: '에스크로 정산 완료',
    body: '직전 거래의 수령 확인이 완료되어 매너학점이 +0.04 상승했습니다.',
    time: '어제',
  },
];

export const HomeFeedView: React.FC<HomeFeedViewProps> = ({
  listings,
  loading,
  error,
  selectedCategory,
  onSelectCategory,
  selectedZoneFilter,
  onSelectZoneFilter,
  onOpenDetail,
  onOpenPost,
  onOpenSafeZone,
  onRefresh,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const activeZone = ZONE_FILTERS.find((z) => z.id === selectedZoneFilter);

    return listings.filter((item) => {
      const categoryMatch =
        selectedCategory === '전체' || item.category === selectedCategory;

      const zoneMatch =
        !activeZone ||
        activeZone.id === 'all' ||
        activeZone.keywords.some((kw) =>
          (item.campus_zone || '').toLowerCase().includes(kw.toLowerCase())
        );

      const queryMatch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.seller_name.toLowerCase().includes(query) ||
        item.campus_zone.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      return categoryMatch && zoneMatch && queryMatch;
    });
  }, [listings, selectedCategory, selectedZoneFilter, searchQuery]);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_FIX);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  return (
    <div className="pb-24 md:pb-10">
      {/* Top App Header */}
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#4B44F5] flex items-center justify-center shrink-0 shadow-sm shadow-[#4B44F5]/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[16px] font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                인하공전 마켓
              </div>
              <button
                type="button"
                onClick={onOpenSafeZone}
                className="flex items-center gap-0.5 text-[11.5px] font-medium text-slate-500 hover:text-[#4B44F5] transition-colors truncate"
              >
                <span>인천 미추홀구 · 인하공전 캠퍼스</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="상품 검색"
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                searchOpen
                  ? 'bg-[#4B44F5]/10 text-[#4B44F5]'
                  : 'text-slate-700 hover:bg-slate-200/60'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="알림 보기"
              className="relative min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5A36] ring-2 ring-[#F7F8FC]" />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="max-w-6xl mx-auto px-4 md:px-6 pb-3">
            <div className="flex items-center gap-2 h-11 px-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm focus-within:border-[#4B44F5]">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 계산기, 7호관 등 키워드 검색..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Notification Dropdown Drawer */}
      {notifOpen && (
        <div className="max-w-6xl mx-auto px-4 md:px-6 mt-2">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-900">캠퍼스 거래 알림</span>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                닫기
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{n.title}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 md:px-6 pt-3.5 space-y-3.5">
        {/* Safe Trade Live Ticker Card */}
        <button
          type="button"
          onClick={onOpenSafeZone}
          className="w-full text-left rounded-2xl bg-white border border-slate-200/75 px-4 py-3 shadow-[0_2px_8px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 hover:border-[#4B44F5]/40 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-[13px] md:text-sm font-medium text-slate-700 truncate">
              오늘 <span className="font-bold text-[#4B44F5]">7호관·도서관 앞</span>에서 전공서적{' '}
              <span className="font-bold text-slate-900 tabular-nums">38건</span> 직거래 완료
            </p>
          </div>
          <span className="text-xs font-semibold text-[#4B44F5] shrink-0 hidden sm:inline">
            안전존 보기
          </span>
        </button>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {LISTING_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-bold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/25'
                      : 'bg-white text-slate-700 border border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            aria-label="새로고침"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </button>
        </div>

        {/* Campus Zone Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {ZONE_FILTERS.map((zone) => {
            const active = selectedZoneFilter === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZoneFilter(zone.id)}
                className={`min-h-[34px] px-3 py-1.5 rounded-lg text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EAE9FF] text-[#4B44F5]'
                    : 'bg-white text-slate-500 border border-slate-200/70 hover:text-slate-800'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Supabase Error State (e.g. 42501 RLS permission denied) */}
        {error && (
          <div className="rounded-2xl bg-white border border-rose-200 p-4 md:p-5 shadow-sm space-y-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-slate-900">
                  {error.isPermissionError
                    ? 'Supabase public.listings 테이블 접근 권한 설정이 필요합니다'
                    : '데이터를 불러오는 중 문제가 발생했습니다'}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {error.isPermissionError
                    ? `Supabase에서 anon 역할의 조회/등록 권한이 차단되어 있습니다 (${error.code ?? '42501'}). 아래 SQL을 Supabase SQL Editor에서 실행한 뒤 다시 시도해 주세요.`
                    : error.message}
                </p>
              </div>
            </div>

            {error.isPermissionError && (
              <div className="rounded-xl bg-slate-900 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">
                <pre>{SUPABASE_SQL_FIX}</pre>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4B44F5] text-white text-xs font-bold hover:bg-[#3B34DC]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                다시 연결 시도
              </button>
              {error.isPermissionError && (
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      SQL 복사됨
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      권한 SQL 복사
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && listings.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-2xl bg-white border border-slate-200/70 p-3.5 flex gap-3.5 animate-pulse"
              >
                <div className="w-24 h-24 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="w-24 h-4 rounded bg-slate-200" />
                  <div className="w-full h-4 rounded bg-slate-200" />
                  <div className="w-2/3 h-3 rounded bg-slate-100" />
                  <div className="w-20 h-5 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredListings.length === 0 && (
          <div className="rounded-3xl bg-white border border-slate-200/70 p-8 text-center">
            <p className="text-base font-bold text-slate-900">
              {listings.length === 0
                ? '아직 등록된 캠퍼스 물품이 없어요'
                : '선택한 조건에 맞는 물품이 없어요'}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {listings.length === 0
                ? '인하공전 학우들에게 첫 중고 물품을 등록해 보세요!'
                : '다른 카테고리나 구역을 선택하거나 검색어를 지워보세요.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              {listings.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('전체');
                    onSelectZoneFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  필터 초기화
                </button>
              )}
              <button
                type="button"
                onClick={onOpenPost}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-bold hover:bg-[#E84B28]"
              >
                <Plus className="w-4 h-4" />
                내 물품 올리기
              </button>
            </div>
          </div>
        )}

        {/* Listings Grid */}
        {filteredListings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredListings.map((item) => {
              const isMannerBadge =
                item.urgency_badge?.includes('매너') ||
                item.urgency_badge?.includes('인증');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenDetail(item)}
                  className="w-full text-left rounded-2xl bg-white border border-slate-200/70 p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-[#4B44F5]/40 hover:shadow-[0_6px_18px_rgba(75,68,245,0.08)] active:scale-[0.995] transition-all flex items-start gap-3.5"
                >
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                    <ProductVisual
                      title={item.title}
                      category={item.category}
                      imageUrl={item.image_url}
                      variant="thumb"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[96px]">
                    <div>
                      {item.urgency_badge ? (
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold mb-1.5 ${
                            isMannerBadge
                              ? 'bg-[#E6F7EE] text-[#0E8A4D]'
                              : 'bg-[#FFEAE5] text-[#D94E28]'
                          }`}
                        >
                          {item.urgency_badge}
                        </span>
                      ) : (
                        <span className="inline-block text-[11px] font-semibold text-[#4B44F5] mb-1">
                          {item.category}
                        </span>
                      )}

                      <h3 className="text-[14.5px] font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-[12px] text-slate-500 mt-1 truncate">
                        {item.campus_zone} · {formatRelativeTime(item.created_at)}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[16.5px] font-extrabold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 truncate max-w-[90px]">
                        {item.seller_name}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
