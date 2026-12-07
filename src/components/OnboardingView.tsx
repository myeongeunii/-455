import React, { useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  Mail,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { StudentProfile } from '../types/app';

interface OnboardingViewProps {
  initialProfile: StudentProfile;
  onComplete: (profile: StudentProfile) => void;
}

const DEPARTMENTS = [
  '컴퓨터정보공학과',
  '디지털마케팅공학과',
  '항공기계공학과',
  '메카트로닉스공학과',
  '건축학과',
  '산업경영공학과',
];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialProfile,
  onComplete,
}) => {
  const [authMethod, setAuthMethod] = useState<'webmail' | 'mobile_id'>(
    initialProfile.verifiedMethod
  );
  const [studentId, setStudentId] = useState(initialProfile.studentId || '202445012');
  const [studentName, setStudentName] = useState(initialProfile.name || '장명은');
  const [department, setDepartment] = useState(
    initialProfile.department || '컴퓨터정보공학과'
  );
  const [authCode, setAuthCode] = useState('482910');
  const [sentNotice, setSentNotice] = useState<string | null>(null);
  const [mobileIdVerified, setMobileIdVerified] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestCode = () => {
    setErrorMsg(null);
    const cleaned = studentId.trim();
    if (!cleaned) {
      setErrorMsg('학번 또는 웹메일 아이디를 입력해 주세요.');
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setAuthCode(generated);
    setSentNotice(`${cleaned}@itc.ac.kr로 인증번호 [${generated}]가 발송되었습니다.`);
  };

  const handleVerifyMobileId = () => {
    setErrorMsg(null);
    setMobileIdVerified(true);
    setSentNotice('인하공전 모바일 학생증 QR 인증이 확인되었습니다.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!studentId.trim()) {
      setErrorMsg('학번을 입력해 주세요.');
      return;
    }

    if (authMethod === 'webmail' && authCode.trim().length !== 6) {
      setErrorMsg('6자리 인증코드를 정확히 입력해 주세요.');
      return;
    }

    if (authMethod === 'mobile_id' && !mobileIdVerified) {
      setMobileIdVerified(true);
    }

    const entryYearMatch = studentId.trim().match(/^20(\d{2})/);
    const entryYear = entryYearMatch ? `${entryYearMatch[1]}학번` : initialProfile.entryYear;

    onComplete({
      ...initialProfile,
      name: studentName.trim() || initialProfile.name,
      studentId: studentId.trim(),
      department,
      entryYear,
      verifiedMethod: authMethod,
      verified: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col justify-between px-5 py-8 md:py-12">
      <div className="w-full max-w-5xl mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Brand & Trust Column */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="w-12 h-12 rounded-2xl bg-[#4B44F5] flex items-center justify-center shadow-lg shadow-[#4B44F5]/25 mb-5">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>

          <h1 className="text-[26px] md:text-[34px] font-extrabold tracking-tight text-slate-900 leading-snug text-balance">
            인하공전 재학생 100% 인증 마켓
          </h1>
          <p className="mt-2.5 text-[15px] text-slate-500 leading-relaxed">
            외부인·사기 걱정 없이 강의실 앞에서 5분 안전 직거래
          </p>

          <div className="mt-6 rounded-2xl bg-[#EFEFFF] border border-[#4B44F5]/10 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#4B44F5] shrink-0 mt-0.5" />
            <p className="text-[13.5px] text-slate-700 leading-relaxed">
              현재 <strong className="font-bold text-[#4B44F5]">4,820명</strong>의 인하공전 학우 인증
              완료 · {department} <strong className="font-bold text-[#4B44F5]">612명</strong> 참여 중
            </p>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-3 mt-6">
            <div className="rounded-2xl bg-white p-4 border border-slate-200/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-1">
                <ShieldCheck className="w-4 h-4" />
                교내 CCTV 안전존
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                7호관·도서관·학생회관 앞 안심 대면 거래
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-slate-200/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4B44F5] mb-1">
                <Sparkles className="w-4 h-4" />
                공강 시간표 매칭
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                겹치는 공강 교시를 찾아 1클릭 직거래 약속
              </p>
            </div>
          </div>
        </div>

        {/* Right Verification Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 w-full max-w-lg mx-auto lg:max-w-none flex flex-col gap-5"
        >
          <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/70 shadow-[0_4px_24px_rgba(15,23,42,0.04)]">
            {/* Segmented Verification Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1.5 rounded-full bg-[#F2F4F8] mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('webmail');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-full text-xs md:text-[13px] font-bold transition-all whitespace-nowrap ${
                  authMethod === 'webmail'
                    ? 'bg-[#4B44F5] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                웹메일 인증 (@itc.ac.kr)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('mobile_id');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-3 py-2 rounded-full text-xs md:text-[13px] font-bold transition-all whitespace-nowrap ${
                  authMethod === 'mobile_id'
                    ? 'bg-[#4B44F5] text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                모바일 학생증 10초 인증
              </button>
            </div>

            {authMethod === 'webmail' ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="student-id-input"
                    className="block text-[13px] font-bold text-slate-800 mb-2"
                  >
                    학번 / 웹메일 아이디
                  </label>
                  <div className="flex items-center gap-2.5 px-4 h-12 rounded-2xl border border-slate-200 bg-white focus-within:border-[#4B44F5] focus-within:ring-2 focus-within:ring-[#4B44F5]/15 transition-all">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="student-id-input"
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="202445012"
                      className="w-full text-[15px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none tabular-nums"
                    />
                    <span className="text-[13px] font-medium text-slate-500 shrink-0">
                      @itc.ac.kr
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestCode}
                  className="w-full h-12 rounded-2xl border-[1.5px] border-[#4B44F5] text-[#4B44F5] font-bold text-[14px] hover:bg-[#4B44F5]/5 active:scale-[0.99] transition-all"
                >
                  인증번호 받기
                </button>

                <div>
                  <label
                    htmlFor="auth-code-input"
                    className="block text-[13px] font-bold text-slate-800 mb-2"
                  >
                    6자리 인증코드
                  </label>
                  <input
                    id="auth-code-input"
                    type="text"
                    maxLength={6}
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="482910"
                    className="w-full h-12 px-4 rounded-2xl border border-slate-200 bg-white font-mono text-[18px] font-bold tracking-[0.35em] text-slate-900 focus:outline-none focus:border-[#4B44F5] focus:ring-2 focus:ring-[#4B44F5]/15 transition-all"
                  />
                </div>

                <p className="text-[12px] text-slate-500 leading-relaxed">
                  웹메일 접속이 어렵나요? 상단 &lsquo;모바일 학생증 10초 인증&rsquo;을 이용해 보세요
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="mobile-name"
                      className="block text-[13px] font-bold text-slate-800 mb-1.5"
                    >
                      이름
                    </label>
                    <input
                      id="mobile-name"
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="장명은"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#4B44F5]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mobile-id"
                      className="block text-[13px] font-bold text-slate-800 mb-1.5"
                    >
                      학번
                    </label>
                    <input
                      id="mobile-id"
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="202645012"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-medium tabular-nums focus:outline-none focus:border-[#4B44F5]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="dept-select"
                    className="block text-[13px] font-bold text-slate-800 mb-1.5"
                  >
                    소속 학과
                  </label>
                  <select
                    id="dept-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:border-[#4B44F5]"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleVerifyMobileId}
                  className={`w-full p-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-3 transition-all ${
                    mobileIdVerified
                      ? 'border-emerald-500 bg-emerald-50/70 text-emerald-700'
                      : 'border-slate-300 bg-slate-50 hover:border-[#4B44F5] hover:bg-[#EFEFFF]/50 text-slate-700'
                  }`}
                >
                  <QrCode className="w-6 h-6 shrink-0" />
                  <div className="text-left">
                    <div className="text-sm font-bold">
                      {mobileIdVerified
                        ? '모바일 학생증 인증 완료'
                        : '인하공전 모바일 학생증 QR 원터치 인증'}
                    </div>
                    <div className="text-xs opacity-80">
                      학번 및 재학 여부를 즉시 확인합니다
                    </div>
                  </div>
                </button>
              </div>
            )}

            {sentNotice && (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {sentNotice}
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full h-14 rounded-2xl bg-[#4B44F5] hover:bg-[#3B34DC] text-white font-bold text-[15px] shadow-lg shadow-[#4B44F5]/25 active:scale-[0.99] transition-all"
          >
            재학생 인증 완료하고 시작하기
          </button>
        </form>
      </div>
    </div>
  );
};
