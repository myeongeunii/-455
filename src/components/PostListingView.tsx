import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  Lightbulb,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  POSTABLE_CATEGORIES,
  type CreateListingPayload,
  type Listing,
  type PostableCategory,
  type StudentProfile,
} from '../types/app';
import { createListing, SUPABASE_SQL_FIX } from '../lib/supabase';

interface PostListingViewProps {
  profile: StudentProfile;
  onCancel: () => void;
  onSuccess: (created: Listing) => void;
}

const TIME_SLOTS = ['12:00~13:00 점심', '14:00~15:00 공강', '17:00 이후'];

const URGENCY_OPTIONS = [
  { label: '선택 안 함', value: '' },
  { label: '개강 D-3 급매', value: '개강 D-3 급매' },
  { label: '단 1개 남음', value: '단 1개 남음' },
  { label: '매너학점 우수', value: '매너학점 4.38' },
  { label: '상태 최상', value: '상태 최상' },
];

const DRAFT_STORAGE_KEY = 'inha_market_post_draft_v1';

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('이미지 파일을 불러올 수 없습니다.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export const PostListingView: React.FC<PostListingViewProps> = ({
  profile,
  onCancel,
  onSuccess,
}) => {
  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const draft = loadDraft();

  const [title, setTitle] = useState<string>(draft?.title ?? '');
  const [category, setCategory] = useState<PostableCategory>(
    draft?.category ?? '전공서적'
  );
  const [priceInput, setPriceInput] = useState<string>(draft?.priceInput ?? '');
  const [sellerName, setSellerName] = useState<string>(
    draft?.sellerName ?? `${profile.name} · ${profile.department}`
  );
  const [campusZone, setCampusZone] = useState<string>(
    draft?.campusZone ?? '7호관 1층 로비'
  );
  const [urgencyBadge, setUrgencyBadge] = useState<string>(
    draft?.urgencyBadge ?? ''
  );
  const [preferredTime, setPreferredTime] = useState<string>('14:00~15:00 공강');
  const [escrowEnabled, setEscrowEnabled] = useState<boolean>(true);
  const [photos, setPhotos] = useState<string[]>(draft?.photos ?? []);
  const [draftSavedToast, setDraftSavedToast] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    isPermissionError: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          title,
          category,
          priceInput,
          sellerName,
          campusZone,
          urgencyBadge,
          photos,
        })
      );
      setDraftSavedToast(true);
      setTimeout(() => setDraftSavedToast(false), 2000);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPhotos((prev) => [dataUrl, ...prev].slice(0, 10));
    } catch (err) {
      setSubmitError({
        message: err instanceof Error ? err.message : '이미지 처리 중 오류가 발생했습니다.',
        isPermissionError: false,
      });
    } finally {
      e.target.value = '';
    }
  };

  const handlePriceChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    setPriceInput(digits);
  };

  const formattedPriceDisplay = priceInput
    ? new Intl.NumberFormat('ko-KR').format(Number(priceInput))
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!title.trim()) {
      setSubmitError({
        message: '상품 제목을 입력해 주세요.',
        isPermissionError: false,
      });
      return;
    }

    const numericPrice = Number(priceInput);
    if (!priceInput || Number.isNaN(numericPrice) || numericPrice < 0) {
      setSubmitError({
        message: '올바른 판매 가격(원)을 입력해 주세요.',
        isPermissionError: false,
      });
      return;
    }

    if (!sellerName.trim()) {
      setSubmitError({
        message: '판매자 이름(또는 학과)을 입력해 주세요.',
        isPermissionError: false,
      });
      return;
    }

    const payload: CreateListingPayload = {
      title: title.trim(),
      price_krw: numericPrice,
      category,
      seller_name: sellerName.trim(),
      campus_zone: campusZone,
      urgency_badge: urgencyBadge.trim() || null,
      image_url: photos[0] ?? null,
    };

    setSubmitting(true);
    const result = await createListing(payload);
    setSubmitting(false);

    if (result.error || !result.data) {
      setSubmitError({
        message: result.error?.isPermissionError
          ? `Supabase INSERT 권한이 필요합니다 (${result.error.code ?? '42501'}). SQL Editor에서 anon INSERT 정책을 허용한 뒤 다시 등록해 주세요.`
          : result.error?.message || '물품 등록에 실패했습니다.',
        isPermissionError: Boolean(result.error?.isPermissionError),
      });
      return;
    }

    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }

    onSuccess(result.data);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            aria-label="닫기"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-slate-800 hover:text-slate-950"
          >
            <X className="w-6 h-6" />
          </button>

          <h1 className="text-[16px] font-extrabold text-slate-900">내 물품 팔기</h1>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[44px] px-2 text-[13px] font-bold text-slate-500 hover:text-[#4B44F5] inline-flex items-center gap-1"
          >
            {draftSavedToast ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                저장됨
              </>
            ) : (
              '임시저장'
            )}
          </button>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto px-4 pt-4 space-y-4"
      >
        {/* Demand Insight Banner */}
        <div className="rounded-2xl bg-[#EFEFFF] border border-[#4B44F5]/10 px-4 py-3.5 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#4B44F5] shrink-0 mt-0.5" />
          <p className="text-[13px] text-slate-700 leading-relaxed">
            우리 과 후배가 가장 많이 찾는 물건이에요 ·{' '}
            <strong className="font-bold text-[#4B44F5]">평균 3시간 내</strong> 첫 채팅 도착
          </p>
        </div>

        {/* Photo Upload Row */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-20 h-20 rounded-2xl bg-white border border-slate-200/80 flex flex-col items-center justify-center gap-1 text-slate-500 hover:border-[#4B44F5] hover:text-[#4B44F5] transition-colors shrink-0"
          >
            <Camera className="w-6 h-6" />
            <span className="text-[11.5px] font-bold tabular-nums">
              {photos.length}/10
            </span>
          </button>

          {photos.map((photo, idx) => (
            <div
              key={`${idx}-${photo.slice(0, 24)}`}
              className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
            >
              <img
                src={photo}
                alt={`업로드 이미지 ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              {idx === 0 && (
                <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#4B44F5] text-white text-[10px] font-bold">
                  대표
                </span>
              )}
              <button
                type="button"
                onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="사진 삭제"
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/70 text-white flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Primary Product Details Card */}
        <div className="rounded-3xl bg-white border border-slate-200/75 p-4 md:p-5 shadow-sm space-y-5">
          {/* Title */}
          <div>
            <label
              htmlFor="listing-title"
              className="block text-[13px] font-bold text-slate-800 mb-2"
            >
              상품 제목
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예) 아두이노 우노 실습 키트 풀세트 (미개봉 센서 포함)"
              className="w-full h-12 px-4 rounded-2xl border border-slate-200 text-[14px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#4B44F5]"
            />
          </div>

          {/* Category */}
          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2">
              카테고리
            </span>
            <div className="flex flex-wrap gap-2">
              {POSTABLE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/25'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price */}
          <div>
            <label
              htmlFor="listing-price"
              className="block text-[13px] font-bold text-slate-800 mb-2"
            >
              판매 가격
            </label>
            <div className="flex items-center px-4 h-12 rounded-2xl border border-slate-200 bg-white focus-within:border-[#4B44F5]">
              <input
                id="listing-price"
                type="text"
                inputMode="numeric"
                value={formattedPriceDisplay}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="18,000"
                className="w-full text-[16px] font-extrabold text-slate-900 tabular-nums placeholder:text-slate-300 focus:outline-none"
              />
              <span className="text-[14px] font-bold text-slate-600 shrink-0">원</span>
            </div>
          </div>

          {/* Seller Name */}
          <div>
            <label
              htmlFor="listing-seller"
              className="block text-[13px] font-bold text-slate-800 mb-2"
            >
              판매자 표기 (학과/이름)
            </label>
            <input
              id="listing-seller"
              type="text"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder="김도영 · 컴퓨터정보공학과 24학번"
              className="w-full h-11 px-4 rounded-2xl border border-slate-200 text-[13.5px] font-medium text-slate-900 focus:outline-none focus:border-[#4B44F5]"
            />
          </div>

          {/* Optional Urgency Badge */}
          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2">
              강조 배지 (선택)
            </span>
            <div className="flex flex-wrap gap-2">
              {URGENCY_OPTIONS.map((opt) => {
                const active = urgencyBadge === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setUrgencyBadge(opt.value)}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-[12px] font-bold transition-colors ${
                      active
                        ? 'bg-[#FFEAE5] text-[#D94E28] border border-[#FF5A36]/30'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Escrow Toggle */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[13px] font-bold text-slate-800">
              에스크로 안전결제 허용(거래 성사율 2.3배 ↑)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={escrowEnabled}
              onClick={() => setEscrowEnabled((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                escrowEnabled ? 'bg-[#4B44F5]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  escrowEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Campus Pricing Tip */}
          <div className="rounded-2xl bg-[#EFEFFF] p-3.5 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-[#4B44F5] shrink-0 mt-0.5" />
            <p className="text-[12.5px] font-medium text-[#3B34DC] leading-relaxed">
              인하공전 학우 87%가 공강 시간 교내 직거래로 판매했어요 · 동일 카테고리 평균 거래가
              15,000~28,000원
            </p>
          </div>
        </div>

        {/* Meetup Zone & Time Card */}
        <div className="rounded-3xl bg-white border border-slate-200/75 p-4 md:p-5 shadow-sm space-y-5">
          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2.5">
              희망 안전거래 구역
            </span>
            <div className="flex flex-wrap gap-2">
              {CAMPUS_ZONES.map((zone) => {
                const active = campusZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setCampusZone(zone)}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/25'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-bold text-slate-800 mb-2.5">
              선호 공강 직거래 시간대
            </span>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = preferredTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredTime(slot)}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/25'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {submitError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-rose-800 leading-relaxed">
                {submitError.message}
              </p>
            </div>
            {submitError.isPermissionError && (
              <pre className="rounded-xl bg-slate-900 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto">
                {SUPABASE_SQL_FIX}
              </pre>
            )}
          </div>
        )}

        {/* Fixed Bottom Submit Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3.5">
          <div className="max-w-3xl mx-auto">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-13 rounded-2xl bg-[#FF5A36] hover:bg-[#E84B28] disabled:opacity-70 text-white font-bold text-[15px] shadow-lg shadow-[#FF5A36]/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Supabase에 등록 중...
                </>
              ) : (
                '인하공전 캠퍼스에 바로 올리기'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
