import React from 'react';
import { MapPin } from 'lucide-react';

export interface CampusMapPin {
  id: string;
  label: string;
  zoneName: string;
  x: number;
  y: number;
  cctv: string;
}

export const CAMPUS_MAP_PINS: CampusMapPin[] = [
  {
    id: 'library',
    label: '도서관 앞 안전존',
    zoneName: '도서관 1층 카페',
    x: 49,
    y: 44,
    cctv: 'CCTV 4대 · 24시간 조명',
  },
  {
    id: 'building7',
    label: '7호관 1층 로비',
    zoneName: '7호관 1층 로비',
    x: 24,
    y: 62,
    cctv: 'CCTV 3대 · 경비실 인접',
  },
  {
    id: 'studenthall',
    label: '학생회관 앞',
    zoneName: '학생회관 앞',
    x: 73,
    y: 56,
    cctv: 'CCTV 3대 · 유동인구 최다',
  },
  {
    id: 'main',
    label: '종합관 앞',
    zoneName: '종합관 앞',
    x: 34,
    y: 30,
    cctv: 'CCTV 2대 · 중앙광장',
  },
  {
    id: 'gate',
    label: '인하대 후문 정류장',
    zoneName: '인하대 후문 정류장',
    x: 82,
    y: 78,
    cctv: 'CCTV 2대 · 버스정류장',
  },
];

interface CampusMapSvgProps {
  selectedZone: string;
  onSelectZone?: (zoneName: string) => void;
  heightClass?: string;
}

export const CampusMapSvg: React.FC<CampusMapSvgProps> = ({
  selectedZone,
  onSelectZone,
  heightClass = 'h-36',
}) => {
  const matchedPin =
    CAMPUS_MAP_PINS.find(
      (pin) =>
        selectedZone.includes(pin.zoneName.split(' ')[0]) ||
        pin.label.includes(selectedZone) ||
        selectedZone === pin.zoneName
    ) || CAMPUS_MAP_PINS[0];

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200/80 bg-[#EAF2EC] select-none`}
    >
      {/* Campus Blueprint Vector Map */}
      <svg
        viewBox="0 0 400 180"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-label="인하공전 캠퍼스 안전거래 구역 지도"
      >
        {/* Campus Lawn & Pathways */}
        <rect width="400" height="180" fill="#E8F1EB" />
        <path
          d="M 0 120 Q 140 98 280 118 T 400 105"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="12"
        />
        <path
          d="M 195 0 L 195 180"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="10"
        />
        <path
          d="M 75 40 L 330 40"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
        />

        {/* Trees & Green Zones */}
        <circle cx="52" cy="36" r="14" fill="#CBE3D1" />
        <circle cx="348" cy="34" r="16" fill="#CBE3D1" />
        <circle cx="155" cy="145" r="18" fill="#CBE3D1" />
        <circle cx="248" cy="144" r="15" fill="#CBE3D1" />

        {/* Campus Buildings */}
        {/* 종합관 */}
        <g>
          <rect x="92" y="20" width="70" height="32" rx="5" fill="#CFD8E8" stroke="#B6C4DB" />
          <text x="127" y="40" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
            종합관
          </text>
        </g>

        {/* 도서관 */}
        <g>
          <rect x="168" y="44" width="62" height="36" rx="6" fill="#BFCBE2" stroke="#9FB1D1" />
          <text x="199" y="66" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
            도서관
          </text>
        </g>

        {/* 7호관 */}
        <g>
          <rect x="52" y="88" width="76" height="36" rx="5" fill="#CFD8E8" stroke="#B6C4DB" />
          <text x="90" y="110" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
            7호관
          </text>
        </g>

        {/* 학생회관 */}
        <g>
          <rect x="262" y="76" width="74" height="36" rx="5" fill="#CFD8E8" stroke="#B6C4DB" />
          <text x="299" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
            학생회관
          </text>
        </g>

        {/* 정문·후문 */}
        <g>
          <rect x="304" y="132" width="64" height="24" rx="5" fill="#DDE5F0" stroke="#C5D1E3" />
          <text x="336" y="147" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#475569">
            후문 정류장
          </text>
        </g>
      </svg>

      {/* Interactive Pin Markers */}
      {CAMPUS_MAP_PINS.map((pin) => {
        const isActive = pin.id === matchedPin.id;
        return (
          <button
            key={pin.id}
            type="button"
            onClick={() => onSelectZone?.(pin.zoneName)}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 focus:outline-none ${
              isActive ? 'z-20 scale-100' : 'z-10 hover:scale-105'
            }`}
            aria-label={pin.label}
          >
            {isActive ? (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#4B44F5] text-white text-xs font-bold shadow-md shadow-[#4B44F5]/30 whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {pin.label}
              </span>
            ) : (
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/95 border border-slate-300 text-slate-600 shadow-sm hover:border-[#4B44F5] hover:text-[#4B44F5]">
                <MapPin className="w-3.5 h-3.5" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
