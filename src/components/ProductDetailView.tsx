import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import type { Listing } from '../types/app';
import { formatKrw, formatRelativeTime } from '../lib/supabase';
import { CampusMapSvg } from './CampusMapSvg';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  listing: Listing;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onStartChat: (listing: Listing, selectedZone: string) => void;
  onReserveEscrow: (listing: Listing, selectedZone: string) => void;
}

const DETAIL_ZONES = [
  { label: '도서관 앞', zoneValue: '도서관 1층 카페' },
  { label: '학생회관 로비', zoneValue: '학생회관 앞' },
  { label: '7호관·종합관 앞', zoneValue: '7호관 1층 로비' },
  { label: '정문·후문', zoneValue: '인하대 후문 정류장' },
];

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  listing,
  isLiked,
  onToggleLike,
  onBack,
  onStartChat,
  onReserveEscrow,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>(
    listing.campus_zone || '도서관 1층 카페'
  );
  const [copiedShare, setCopiedShare] = useState(false);
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reservedDone, setReservedDone] = useState(false);

  const likeCount = 14 + (isLiked ? 1 : 0);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${listing.title} (${formatKrw(listing.price_krw)}) - 인하공전 마켓`
      );
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleConfirmReserve = () => {
    setReservedDone(true);
    setTimeout(() => {
      setReserveModalOpen(false);
      onReserveEscrow(listing, selectedZone);
    }, 650);
  };

  const sellerInitial = (listing.seller_name || '학우').slice(0, 1);

  return (
    <div className="min-h-screen bg-[#F7F8FC] pb-28 md:pb-12">
      {/* Desktop Sticky Subheader */}
      <div className="hidden md:flex sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl w-full mx-auto px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            피드로 돌아가기
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {copiedShare ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                복사 완료
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                공유하기
              </>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto md:px-6 md:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Hero Image & Seller Card */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative w-full aspect-[4/3] md:rounded-3xl overflow-hidden bg-slate-200 shadow-sm">
            <ProductVisual
              title={listing.title}
              category={listing.category}
              imageUrl={listing.image_url}
              variant="hero"
            />

            {/* Mobile Floating Header Buttons */}
            <div className="md:hidden absolute top-3.5 inset-x-3.5 flex items-center justify-between z-20">
              <button
                type="button"
                onClick={onBack}
                aria-label="뒤로 가기"
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center text-slate-800 active:scale-95 transition-transform"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="공유하기"
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center text-slate-800 active:scale-95 transition-transform"
              >
                {copiedShare ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Bottom Image Indicators */}
            <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-20">
              <span className="px-2.5 py-1 rounded-full bg-slate-900/65 text-white text-[11px] font-bold tabular-nums backdrop-blur-sm">
                1 / 1
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A36] text-white text-[11.5px] font-bold shadow-sm">
                <Eye className="w-3.5 h-3.5" />
                지금 6명의 학우가 함께 보는 중
              </span>
            </div>
          </div>

          {/* Seller Trust Card */}
          <div className="mx-4 md:mx-0 rounded-2xl bg-white border border-slate-200/75 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#EFEFFF] text-[#4B44F5] font-extrabold text-sm flex items-center justify-center shrink-0">
                {sellerInitial}
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-extrabold text-slate-900 truncate">
                  {listing.seller_name}
                </div>
                <div className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#4B44F5] mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  인하공전 재학생 인증
                </div>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-lg bg-[#E6F7EE] text-[#0E8A4D] text-[12px] font-bold tabular-nums shrink-0">
              매너학점 4.38 / 4.5
            </span>
          </div>
        </div>

        {/* Right Column: Info, Safe Zone Map, Escrow Guarantee */}
        <div className="lg:col-span-6 px-4 md:px-0 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="px-2.5 py-1 rounded-md bg-slate-200/70 text-slate-700 font-semibold">
                {listing.category}
              </span>
              <span>·</span>
              <span>{formatRelativeTime(listing.created_at)}</span>
              {listing.urgency_badge && (
                <>
                  <span>·</span>
                  <span className="font-bold text-[#D94E28]">
                    {listing.urgency_badge}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-[21px] md:text-[24px] font-extrabold text-slate-900 leading-snug text-balance">
              {listing.title}
            </h1>

            <div className="text-[26px] font-extrabold text-slate-900 tabular-nums pt-0.5">
              {formatKrw(listing.price_krw)}
            </div>

            <p className="text-[13px] font-semibold text-[#4B44F5]">
              오늘 13시 공강 직거래 가능 · 선착순 안전예약
            </p>
          </div>

          {/* Campus Safe Zone Selector Card */}
          <div className="rounded-3xl bg-white border border-slate-200/75 p-4 md:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14.5px] font-extrabold text-slate-900">
                캠퍼스 안전거래 구역 선택 (CCTV 운영)
              </h2>
              <Video className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>

            <CampusMapSvg
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              heightClass="h-36 md:h-40"
            />

            <div className="flex flex-wrap gap-2">
              {DETAIL_ZONES.map((z) => {
                const active =
                  selectedZone === z.zoneValue ||
                  selectedZone.includes(z.label.split('·')[0].split(' ')[0]);
                return (
                  <button
                    key={z.label}
                    type="button"
                    onClick={() => setSelectedZone(z.zoneValue)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[12.5px] font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/25'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Escrow Checklist Card */}
          <div className="rounded-2xl bg-[#EFEFFF] border border-[#4B44F5]/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3B34DC]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>에스크로 안전결제: 수령 확인 후 정산(먹튀 0%)</span>
            </div>
            <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3B34DC]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>노쇼 시 예약금 100% 즉시 환불 및 매너학점 차감</span>
            </div>
            <div className="flex items-center gap-2.5 text-[13px] font-semibold text-[#3B34DC]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>인하공전 재학생 간 교내 안전존 대면 거래</span>
            </div>
          </div>

          {/* Desktop Action Row */}
          <div className="hidden md:flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onToggleLike(listing.id)}
              className={`h-12 px-4 rounded-2xl border flex items-center gap-1.5 font-bold text-sm transition-colors ${
                isLiked
                  ? 'border-rose-300 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span className="tabular-nums">{likeCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onStartChat(listing, selectedZone)}
              className="h-12 px-5 rounded-2xl border border-slate-200 bg-white text-slate-800 font-bold text-sm hover:bg-slate-50 inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              채팅하기
            </button>
            <button
              type="button"
              onClick={() => {
                setReservedDone(false);
                setReserveModalOpen(true);
              }}
              className="flex-1 h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#E84B28] text-white font-bold text-sm shadow-lg shadow-[#FF5A36]/20 transition-all"
            >
              안전거래 구역 예약·결제하기
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3.5 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleLike(listing.id)}
            aria-label="관심 등록"
            className={`min-w-[50px] h-12 px-2 rounded-xl border flex flex-col items-center justify-center transition-colors ${
              isLiked
                ? 'border-rose-300 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="text-[11px] font-bold tabular-nums mt-0.5">{likeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartChat(listing, selectedZone)}
            className="h-12 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-bold text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            채팅하기
          </button>

          <button
            type="button"
            onClick={() => {
              setReservedDone(false);
              setReserveModalOpen(true);
            }}
            className="flex-1 h-12 rounded-xl bg-[#FF5A36] active:scale-[0.99] text-white font-bold text-[13.5px] shadow-md shadow-[#FF5A36]/20 whitespace-nowrap truncate px-3"
          >
            안전거래 구역 예약·결제하기
          </button>
        </div>
      </div>

      {/* Escrow Reservation Confirmation Sheet */}
      {reserveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl md:rounded-3xl p-5 md:p-6 shadow-2xl space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto md:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                에스크로 안전예약 확인
              </h3>
              <button
                type="button"
                onClick={() => setReserveModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F7F8FC] p-3.5 space-y-1.5 text-sm">
              <div className="font-bold text-slate-900 line-clamp-1">{listing.title}</div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>선택 안전존</span>
                <span className="font-bold text-[#4B44F5]">{selectedZone}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>예약 에스크로 금액</span>
                <span className="font-extrabold text-slate-900 tabular-nums">
                  {formatKrw(listing.price_krw)}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              직거래 현장에서 물품 상태 확인 후 &lsquo;수령 확인&rsquo;을 눌러야 판매자에게 정산됩니다.
            </p>

            <button
              type="button"
              onClick={handleConfirmReserve}
              disabled={reservedDone}
              className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#E84B28] text-white font-bold text-sm transition-all disabled:bg-emerald-600"
            >
              {reservedDone
                ? '안전예약 완료! 채팅방으로 이동합니다...'
                : `${formatKrw(listing.price_krw)} 안전예약 확정하기`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
