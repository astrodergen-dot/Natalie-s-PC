import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, FileText, Info, Search, X } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import {
  KIERAN_DEATH_RECORD,
  POLICE_PORTAL_INFO,
  SERAPHIMS_FIRE_AUDIO_URL,
  arrestRecords,
} from '../../config/policeRecordsData';
import type { ArrestRecord, PoliceDivisionId } from '../../config/policeRecordsData';
import type { HiddenQuestionState } from '../../types/os';
import { HiddenQuestionView } from './HiddenQuestionView';

function DepartmentSeal({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Outer ring */}
      <circle cx="32" cy="32" r="29" fill="#132946" stroke="#b8c4d4" strokeWidth="1.8" />
      <circle cx="32" cy="32" r="25" stroke="#8ea2bc" strokeWidth="0.9" strokeDasharray="2 2" />
      {/* Shield */}
      <path
        d="M21 18H43V32C43 40.5 37.9 45.6 32 48.5C26.1 45.6 21 40.5 21 32V18Z"
        fill="#1c3b63"
        stroke="#dbe3ee"
        strokeWidth="1.6"
      />
      {/* 5-point municipal star */}
      <path
        d="M32 23.5L34.3 29.4L40.6 29.7L35.7 33.6L37.4 39.7L32 36.2L26.6 39.7L28.3 33.6L23.4 29.7L29.7 29.4L32 23.5Z"
        fill="#dce4ef"
      />
    </svg>
  );
}

function SuspectPhoto({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-slate-200 flex items-center justify-center text-[11px] font-medium uppercase tracking-wider text-slate-500`}
      >
        No Photo
      </div>
    );
  }

  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover object-top bg-slate-200`}
    />
  );
}

const DIVISION_TABS: Array<{ id: PoliceDivisionId; label: string }> = [
  { id: 'missing-persons', label: 'Missing Persons' },
  { id: 'arrest-records', label: 'Arrest Records' },
  { id: 'death-records', label: 'Death Records' },
];

interface PoliceRecordsAppProps {
  isTabActive?: boolean;
  systemVolume?: number;
  hiddenQuestionState: HiddenQuestionState;
  onUpdateHiddenQuestionState: (next: HiddenQuestionState) => void;
  onUnlockAllJebUsbVideos: () => void;
}

export function PoliceRecordsApp({
  isTabActive = true,
  systemVolume = 68,
  hiddenQuestionState,
  onUpdateHiddenQuestionState,
  onUnlockAllJebUsbVideos,
}: PoliceRecordsAppProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gestureCleanupRef = useRef<(() => void) | null>(null);
  const [activeDivision, setActiveDivision] = useState<PoliceDivisionId>('arrest-records');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isKieranRecordOpen, setIsKieranRecordOpen] = useState(false);
  const [isHiddenQuestionOpen, setIsHiddenQuestionOpen] = useState(false);
  const [kieranTriggerKey, setKieranTriggerKey] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [classificationFilter, setClassificationFilter] = useState('all');

  const scrollToTop = useCallback(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
  }, []);

  const clearAutoplayFallback = useCallback(() => {
    if (gestureCleanupRef.current) {
      gestureCleanupRef.current();
      gestureCleanupRef.current = null;
    }
  }, []);

  const stopKieranAudio = useCallback(() => {
    clearAutoplayFallback();
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore media pause/reset errors
    }
  }, [clearAutoplayFallback]);

  const getModerateVolume = useCallback(
    () => Math.max(0, Math.min(1, (systemVolume / 100) * 0.48)),
    [systemVolume],
  );

  // Sync audio volume whenever system volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = getModerateVolume();
    }
  }, [getModerateVolume]);

  // Create and clean up single HTML5 audio instance
  useEffect(() => {
    const audio = new Audio();
    audio.src = SERAPHIMS_FIRE_AUDIO_URL;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = getModerateVolume();
    audioRef.current = audio;

    return () => {
      clearAutoplayFallback();
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore media teardown errors
      }
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startKieranAudio = useCallback(() => {
    clearAutoplayFallback();
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = getModerateVolume();
    audio.loop = true;
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }

    const attempt = audio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        const resumeOnGesture = () => {
          clearAutoplayFallback();
          if (audioRef.current) {
            audioRef.current.volume = getModerateVolume();
            audioRef.current.play().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', resumeOnGesture, { once: true });
        window.addEventListener('keydown', resumeOnGesture, { once: true });
        gestureCleanupRef.current = () => {
          window.removeEventListener('pointerdown', resumeOnGesture);
          window.removeEventListener('keydown', resumeOnGesture);
        };
      });
    }
  }, [clearAutoplayFallback, getModerateVolume]);

  const closeKieranRecord = useCallback(() => {
    stopKieranAudio();
    setIsKieranRecordOpen(false);
    setIsHiddenQuestionOpen(false);
    setSearchQuery('');
  }, [stopKieranAudio]);

  const openHiddenQuestion = useCallback(() => {
    if (hiddenQuestionState.answered) return;
    stopKieranAudio();
    setIsHiddenQuestionOpen(true);
  }, [hiddenQuestionState.answered, stopKieranAudio]);

  const leaveHiddenQuestionToPortal = useCallback(() => {
    stopKieranAudio();
    setIsHiddenQuestionOpen(false);
    setIsKieranRecordOpen(false);
    setSelectedRecordId(null);
    setSearchQuery('');
    scrollToTop();
  }, [stopKieranAudio, scrollToTop]);

  // Manage audio playback & reset cleanly when leaving the hidden record or switching browser tabs
  useEffect(() => {
    if (!isTabActive) {
      stopKieranAudio();
      if (isHiddenQuestionOpen) {
        setIsHiddenQuestionOpen(false);
      }
      if (isKieranRecordOpen) {
        setIsKieranRecordOpen(false);
        setSearchQuery('');
      }
    }
  }, [isTabActive, isKieranRecordOpen, isHiddenQuestionOpen, stopKieranAudio]);

  useEffect(() => {
    if (isKieranRecordOpen && !isHiddenQuestionOpen && isTabActive) {
      startKieranAudio();
    } else {
      stopKieranAudio();
    }
  }, [
    isKieranRecordOpen,
    isHiddenQuestionOpen,
    isTabActive,
    kieranTriggerKey,
    startKieranAudio,
    stopKieranAudio,
  ]);

  const handleSearchChange = (value: string) => {
    if (value.trim().toLowerCase() === 'kieran') {
      setSelectedRecordId(null);
      setSearchQuery('');
      setIsKieranRecordOpen(true);
      setKieranTriggerKey((k) => k + 1);
      scrollToTop();
      return;
    }
    setSearchQuery(value);
  };

  const uniqueDates = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of arrestRecords) {
      map.set(r.dateOfArrest, r.dateOfArrestDisplay);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, []);

  const uniqueStatuses = useMemo(
    () => Array.from(new Set(arrestRecords.map((r) => r.status))).sort(),
    [],
  );

  const uniqueClassifications = useMemo(
    () => Array.from(new Set(arrestRecords.map((r) => r.classification))).sort(),
    [],
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return arrestRecords.filter((rec) => {
      if (dateFilter !== 'all' && rec.dateOfArrest !== dateFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (classificationFilter !== 'all' && rec.classification !== classificationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.fullName.toLowerCase().includes(q) ||
        rec.id.toLowerCase().includes(q) ||
        rec.incident.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, dateFilter, statusFilter, classificationFilter]);

  const selectedRecord: ArrestRecord | null = useMemo(
    () => arrestRecords.find((r) => r.id === selectedRecordId) ?? null,
    [selectedRecordId],
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    dateFilter !== 'all' ||
    statusFilter !== 'all' ||
    classificationFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setDateFilter('all');
    setStatusFilter('all');
    setClassificationFilter('all');
  };

  const switchDivision = (division: PoliceDivisionId) => {
    if (isKieranRecordOpen) {
      closeKieranRecord();
    }
    setActiveDivision(division);
    setSelectedRecordId(null);
    scrollToTop();
  };

  const openRecord = (recordId: string) => {
    if (isKieranRecordOpen) {
      closeKieranRecord();
    }
    setSelectedRecordId(recordId);
    scrollToTop();
  };

  if (isHiddenQuestionOpen) {
    return (
      <HiddenQuestionView
        isTabActive={isTabActive}
        systemVolume={systemVolume}
        state={hiddenQuestionState}
        onUpdateState={onUpdateHiddenQuestionState}
        onUnlockAllUsbVideos={onUnlockAllJebUsbVideos}
        onGoBack={leaveHiddenQuestionToPortal}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div
        key={isKieranRecordOpen ? `kieran-${kieranTriggerKey}` : 'normal'}
        ref={scrollerRef}
        className={`h-full w-full overflow-y-auto os-scroll select-text flex flex-col transition-colors duration-300 ${
          isKieranRecordOpen
            ? 'bg-[#2a1517] text-[#171214] animate-kieran-entry-glitch'
            : 'bg-[#eef1f5] text-[#17212f]'
        }`}
      >
        {/* Top municipal banner */}
        <div
          className={`shrink-0 text-slate-300 text-[11px] px-4 sm:px-8 py-1.5 border-b border-white/10 ${
            isKieranRecordOpen ? 'bg-[#1c0709]' : 'bg-[#081526]'
          }`}
        >
        <div className="max-w-[980px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="tracking-wide uppercase font-medium">
            Official Website · City of Union City
          </span>
          <span className="font-mono text-slate-400">unioncity.gov/public-records</span>
        </div>
      </div>

      {/* Department masthead */}
      <header
        className={`shrink-0 text-white border-b-4 ${
          isKieranRecordOpen
            ? 'bg-[#2d0c10] border-[#6e3a3f]'
            : 'bg-[#0f2544] border-[#97a8bd]'
        }`}
      >
        <div className="max-w-[980px] mx-auto px-4 sm:px-8 py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <DepartmentSeal className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" />
          <div className="min-w-0">
            <h1 className="text-[20px] sm:text-[24px] font-bold tracking-[0.06em] leading-tight text-white">
              {POLICE_PORTAL_INFO.departmentName}
            </h1>
            <p className="mt-0.5 text-[14px] sm:text-[15px] font-medium text-[#cbd6e6]">
              {POLICE_PORTAL_INFO.divisionName}
            </p>
            <p className="mt-2 text-[12.5px] sm:text-[13px] text-[#a9bad0] leading-relaxed max-w-[66ch]">
              {POLICE_PORTAL_INFO.description}
            </p>
          </div>
        </div>

        {/* Division navigation */}
        <nav
          aria-label="Public records divisions"
          className={`border-t border-white/12 ${
            isKieranRecordOpen ? 'bg-[#21080b]' : 'bg-[#0b1c34]'
          }`}
        >
          <div className="max-w-[980px] mx-auto px-2 sm:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {DIVISION_TABS.map((tab) => {
              const isActive = !isKieranRecordOpen && activeDivision === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchDivision(tab.id)}
                  className={`px-4 py-2.5 text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-white text-white bg-white/8'
                      : 'border-transparent text-[#b8c6d8] hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[980px] w-full mx-auto px-4 sm:px-8 py-7 sm:py-9">
        {isKieranRecordOpen ? (
          /* Hidden Corrupted Confirmed Death Record */
          <div className="space-y-4 animate-kieran-subtle-flicker">
            <button
              type="button"
              onClick={() => {
                closeKieranRecord();
                scrollToTop();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f4eaeb] border border-[#8e575c] text-[12.5px] font-semibold text-[#3f1116] hover:bg-[#ebd9db] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Arrest Records</span>
            </button>

            <article className="bg-[#f5eded] border border-[#7c3c42] shadow-[0_12px_36px_rgba(20,2,4,0.45)] animate-kieran-micro-shift">
              {/* Official Document Header */}
              <div className="bg-[#2c090d] text-white px-6 sm:px-9 py-5 border-b-2 border-[#944b52] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <DepartmentSeal className="w-11 h-11 shrink-0 opacity-90" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#d8b4b8]">
                      Official Public Record Document
                    </div>
                    <h2 className="text-[19px] sm:text-[22px] font-bold tracking-[0.05em] text-white">
                      CONFIRMED DEATH RECORD
                    </h2>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="text-[10.5px] uppercase tracking-[0.14em] text-[#d8b4b8]">
                    ID
                  </div>
                  <div className="font-mono text-[15px] font-bold text-white">
                    {KIERAN_DEATH_RECORD.id}
                  </div>
                </div>
              </div>

              <div className="px-6 sm:px-9 py-7 space-y-7 text-[#1c1012]">
                {/* Primary Record Details & Victim Photograph */}
                <section>
                  <div className="flex flex-col-reverse md:flex-row md:items-start justify-between gap-6 md:gap-8">
                    <dl className="flex-1 space-y-3 text-[14px] leading-relaxed">
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">ID:</dt>{' '}
                        <dd className="inline font-bold font-mono text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.id}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Full Name:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.fullName}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Date of Death:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.dateOfDeath}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Location of Death:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.locationOfDeath}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Date Confirmed:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.dateConfirmed}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Confirming Authority:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.confirmingAuthority}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Reported Cause of Death:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.reportedCauseOfDeath}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#2b090d]">Case Status:</dt>{' '}
                        <dd className="inline text-[#1c1012]">
                          {KIERAN_DEATH_RECORD.caseStatus}
                        </dd>
                      </div>
                    </dl>

                    <figure className="shrink-0 md:w-[250px] w-full max-w-[280px] mx-auto md:mx-0">
                      <div className="border-2 border-[#6e2f35] p-1.5 bg-[#1c080a] shadow-md">
                        <img
                          src={assetUrl(KIERAN_DEATH_RECORD.image)}
                          alt="Photograph of Kieran Krane"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto block"
                        />
                      </div>
                      <figcaption className="mt-2 text-[10.5px] uppercase tracking-[0.12em] text-[#5e3136] text-center font-semibold">
                        Victim Photograph — On File
                      </figcaption>
                    </figure>
                  </div>
                </section>

                {/* ADDITIONAL INFORMATION */}
                <section>
                  <h3 className="text-[12.5px] font-bold tracking-[0.14em] uppercase text-[#2c090d] pb-1.5 border-b-2 border-[#591b21]">
                    ADDITIONAL INFORMATION
                  </h3>
                  <div className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-[#221416]">
                    {KIERAN_DEATH_RECORD.additionalInformation.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </section>

                {/* ASSOCIATED INFORMATION */}
                <section>
                  <h3 className="text-[12.5px] font-bold tracking-[0.14em] uppercase text-[#2c090d] pb-1.5 border-b-2 border-[#591b21]">
                    ASSOCIATED INFORMATION
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-[14px] leading-relaxed">
                    {KIERAN_DEATH_RECORD.associatedInformation.map((item) => (
                      <div key={item.label}>
                        <dt className="inline font-bold text-[#2b090d]">{item.label}:</dt>{' '}
                        <dd className="inline text-[#1c1012]">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <hr className="border-t border-[#b99397]" />

                <p className="text-[13px] leading-relaxed text-[#381c1f]">
                  <strong className="font-bold text-[#2b090d]">NOTICE:</strong>{' '}
                  {KIERAN_DEATH_RECORD.notice}
                </p>
              </div>

              {/* Official Document Footer */}
              <footer className="bg-[#e8dbdc] border-t border-[#b88f94] px-6 sm:px-9 py-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4d262b]">
                <span className="font-semibold text-[#2c090d]">
                  {POLICE_PORTAL_INFO.footerDepartment}
                </span>
                <span className="font-mono text-[11.5px] text-[#4d262b]">
                  {POLICE_PORTAL_INFO.footerRecordTag}
                </span>
              </footer>
            </article>

            {!hiddenQuestionState.answered && (
              <div className="pt-3 pb-1 text-center">
                <button
                  type="button"
                  onClick={openHiddenQuestion}
                  className="text-[12.5px] tracking-[0.14em] text-white font-medium hover:underline underline-offset-4 cursor-pointer animate-kieran-contact-glow"
                >
                  contact for more
                </button>
              </div>
            )}
          </div>
        ) : activeDivision !== 'arrest-records' ? (
          <div className="space-y-5">
            <section className="bg-white border border-slate-300 p-4">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search by name, record number, incident, or department"
                  aria-label="Search public records"
                  className="w-full h-9 pl-9 pr-8 border border-slate-300 bg-white text-[13px] text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0f2544]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>

            <section className="bg-white border border-slate-300 shadow-xs px-6 sm:px-10 py-14 text-center">
              <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center mx-auto mb-4 text-[#163056]">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-[18px] font-bold tracking-[0.04em] uppercase text-[#0f2544]">
                {activeDivision === 'missing-persons' ? 'Missing Persons' : 'Death Records'}
              </h2>
              <p className="mt-2.5 text-[14px] text-slate-600">
                {POLICE_PORTAL_INFO.unavailableNotice}
              </p>
            </section>
          </div>
        ) : selectedRecord ? (
          /* Detailed Official Arrest Record Document View */
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setSelectedRecordId(null);
                scrollToTop();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-[12.5px] font-semibold text-[#0f2544] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Arrest Records</span>
            </button>

            <article className="bg-white border border-slate-300 shadow-sm">
              {/* Official Document Header */}
              <div className="bg-[#0f2544] text-white px-6 sm:px-9 py-5 border-b-2 border-slate-400 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <DepartmentSeal className="w-11 h-11 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#b8c6d8]">
                      Official Public Record Document
                    </div>
                    <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[0.03em] text-white">
                      {POLICE_PORTAL_INFO.departmentName}
                    </h2>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="text-[10.5px] uppercase tracking-[0.14em] text-[#b8c6d8]">
                    Record Number
                  </div>
                  <div className="font-mono text-[14px] font-semibold tabular-nums text-white">
                    {selectedRecord.id}
                  </div>
                </div>
              </div>

              <div className="px-6 sm:px-9 py-7 space-y-7">
                {/* IDENTIFICATION */}
                <section>
                  <h3 className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#0f2544] pb-1.5 border-b-2 border-[#0f2544]">
                    Identification
                  </h3>
                  <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-6">
                    <dl className="flex-1 grid grid-cols-1 gap-4 text-[14px]">
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Full Name
                        </dt>
                        <dd className="mt-0.5 text-[18px] font-bold text-[#0f172a]">
                          {selectedRecord.fullName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Date of Birth
                        </dt>
                        <dd className="mt-0.5 font-medium text-slate-800">
                          {selectedRecord.dateOfBirthDisplay}
                        </dd>
                      </div>
                    </dl>

                    <figure className="shrink-0 sm:w-[190px]">
                      <div className="border border-slate-400 p-1 bg-slate-50 w-[160px] sm:w-full">
                        <SuspectPhoto
                          src={selectedRecord.image}
                          alt={`Booking photograph of ${selectedRecord.fullName}`}
                          className="w-full aspect-[4/5]"
                        />
                      </div>
                      <figcaption className="mt-1.5 text-[10.5px] uppercase tracking-wider text-slate-500 text-left sm:text-center">
                        Suspect Photograph
                      </figcaption>
                    </figure>
                  </div>
                </section>

                {/* ARREST INFORMATION */}
                <section>
                  <h3 className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#0f2544] pb-1.5 border-b-2 border-[#0f2544]">
                    Arrest Information
                  </h3>
                  <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-[14px]">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Record Number
                      </dt>
                      <dd className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                        {selectedRecord.id}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Date of Arrest
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {selectedRecord.dateOfArrestDisplay}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Location of Arrest
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {selectedRecord.location}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Arresting Department
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {selectedRecord.department}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* CHARGES AND INCIDENT */}
                <section>
                  <h3 className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#0f2544] pb-1.5 border-b-2 border-[#0f2544]">
                    Charges and Incident
                  </h3>
                  <div className="mt-4 space-y-5 text-[14px]">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Reported Charges
                      </div>
                      <ul className="border border-slate-200 divide-y divide-slate-200 bg-slate-50/60">
                        {selectedRecord.charges.map((charge, idx) => (
                          <li
                            key={charge}
                            className="px-3.5 py-2 flex items-center gap-3 text-slate-900"
                          >
                            <span className="font-mono text-[11px] text-slate-500 w-5 shrink-0 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="font-medium">{charge}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Incident Reference
                      </div>
                      <div className="mt-0.5 font-semibold text-slate-900">
                        {selectedRecord.incident}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Additional Information
                      </div>
                      <p className="mt-1 text-slate-800 leading-relaxed">
                        {selectedRecord.additionalInformation}
                      </p>
                    </div>

                    {selectedRecord.withheldNotice && (
                      <div className="flex items-start gap-2.5 bg-slate-100 border-l-4 border-[#163056] px-4 py-3 text-[13px] text-slate-700">
                        <Info className="w-4 h-4 text-[#163056] shrink-0 mt-0.5" />
                        <span>{selectedRecord.withheldNotice}</span>
                      </div>
                    )}
                  </div>
                </section>

                {/* CASE INFORMATION */}
                <section>
                  <h3 className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#0f2544] pb-1.5 border-b-2 border-[#0f2544]">
                    Case Information
                  </h3>
                  <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4 text-[14px]">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Case Status
                      </dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {selectedRecord.status}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Record Classification
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {selectedRecord.classification}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Last Updated
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {selectedRecord.lastUpdatedDisplay}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>

              {/* Official Document Footer */}
              <footer className="bg-slate-100 border-t border-slate-300 px-6 sm:px-9 py-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-600">
                <span className="font-semibold text-[#0f2544]">
                  {POLICE_PORTAL_INFO.footerDepartment}
                </span>
                <span className="font-mono text-[11.5px] text-slate-600">
                  {POLICE_PORTAL_INFO.footerRecordTag}
                </span>
              </footer>
            </article>

            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedRecordId(null);
                  scrollToTop();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-[12.5px] font-semibold text-[#0f2544] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Arrest Records</span>
              </button>
            </div>
          </div>
        ) : (
          /* Public Arrest Records List View */
          <div className="space-y-6">
            <section className="border-b border-slate-300 pb-4">
              <h2 className="text-[20px] sm:text-[22px] font-bold tracking-[0.04em] text-[#0f2544]">
                PUBLIC ARREST RECORDS
              </h2>
              <p className="mt-1 text-[13.5px] text-slate-600">
                Access publicly released arrest information and associated case records.
              </p>
            </section>

            {/* Search & Filters Panel */}
            <section className="bg-white border border-slate-300 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search by name, record number, incident, or department"
                    aria-label="Search arrest records"
                    className="w-full h-9 pl-9 pr-8 border border-slate-300 bg-white text-[13px] text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0f2544]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="h-9 px-3 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[12.5px] font-semibold text-[#0f2544] whitespace-nowrap cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Arrest Date
                  </span>
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full h-8.5 px-2.5 border border-slate-300 bg-white text-[12.5px] text-slate-800 outline-none focus:border-[#0f2544]"
                  >
                    <option value="all">All Arrest Dates</option>
                    {uniqueDates.map(([iso, label]) => (
                      <option key={iso} value={iso}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Case Status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full h-8.5 px-2.5 border border-slate-300 bg-white text-[12.5px] text-slate-800 outline-none focus:border-[#0f2544]"
                  >
                    <option value="all">All Statuses</option>
                    {uniqueStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Record Classification
                  </span>
                  <select
                    value={classificationFilter}
                    onChange={(e) => setClassificationFilter(e.target.value)}
                    className="w-full h-8.5 px-2.5 border border-slate-300 bg-white text-[12.5px] text-slate-800 outline-none focus:border-[#0f2544]"
                  >
                    <option value="all">All Classifications</option>
                    {uniqueClassifications.map((classification) => (
                      <option key={classification} value={classification}>
                        {classification}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            {/* Record Count */}
            <div className="flex items-center justify-between text-[12.5px] text-slate-600 px-0.5">
              <span>
                Total Records:{' '}
                <strong className="font-mono tabular-nums text-[#0f2544]">
                  {arrestRecords.length}
                </strong>
              </span>
              <span>
                Showing{' '}
                <strong className="font-mono tabular-nums text-[#0f2544]">
                  {filteredRecords.length}
                </strong>{' '}
                of{' '}
                <strong className="font-mono tabular-nums text-[#0f2544]">
                  {arrestRecords.length}
                </strong>
              </span>
            </div>

            {/* Records List */}
            {filteredRecords.length === 0 ? (
              <div className="bg-white border border-slate-300 px-6 py-12 text-center">
                <p className="text-[14px] font-medium text-slate-600">
                  No records found matching your search criteria.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRecords.map((record) => (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => openRecord(record.id)}
                    className="w-full text-left bg-white border border-slate-300 hover:border-[#0f2544] hover:bg-slate-50/70 transition-colors p-4 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer group"
                  >
                    <div className="w-[78px] sm:w-[82px] shrink-0 border border-slate-300 bg-slate-100 overflow-hidden">
                      <SuspectPhoto
                        src={record.image}
                        alt={`Booking photograph of ${record.fullName}`}
                        className="w-full aspect-[4/5]"
                      />
                    </div>

                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                      <div className="md:col-span-2 flex flex-wrap items-baseline justify-between gap-2 pb-1.5 border-b border-slate-200">
                        <span className="text-[16px] font-bold text-[#0f172a] group-hover:text-[#0f2544]">
                          {record.fullName}
                        </span>
                        <span className="font-mono text-[12px] font-semibold tabular-nums text-[#163056] bg-slate-100 border border-slate-300 px-2 py-0.5">
                          {record.id}
                        </span>
                      </div>

                      <div className="text-[12.5px]">
                        <span className="text-slate-500">Arrest Date: </span>
                        <span className="font-medium text-slate-800">
                          {record.dateOfArrestDisplay}
                        </span>
                      </div>

                      <div className="text-[12.5px]">
                        <span className="text-slate-500">Incident Reference: </span>
                        <span className="font-medium text-slate-800">{record.incident}</span>
                      </div>

                      <div className="text-[12.5px]">
                        <span className="text-slate-500">Case Status: </span>
                        <span className="font-semibold text-[#0f2544]">{record.status}</span>
                      </div>

                      <div className="text-[12.5px]">
                        <span className="text-slate-500">Classification: </span>
                        <span className="font-medium text-slate-700">{record.classification}</span>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-1 text-[12px] font-semibold text-[#0f2544] shrink-0 pl-2">
                      <span>View</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Portal Footer */}
      <footer
        className={`shrink-0 border-t px-4 sm:px-8 py-4 text-[11.5px] mt-auto ${
          isKieranRecordOpen
            ? 'bg-[#21090c] border-[#5c262c] text-[#caa9ad]'
            : 'bg-[#e2e7ee] border-slate-300 text-slate-600'
        }`}
      >
        <div className="max-w-[980px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>{POLICE_PORTAL_INFO.footerDepartment}</span>
          <span className="font-mono">{POLICE_PORTAL_INFO.footerRecordTag}</span>
        </div>
      </footer>
      </div>

      {/* Restrained reddish tint, scanline interference & brief glitch overlay */}
      {isKieranRecordOpen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          {/* Reddish tint & subtle darkening vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(135, 14, 22, 0.14) 0%, rgba(72, 6, 12, 0.34) 72%, rgba(16, 2, 4, 0.56) 100%)',
            }}
          />
          {/* Subtle scanlines */}
          <div className="absolute inset-0 kieran-scanlines opacity-55" />
          {/* Occasional drifting horizontal interference band */}
          <div className="absolute inset-x-0 h-[18%] bg-gradient-to-b from-transparent via-[#ff3b3b]/10 to-transparent animate-kieran-scan-sweep" />
          {/* Brief slice disturbance */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#ff5a5a]/35 animate-kieran-noise-band" />
        </div>
      )}
    </div>
  );
}
