import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MoreVertical,
  Plus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { ChatThread, TimetableSlot } from '../types/app';
import { formatKrw } from '../lib/supabase';
import { ProductVisual } from './ProductVisual';

interface ChatViewProps {
  threads: ChatThread[];
  activeThreadId: string;
  mySchedule: TimetableSlot[];
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onConfirmAppointment: (
    threadId: string,
    timeLabel: string,
    zoneLabel: string
  ) => void;
  onBack: () => void;
}

const MEETUP_ZONES = ['7호관 1층 로비 안전존', '도서관 앞', '학생회관 로비'];

export const ChatView: React.FC<ChatViewProps> = ({
  threads,
  activeThreadId,
  mySchedule,
  onSelectThread,
  onSendMessage,
  onConfirmAppointment,
  onBack,
}) => {
  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0];

  const [inputText, setInputText] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('5교시 13시');
  const [selectedZone, setSelectedZone] = useState('7호관 1층 로비 안전존');
  const [showScheduler, setShowScheduler] = useState(true);
  const schedulerRef = useRef<HTMLDivElement | null>(null);

  const overlapPeriods = useMemo(() => {
    if (!activeThread) return [];
    return mySchedule.filter((mine, idx) => {
      const theirs = activeThread.sellerSchedule[idx];
      return mine.isFree && theirs?.isFree;
    });
  }, [mySchedule, activeThread]);

  if (!activeThread) return null;

  const activeOverlap =
    mySchedule.find((s) => `${s.period} ${s.time}` === selectedPeriod) ||
    overlapPeriods[0] ||
    mySchedule[2];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(activeThread.id, trimmed);
    setInputText('');
  };

  const handleConfirm = () => {
    const timeShort = activeOverlap?.time.replace('시', ':10') || '13:10';
    const zoneShort = selectedZone.replace(' 1층 로비 안전존', ' 안전존');
    onConfirmAppointment(activeThread.id, `오늘 ${timeShort}`, zoneShort);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col pb-20 md:pb-6">
      {/* Top Chat Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/75">
        <div className="max-w-4xl mx-auto px-3 md:px-6 h-15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[14.5px] font-extrabold text-slate-900 truncate">
                {activeThread.sellerName} · {activeThread.sellerDepartment}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F7EE] text-[#0E8A4D] text-[10.5px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  재학생 인증
                </span>
                <span className="text-[11.5px] font-semibold text-slate-500 tabular-nums">
                  매너학점 {activeThread.sellerMannerGpa.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowScheduler((prev) => !prev)}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="스케줄러 토글"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        {/* Thread Switcher Strip (if multiple chats exist) */}
        {threads.length > 1 && (
          <div className="max-w-4xl mx-auto px-4 pb-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {threads.map((t) => {
              const active = t.id === activeThread.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectThread(t.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#4B44F5] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t.sellerName}
                  {t.unreadCount > 0 && ` (${t.unreadCount})`}
                </button>
              );
            })}
          </div>
        )}

        {/* Linked Listing Summary Row */}
        <div className="border-t border-slate-100 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                <ProductVisual
                  title={activeThread.listingTitle}
                  category={activeThread.listingCategory}
                  imageUrl={activeThread.listingImageUrl}
                  variant="mini"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-[#EFEFFF] text-[#4B44F5] text-[10.5px] font-bold shrink-0">
                    {activeThread.statusLabel}
                  </span>
                  <span className="text-[13px] font-semibold text-slate-800 truncate">
                    {activeThread.listingTitle}
                  </span>
                </div>
                <div className="text-[14px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {formatKrw(activeThread.listingPriceKrw)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowScheduler(true);
                schedulerRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-2 rounded-xl border border-[#4B44F5] text-[#4B44F5] text-xs font-bold hover:bg-[#4B44F5]/5 whitespace-nowrap shrink-0"
            >
              약속 잡기
            </button>
          </div>
        </div>
      </header>

      {/* Main Chat & Free-Period Scheduler Body */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-6 pt-4 space-y-4">
        {/* Chat Messages */}
        <div className="space-y-3">
          {activeThread.messages.map((msg) => {
            if (msg.appointment) {
              return (
                <div
                  key={msg.id}
                  className="ml-auto max-w-[85%] md:max-w-sm rounded-2xl bg-[#4B44F5] text-white p-3.5 shadow-sm space-y-1.5"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white/90">
                    <CheckCircle2 className="w-4 h-4" />
                    공강 직거래 약속 확정
                  </div>
                  <p className="text-sm font-extrabold">
                    {msg.appointment.timeLabel} · {msg.appointment.zoneLabel}
                  </p>
                  <p className="text-[11px] text-white/80">
                    약속 10분 전 서로 위치 확인 알림이 전송됩니다.
                  </p>
                </div>
              );
            }

            if (msg.sender === 'me') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-[#4B44F5] text-white px-4 py-2.5 text-[13.5px] font-medium shadow-sm">
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {activeThread.sellerName.slice(0, 1)}
                </div>
                <div>
                  <div className="max-w-xs md:max-w-md rounded-2xl rounded-tl-sm bg-white border border-slate-200/70 px-4 py-3 text-[13.5px] text-slate-800 leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 px-1">
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Quick Reply Pills */}
          <div className="pl-11 flex flex-col items-start gap-2">
            <button
              type="button"
              onClick={() =>
                onSendMessage(
                  activeThread.id,
                  '네, 3교시 끝나고 7호관 앞에서 뵈어요!'
                )
              }
              className="px-4 py-2 rounded-full bg-white border border-[#4B44F5] text-[#4B44F5] text-[12.5px] font-bold hover:bg-[#EFEFFF] transition-colors"
            >
              네, 3교시 끝나고 7호관 앞에서 뵈어요!
            </button>
            <button
              type="button"
              onClick={() =>
                onSendMessage(activeThread.id, '안전결제로 먼저 예약할게요')
              }
              className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 text-[12.5px] font-semibold hover:bg-slate-50 transition-colors"
            >
              안전결제로 먼저 예약할게요
            </button>
          </div>
        </div>

        {/* Interactive Overlapping Free-Period Scheduler Card */}
        {showScheduler && (
          <div
            ref={schedulerRef}
            className="rounded-3xl bg-white border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#4B44F5]" />
                <h2 className="text-[14.5px] font-extrabold text-slate-900">
                  서로 겹치는 공강 시간 찾기
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E6F7EE] text-[#0E8A4D] text-[11px] font-bold">
                오늘(수) 공동 공강 발견!
              </span>
            </div>

            {/* Timetable Matrix */}
            <div className="rounded-2xl border border-slate-100 bg-[#FAFBFD] p-3 space-y-2.5">
              <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-semibold text-slate-500">
                <div className="text-left pl-1">교시</div>
                {mySchedule.map((slot) => {
                  const key = `${slot.period} ${slot.time}`;
                  const isSelected = selectedPeriod === key;
                  return (
                    <div
                      key={slot.period}
                      className={isSelected ? 'text-[#4B44F5] font-bold' : ''}
                    >
                      {slot.period} {slot.time}
                    </div>
                  );
                })}
              </div>

              {/* My Schedule Row */}
              <div className="grid grid-cols-5 gap-1.5 items-center">
                <div className="text-[11.5px] font-bold text-slate-800 pl-1">
                  내 시간표
                </div>
                {mySchedule.map((slot, idx) => {
                  const key = `${slot.period} ${slot.time}`;
                  const sellerSlot = activeThread.sellerSchedule[idx];
                  const isBothFree = slot.isFree && sellerSlot?.isFree;
                  const isSelected = selectedPeriod === key;

                  return (
                    <button
                      key={slot.period}
                      type="button"
                      onClick={() => setSelectedPeriod(key)}
                      className={`h-8 rounded-lg text-[11.5px] font-bold transition-all ${
                        isSelected && isBothFree
                          ? 'bg-[#4B44F5] text-white shadow-sm'
                          : isBothFree
                          ? 'bg-[#4B44F5]/85 text-white'
                          : slot.isFree
                          ? 'bg-white border border-slate-200 text-slate-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>

              {/* Seller Schedule Row */}
              <div className="grid grid-cols-5 gap-1.5 items-center">
                <div className="text-[11.5px] font-bold text-slate-800 pl-1">
                  상대방
                </div>
                {activeThread.sellerSchedule.map((slot, idx) => {
                  const mine = mySchedule[idx];
                  const key = `${slot.period} ${slot.time}`;
                  const isBothFree = slot.isFree && mine?.isFree;
                  const isSelected = selectedPeriod === key;

                  return (
                    <button
                      key={slot.period}
                      type="button"
                      onClick={() => setSelectedPeriod(key)}
                      className={`h-8 rounded-lg text-[11.5px] font-bold transition-all ${
                        isSelected && isBothFree
                          ? 'bg-[#4B44F5] text-white shadow-sm'
                          : isBothFree
                          ? 'bg-[#4B44F5]/85 text-white'
                          : slot.isFree
                          ? 'bg-white border border-slate-200 text-slate-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>

              {/* Selected Overlap Summary Strip */}
              <div className="rounded-xl bg-[#EAE8FF] px-3.5 py-2 flex items-center justify-between text-xs font-extrabold text-[#3B34DC]">
                <span className="tabular-nums">
                  {activeOverlap?.time === '13시'
                    ? '13:00 ~ 13:50'
                    : activeOverlap?.time === '11시'
                    ? '11:00 ~ 11:50'
                    : activeOverlap?.time === '12시'
                    ? '12:00 ~ 12:50'
                    : '14:00 ~ 14:50'}{' '}
                  ({activeOverlap?.period || '5교시'} 공동 공강)
                </span>
                <CheckCircle2 className="w-4 h-4 text-[#3B34DC]" />
              </div>
            </div>

            {/* Meetup Zone Selection */}
            <div className="flex flex-wrap gap-2">
              {MEETUP_ZONES.map((zone) => {
                const active = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-[12px] font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4B44F5] text-white shadow-sm shadow-[#4B44F5]/20'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>

            <p className="text-[11.5px] text-slate-500 leading-relaxed">
              갑작스런 수업 연장 시 채팅방에서 1클릭으로 10분 단위 시간 변경이 가능해요
            </p>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full h-12 rounded-2xl bg-[#4B44F5] hover:bg-[#3B34DC] text-white font-bold text-[13.5px] shadow-md shadow-[#4B44F5]/25 active:scale-[0.99] transition-all"
            >
              오늘 {activeOverlap?.time.replace('시', ':10') || '13:10'} ·{' '}
              {selectedZone.replace(' 1층 로비 안전존', ' 안전존')} 약속 확정 보내기
            </button>
          </div>
        )}
      </div>

      {/* Bottom Chat Input Bar */}
      <div className="sticky bottom-16 md:bottom-0 z-30 bg-white border-t border-slate-200 px-3 md:px-6 py-2.5 mt-4">
        <form
          onSubmit={handleSend}
          className="max-w-4xl mx-auto flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setShowScheduler((prev) => !prev)}
            aria-label="공강 스케줄러 열기"
            className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지를 입력하세요"
            className="flex-1 h-10 px-4 rounded-full bg-[#F3F4F8] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B44F5]/20"
          />

          <button
            type="submit"
            aria-label="메시지 보내기"
            className="w-10 h-10 rounded-full bg-[#4B44F5] hover:bg-[#3B34DC] text-white flex items-center justify-center shrink-0 shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
