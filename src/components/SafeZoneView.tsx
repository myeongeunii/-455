import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, ShieldCheck, Video } from 'lucide-react';
import type { Listing } from '../types/app';
import { formatKrw } from '../lib/supabase';
import { CAMPUS_MAP_PINS, CampusMapSvg } from './CampusMapSvg';
import { ProductVisual } from './ProductVisual';

interface SafeZoneViewProps {
  listings: Listing[];
  onSelectZoneForFeed: (zoneFilterId: string) => void;
  onOpenDetail: (listing: Listing) => void;
}

const ZONE_TO_FILTER: Record<string, string> = {
  '7호관 1층 로비': 'building7',
  '종합관 앞': 'building7',
  '도서관 1층 카페': 'library',
  '학생회관 앞': 'studenthall',
  '인하대 후문 정류장': 'gate',
};

export const SafeZoneView: React.FC<SafeZoneViewProps> = ({
  listings,
  onSelectZoneForFeed,
  onOpenDetail,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('도서관 1층 카페');

  const zoneListings = useMemo(() => {
    const keyword = selectedZone.split(' ')[0];
    return listings.filter((item) =>
      (item.campus_zone || '').includes(keyword)
    );
  }, [listings, selectedZone]);

  return (
    <div className="pb-24 md:pb-10">
      <header className="sticky top-0 z-30 bg-[#F7F8FC]/95 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h1 className="text-[17px] font-extrabold text-slate-900">
              캠퍼스 안전거래 구역
            </h1>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            CCTV 24시간 운영
          </span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Map & Pin Selector */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl bg-white border border-slate-200/75 p-4 md:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  인하공전 교내 안전존 지도
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  핀을 탭하면 해당 구역의 직거래 가능 물품을 바로 확인할 수 있어요
                </p>
              </div>
              <Video className="w-5 h-5 text-emerald-600 shrink-0" />
            </div>

            <CampusMapSvg
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              heightClass="h-56 md:h-72"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CAMPUS_MAP_PINS.map((pin) => {
                const active = selectedZone === pin.zoneName;
                const count = listings.filter((l) =>
                  (l.campus_zone || '').includes(pin.zoneName.split(' ')[0])
                ).length;

                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelectedZone(pin.zoneName)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? 'border-[#4B44F5] bg-[#EFEFFF]/60'
                        : 'border-slate-200/80 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                          active ? 'text-[#4B44F5]' : 'text-slate-900'
                        }`}
                      >
                        <MapPin className="w-4 h-4 shrink-0" />
                        {pin.zoneName}
                      </span>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        {count}건
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{pin.cctv}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Listings in Selected Zone */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-3xl bg-white border border-slate-200/75 p-4 md:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-[15px] font-extrabold text-slate-900">
                  {selectedZone} 거래 가능 물품
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  총 {zoneListings.length}건의 안전거래 대기 중
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSelectZoneForFeed(ZONE_TO_FILTER[selectedZone] || 'all')
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4B44F5] hover:underline"
              >
                피드에서 보기
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {zoneListings.length === 0 ? (
              <div className="py-8 text-center rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-sm font-semibold text-slate-700">
                  현재 이 구역에 등록된 물품이 없습니다
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  다른 캠퍼스 안전존 핀을 선택해 보세요
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {zoneListings.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="w-full text-left p-2.5 rounded-2xl border border-slate-200/70 hover:border-[#4B44F5]/40 flex items-center gap-3 transition-colors"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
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
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.seller_name} · {item.category}
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
                      {formatKrw(item.price_krw)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
