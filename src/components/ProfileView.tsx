import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Heart,
  Package,
  Settings,
  X,
} from 'lucide-react';
import type {
  Listing,
  PeerReview,
  StudentProfile,
  TimetableSlot,
} from '../types/app';
import { formatKrw } from '../lib/supabase';
import { ProductVisual } from './ProductVisual';

interface ProfileViewProps {
  profile: StudentProfile;
  listings: Listing[];
  likedIds: string[];
  mySchedule: TimetableSlot[];
  onToggleScheduleSlot: (period: string) => void;
  onOpenDetail: (listing: Listing) => void;
  onReverify: () => void;
  onUpdateProfile: (next: StudentProfile) => void;
}

const REVIEWS: PeerReview[] = [
  {
    id: 'r1',
    quote:
      '"공강 시간 딱 맞춰 7호관 앞으로 나와주셨고 전공책 필기 상태도 완전 깔끔해요!"',
    reviewer: '항공기계과 25학번 인증 학우',
    createdAtLabel: '2일 전',
  },
  {
    id: 'r2',
    quote:
      '"에스크로 안전결제에 실습 키트 작동 확인까지 친절하게 해주셔서 믿고 거래했습니다."',
    reviewer: '메카트로닉스공학과 24학번 인증 학우',
    createdAtLabel: '5일 전',
  },
];

type ActiveSheet = 'none' | 'sales' | 'likes' | 'schedule' | 'settings';

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  listings,
  likedIds,
  mySchedule,
  onToggleScheduleSlot,
  onOpenDetail,
  onReverify,
  onUpdateProfile,
}) => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);

  const myListings = listings.filter((l) =>
    l.seller_name.includes(profile.name)
  );
  const likedListings = listings.filter((l) => likedIds.includes(l.id));
  const gpaPercent = Math.min(100, Math.round((profile.mannerGpa / 4.5) * 100));

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: editName.trim() || profile.name,
      department: editDept.trim() || profile.department,
    });
    setActiveSheet('none');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] pb-24 md:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-slate-900">마이 인하공전</h1>
          <button
            type="button"
            onClick={() => {
              setEditName(profile.name);
              setEditDept(profile.department);
              setActiveSheet('settings');
            }}
            aria-label="프로필 설정"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/60"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 md:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Profile & Manner GPA */}
        <div className="lg:col-span-6 space-y-4">
          {/* Student Profile Card */}
          <div className="rounded-3xl bg-white border border-slate-200/75 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#EFEFFF] to-[#DCE0FF] border-2 border-white shadow-sm flex items-center justify-center text-xl font-extrabold text-[#4B44F5] shrink-0">
                {profile.name.slice(0, 1)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[18px] font-extrabold text-slate-900 truncate">
                    {profile.name} (재학 중)
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                </div>

                <div className="mt-1.5 inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#EFEFFF] text-[#4B44F5] text-[12px] font-bold leading-snug">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    인하공업전문대학 · {profile.department} {profile.entryYear} 인증
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 divide-x divide-slate-100 text-center">
              <div>
                <div className="text-[11.5px] font-medium text-slate-500">판매</div>
                <div className="text-[17px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {profile.salesCount + myListings.length}건
                </div>
              </div>
              <div>
                <div className="text-[11.5px] font-medium text-slate-500">구매</div>
                <div className="text-[17px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {profile.purchasesCount}건
                </div>
              </div>
              <div>
                <div className="text-[11.5px] font-medium text-slate-500">노쇼</div>
                <div className="text-[17px] font-extrabold text-[#0E8A4D] tabular-nums mt-0.5">
                  {profile.noShowCount}회
                </div>
              </div>
            </div>
          </div>

          {/* Campus Manner GPA Card */}
          <div className="rounded-3xl bg-white border border-slate-200/75 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15.5px] font-extrabold text-slate-900">
                나의 캠퍼스 매너학점
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-[#E6F7EE] text-[#0E8A4D] text-[11.5px] font-bold">
                상위 8% 모범 학우
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[24px] font-extrabold text-slate-900 tabular-nums">
                {profile.mannerGpa.toFixed(2)}{' '}
                <span className="text-[18px] font-bold text-slate-800">/ 4.5 (A+)</span>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                시작 학점 3.5
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                style={{ width: `${gpaPercent}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#4B44F5] via-[#0EA5E9] to-[#10B981] transition-all duration-300"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-0.5">
              <span className="px-2.5 py-1 rounded-md bg-[#EFEFFF] text-[#4B44F5] text-[11.5px] font-bold">
                공강 시간 준수 100%
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#E6F7EE] text-[#0E8A4D] text-[11.5px] font-bold">
                교내 안전존 거래 15회
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[11.5px] font-bold">
                재거래 희망 100%
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Peer Reviews & Menu */}
        <div className="lg:col-span-6 space-y-4">
          {/* Recent Reviews Card */}
          <div className="rounded-3xl bg-white border border-slate-200/75 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="w-full flex items-center justify-between text-left mb-3.5"
            >
              <h2 className="text-[15.5px] font-extrabold text-slate-900">
                최근 받은 학우 후기 (14)
              </h2>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  showAllReviews ? 'rotate-90' : ''
                }`}
              />
            </button>

            <div className="divide-y divide-slate-100">
              {REVIEWS.map((review) => (
                <div key={review.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-[13.5px] text-slate-800 leading-relaxed">
                    {review.quote}
                  </p>
                  <p className="text-[11.5px] text-slate-500 mt-1.5">
                    {review.reviewer}
                    {showAllReviews && ` · ${review.createdAtLabel}`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Menu List */}
          <div className="rounded-3xl bg-white border border-slate-200/75 divide-y divide-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveSheet('sales')}
              className="w-full px-5 h-14 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
            >
              <span className="text-[14.5px] font-semibold text-slate-800">
                내 판매/예약 내역
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#4B44F5] tabular-nums">
                  {myListings.length}건
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('likes')}
              className="w-full px-5 h-14 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
            >
              <span className="text-[14.5px] font-semibold text-slate-800">
                관심 목록
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#FF5A36] tabular-nums">
                  {likedListings.length}건
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('schedule')}
              className="w-full px-5 h-14 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
            >
              <span className="text-[14.5px] font-semibold text-slate-800">
                내 공강 시간표 관리
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={onReverify}
              className="w-full px-5 h-14 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
            >
              <span className="text-[14.5px] font-semibold text-slate-800">
                재학생 인증 갱신
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Sub-Sheets */}
      {activeSheet !== 'none' && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl md:rounded-3xl p-5 md:p-6 shadow-2xl max-h-[82vh] overflow-y-auto space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto md:hidden" />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                {activeSheet === 'sales' && (
                  <>
                    <Package className="w-4 h-4 text-[#4B44F5]" />내 판매/예약 내역
                  </>
                )}
                {activeSheet === 'likes' && (
                  <>
                    <Heart className="w-4 h-4 text-[#FF5A36]" />
                    관심 목록
                  </>
                )}
                {activeSheet === 'schedule' && (
                  <>
                    <Calendar className="w-4 h-4 text-[#4B44F5]" />내 공강 시간표 관리
                  </>
                )}
                {activeSheet === 'settings' && (
                  <>
                    <Settings className="w-4 h-4 text-slate-700" />
                    프로필 정보 설정
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeSheet === 'sales' && (
              <div className="space-y-2.5">
                {myListings.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    현재 등록하신 판매 물품이 없습니다.
                  </p>
                ) : (
                  myListings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSheet('none');
                        onOpenDetail(item);
                      }}
                      className="w-full p-2.5 rounded-2xl border border-slate-200 flex items-center gap-3 text-left hover:border-[#4B44F5]"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <ProductVisual
                          title={item.title}
                          category={item.category}
                          imageUrl={item.image_url}
                          variant="mini"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500">{item.campus_zone}</div>
                      </div>
                      <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeSheet === 'likes' && (
              <div className="space-y-2.5">
                {likedListings.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    관심 등록한 물품이 없습니다. 상품 상세에서 하트를 눌러보세요!
                  </p>
                ) : (
                  likedListings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSheet('none');
                        onOpenDetail(item);
                      }}
                      className="w-full p-2.5 rounded-2xl border border-slate-200 flex items-center gap-3 text-left hover:border-[#4B44F5]"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <ProductVisual
                          title={item.title}
                          category={item.category}
                          imageUrl={item.image_url}
                          variant="mini"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500">{item.campus_zone}</div>
                      </div>
                      <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeSheet === 'schedule' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  교시를 탭하여 수업/공강 상태를 변경하면 채팅방 공강 매칭에 즉시 반영됩니다.
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {mySchedule.map((slot) => (
                    <button
                      key={slot.period}
                      type="button"
                      onClick={() => onToggleScheduleSlot(slot.period)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        slot.isFree
                          ? 'border-[#4B44F5] bg-[#EFEFFF] text-[#4B44F5]'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      <div className="text-xs font-semibold opacity-80">
                        {slot.period} ({slot.time})
                      </div>
                      <div className="text-sm font-extrabold mt-0.5 flex items-center justify-between">
                        <span>{slot.label}</span>
                        {slot.isFree && <Check className="w-4 h-4" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSheet === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    표시 이름
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#4B44F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    소속 학과
                  </label>
                  <input
                    type="text"
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#4B44F5]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#4B44F5] text-white text-sm font-bold hover:bg-[#3B34DC]"
                >
                  저장하기
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
