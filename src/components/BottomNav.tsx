import React from 'react';
import {
  GraduationCap,
  Home,
  MessageSquare,
  Plus,
  Shield,
  User,
} from 'lucide-react';
import type { TabId } from '../types/app';

interface BottomNavProps {
  activeTab: TabId;
  unreadChatCount: number;
  onSelectTab: (tab: TabId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  unreadChatCount,
  onSelectTab,
}) => {
  return (
    <>
      {/* Mobile Bottom 5-Tab Bar */}
      <nav
        aria-label="하단 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/85"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 items-center h-16 px-2">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'home' ? 'text-[#4B44F5]' : 'text-slate-500'
            }`}
          >
            <Home
              className="w-5 h-5"
              strokeWidth={activeTab === 'home' ? 2.4 : 1.9}
            />
            <span className="text-[10.5px] font-bold tracking-tight">홈</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('safezone')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'safezone' ? 'text-[#4B44F5]' : 'text-slate-500'
            }`}
          >
            <Shield
              className="w-5 h-5"
              strokeWidth={activeTab === 'safezone' ? 2.4 : 1.9}
            />
            <span className="text-[10.5px] font-bold tracking-tight">안전존</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => onSelectTab('post')}
              aria-label="중고 물품 등록"
              className="w-13 h-13 -mt-4 rounded-full bg-[#FF5A36] hover:bg-[#E84B28] active:scale-95 text-white shadow-lg shadow-[#FF5A36]/30 flex items-center justify-center transition-transform"
            >
              <Plus className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('chat')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'chat' ? 'text-[#4B44F5]' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              <MessageSquare
                className="w-5 h-5"
                strokeWidth={activeTab === 'chat' ? 2.4 : 1.9}
              />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A36] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </div>
            <span className="text-[10.5px] font-bold tracking-tight">채팅</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'profile' ? 'text-[#4B44F5]' : 'text-slate-500'
            }`}
          >
            <User
              className="w-5 h-5"
              strokeWidth={activeTab === 'profile' ? 2.4 : 1.9}
            />
            <span className="text-[10.5px] font-bold tracking-tight">마이</span>
          </button>
        </div>
      </nav>

      {/* Desktop Left Rail Navigation */}
      <aside
        aria-label="데스크톱 사이드 내비게이션"
        className="hidden md:flex fixed top-0 left-0 bottom-0 w-56 bg-white border-r border-slate-200/80 z-40 flex-col justify-between p-4"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 px-2 pt-1 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-[#4B44F5] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[15px] font-extrabold text-slate-900 leading-tight">
                인하공전 마켓
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                재학생 100% 인증
              </div>
            </div>
          </button>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className={`w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-bold transition-colors ${
                activeTab === 'home'
                  ? 'bg-[#EFEFFF] text-[#4B44F5]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Home className="w-4 h-4" />
              홈 피드
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('safezone')}
              className={`w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-bold transition-colors ${
                activeTab === 'safezone'
                  ? 'bg-[#EFEFFF] text-[#4B44F5]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Shield className="w-4 h-4" />
              안전존 지도
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('chat')}
              className={`w-full h-11 px-3 rounded-xl flex items-center justify-between text-sm font-bold transition-colors ${
                activeTab === 'chat'
                  ? 'bg-[#EFEFFF] text-[#4B44F5]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                공강 채팅
              </span>
              {unreadChatCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FF5A36] text-white text-[11px] font-extrabold tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className={`w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm font-bold transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#EFEFFF] text-[#4B44F5]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <User className="w-4 h-4" />
              마이 인하공전
            </button>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('post')}
          className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#E84B28] text-white font-bold text-sm shadow-md shadow-[#FF5A36]/20 flex items-center justify-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          물품 등록하기
        </button>
      </aside>
    </>
  );
};
