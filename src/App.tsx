/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type ChatThread,
  type Listing,
  type ListingCategory,
  type ScreenMode,
  type StudentProfile,
  type TabId,
  type TimetableSlot,
} from './types/app';
import {
  fetchListings,
  subscribeToListings,
  type SupabaseFetchResult,
} from './lib/supabase';
import { OnboardingView } from './components/OnboardingView';
import { HomeFeedView } from './components/HomeFeedView';
import { SafeZoneView } from './components/SafeZoneView';
import { ProductDetailView } from './components/ProductDetailView';
import { PostListingView } from './components/PostListingView';
import { ChatView } from './components/ChatView';
import { ProfileView } from './components/ProfileView';
import { BottomNav } from './components/BottomNav';

const DEFAULT_PROFILE: StudentProfile = {
  name: '장명은',
  studentId: '202645012',
  department: '디지털마케팅공학과',
  entryYear: '26학번',
  verifiedMethod: 'webmail',
  verified: false,
  mannerGpa: 4.38,
  salesCount: 12,
  purchasesCount: 7,
  noShowCount: 0,
};

const DEFAULT_SCHEDULE: TimetableSlot[] = [
  { period: '3교시', time: '11시', label: '수업', isFree: false },
  { period: '4교시', time: '12시', label: '공강', isFree: true },
  { period: '5교시', time: '13시', label: '공강', isFree: true },
  { period: '6교시', time: '14시', label: '수업', isFree: false },
];

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread-default-1',
    listingId: null,
    listingTitle: 'C언어 기초 + 공학용 계산기 fx-570EX 일괄',
    listingPriceKrw: 22000,
    listingCategory: '전공서적',
    listingImageUrl: null,
    sellerName: '김도영',
    sellerDepartment: '컴퓨터정보공학과 24학번',
    sellerMannerGpa: 4.38,
    statusLabel: '안전예약 대기',
    unreadCount: 2,
    sellerSchedule: [
      { period: '3교시', time: '11시', label: '공강', isFree: true },
      { period: '4교시', time: '12시', label: '수업', isFree: false },
      { period: '5교시', time: '13시', label: '공강', isFree: true },
      { period: '6교시', time: '14시', label: '공강', isFree: true },
    ],
    messages: [
      {
        id: 'm-1',
        sender: 'seller',
        text: '안녕하세요! 오늘 오후 공강 시간에 학교에서 직거래 가능할까요?',
        timestamp: '오전 11:24',
      },
    ],
  },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    readStorage<StudentProfile>('inha_profile_v1', DEFAULT_PROFILE)
  );
  const [screenMode, setScreenMode] = useState<ScreenMode>(() =>
    readStorage<StudentProfile>('inha_profile_v1', DEFAULT_PROFILE).verified
      ? 'main'
      : 'onboarding'
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Supabase Listings State
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState<boolean>(true);
  const [listingsError, setListingsError] =
    useState<SupabaseFetchResult['error']>(null);

  // Filters
  const [selectedCategory, setSelectedCategory] =
    useState<ListingCategory>('전체');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('all');

  // Likes, Timetable & Chat Threads
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    readStorage<string[]>('inha_likes_v1', [])
  );
  const [mySchedule, setMySchedule] = useState<TimetableSlot[]>(() =>
    readStorage<TimetableSlot[]>('inha_schedule_v1', DEFAULT_SCHEDULE)
  );
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_THREADS[0].id
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const loadListings = useCallback(async () => {
    setLoadingListings(true);
    const res = await fetchListings();
    setListings(res.data);
    setListingsError(res.error);
    setLoadingListings(false);
  }, []);

  useEffect(() => {
    loadListings();

    const channel = subscribeToListings(
      (insertedListing) => {
        setListings((prev) => {
          const exists = prev.some((item) => item.id === insertedListing.id);
          if (exists) return prev;
          return [insertedListing, ...prev];
        });
      },
      () => {
        loadListings();
      }
    );

    return () => {
      channel.unsubscribe();
    };
  }, [loadListings]);

  useEffect(() => {
    try {
      localStorage.setItem('inha_profile_v1', JSON.stringify(profile));
    } catch {
      // Ignore storage write errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem('inha_likes_v1', JSON.stringify(likedIds));
    } catch {
      // Ignore storage write errors
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('inha_schedule_v1', JSON.stringify(mySchedule));
    } catch {
      // Ignore storage write errors
    }
  }, [mySchedule]);

  const unreadChatCount = useMemo(
    () => threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [threads]
  );

  const handleCompleteOnboarding = (verifiedProfile: StudentProfile) => {
    setProfile(verifiedProfile);
    setScreenMode('main');
    setActiveTab('home');
    showToast(`${verifiedProfile.department} 재학생 인증이 완료되었습니다.`);
  };

  const handleOpenDetail = (listing: Listing) => {
    setSelectedListing(listing);
    setScreenMode('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostSuccess = (created: Listing) => {
    setListings((prev) => {
      const exists = prev.some((item) => item.id === created.id);
      if (exists) return prev;
      return [created, ...prev];
    });
    setListingsError(null);
    setSelectedCategory('전체');
    setSelectedZoneFilter('all');
    setActiveTab('home');
    setScreenMode('main');
    showToast('인하공전 마켓에 물품이 실시간으로 등록되었습니다.');
    loadListings();
  };

  const handleToggleLike = (listingId: string) => {
    setLikedIds((prev) =>
      prev.includes(listingId)
        ? prev.filter((id) => id !== listingId)
        : [...prev, listingId]
    );
  };

  const openOrCreateThreadForListing = (
    listing: Listing,
    zone: string,
    reserved: boolean
  ) => {
    const existing = threads.find((t) => t.listingId === listing.id);
    if (existing) {
      if (reserved) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  statusLabel: '에스크로 예약완료',
                  unreadCount: 0,
                  messages: [
                    ...t.messages,
                    {
                      id: `m-${Date.now()}`,
                      sender: 'me',
                      text: `${zone} 안전거래 구역에서 에스크로 예약 결제를 완료했습니다!`,
                      timestamp: '방금 전',
                    },
                  ],
                }
              : t
          )
        );
      }
      setActiveThreadId(existing.id);
      setScreenMode('main');
      setActiveTab('chat');
      return;
    }

    const newThreadId = `thread-${listing.id}`;
    const newThread: ChatThread = {
      id: newThreadId,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPriceKrw: listing.price_krw,
      listingCategory: listing.category,
      listingImageUrl: listing.image_url,
      sellerName: listing.seller_name,
      sellerDepartment: '인하공전 재학생',
      sellerMannerGpa: 4.38,
      statusLabel: reserved ? '에스크로 예약완료' : '안전예약 대기',
      unreadCount: 0,
      sellerSchedule: [
        { period: '3교시', time: '11시', label: '공강', isFree: true },
        { period: '4교시', time: '12시', label: '수업', isFree: false },
        { period: '5교시', time: '13시', label: '공강', isFree: true },
        { period: '6교시', time: '14시', label: '공강', isFree: true },
      ],
      messages: [
        {
          id: `m-${Date.now()}-init`,
          sender: 'seller',
          text: `안녕하세요! '${listing.title}' 관심 감사해요. ${zone}에서 공강 직거래 가능할까요?`,
          timestamp: '방금 전',
        },
        ...(reserved
          ? [
              {
                id: `m-${Date.now()}-res`,
                sender: 'me' as const,
                text: `${zone} 안전거래 구역으로 에스크로 안전예약을 완료했어요!`,
                timestamp: '방금 전',
              },
            ]
          : []),
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThreadId);
    setScreenMode('main');
    setActiveTab('chat');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: '방금 전',
                },
              ],
            }
          : t
      )
    );
  };

  const handleConfirmAppointment = (
    threadId: string,
    timeLabel: string,
    zoneLabel: string
  ) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              statusLabel: '직거래 약속 확정',
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `m-appt-${Date.now()}`,
                  sender: 'me',
                  text: `${timeLabel} · ${zoneLabel} 직거래 약속을 확정했습니다.`,
                  timestamp: '방금 전',
                  appointment: {
                    timeLabel,
                    zoneLabel,
                  },
                },
              ],
            }
          : t
      )
    );
    showToast(`${timeLabel} · ${zoneLabel} 약속이 채팅방에 전송되었습니다.`);
  };

  const handleToggleScheduleSlot = (period: string) => {
    setMySchedule((prev) =>
      prev.map((slot) =>
        slot.period === period
          ? {
              ...slot,
              isFree: !slot.isFree,
              label: !slot.isFree ? '공강' : '수업',
            }
          : slot
      )
    );
  };

  const handleSelectTab = (tab: TabId) => {
    if (tab === 'chat') {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThreadId ? { ...t, unreadCount: 0 } : t))
      );
    }
    setActiveTab(tab);
    setScreenMode('main');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (screenMode === 'onboarding') {
    return (
      <OnboardingView
        initialProfile={profile}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  if (screenMode === 'detail' && selectedListing) {
    return (
      <ProductDetailView
        listing={selectedListing}
        isLiked={likedIds.includes(selectedListing.id)}
        onToggleLike={handleToggleLike}
        onBack={() => setScreenMode('main')}
        onStartChat={(item, zone) =>
          openOrCreateThreadForListing(item, zone, false)
        }
        onReserveEscrow={(item, zone) =>
          openOrCreateThreadForListing(item, zone, true)
        }
      />
    );
  }

  const isPostScreen = activeTab === 'post';

  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      {!isPostScreen && (
        <BottomNav
          activeTab={activeTab}
          unreadChatCount={unreadChatCount}
          onSelectTab={handleSelectTab}
        />
      )}

      <main className={!isPostScreen ? 'md:pl-56' : ''}>
        {activeTab === 'home' && (
          <HomeFeedView
            listings={listings}
            loading={loadingListings}
            error={listingsError}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedZoneFilter={selectedZoneFilter}
            onSelectZoneFilter={setSelectedZoneFilter}
            onOpenDetail={handleOpenDetail}
            onOpenPost={() => handleSelectTab('post')}
            onOpenSafeZone={() => handleSelectTab('safezone')}
            onRefresh={loadListings}
          />
        )}

        {activeTab === 'safezone' && (
          <SafeZoneView
            listings={listings}
            onSelectZoneForFeed={(zoneId) => {
              setSelectedZoneFilter(zoneId);
              setActiveTab('home');
            }}
            onOpenDetail={handleOpenDetail}
          />
        )}

        {activeTab === 'post' && (
          <PostListingView
            profile={profile}
            onCancel={() => setActiveTab('home')}
            onSuccess={handlePostSuccess}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            threads={threads}
            activeThreadId={activeThreadId}
            mySchedule={mySchedule}
            onSelectThread={(id) => {
              setActiveThreadId(id);
              setThreads((prev) =>
                prev.map((t) => (t.id === id ? { ...t, unreadCount: 0 } : t))
              );
            }}
            onSendMessage={handleSendMessage}
            onConfirmAppointment={handleConfirmAppointment}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            listings={listings}
            likedIds={likedIds}
            mySchedule={mySchedule}
            onToggleScheduleSlot={handleToggleScheduleSlot}
            onOpenDetail={handleOpenDetail}
            onReverify={() => setScreenMode('onboarding')}
            onUpdateProfile={setProfile}
          />
        )}
      </main>

      {/* Non-blocking Toast Banner */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
