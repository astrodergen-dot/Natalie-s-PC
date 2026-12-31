import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CloudSun,
  Coffee,
  Compass,
  Globe,
  Home,
  Lock,
  Music,
  Plus,
  RotateCw,
  Search,
  X,
} from 'lucide-react';
import { InstagramApp } from './InstagramApp';
import { ObituaryApp } from './ObituaryApp';
import { PoliceRecordsApp } from './PoliceRecordsApp';
import { RedditApp } from './RedditApp';
import { OBITUARY_URL } from '../../config/obituaryData';
import { POLICE_PORTAL_URL } from '../../config/policeRecordsData';
import { REDDIT_URL } from '../../config/redditData';
import type { HiddenQuestionState } from '../../types/os';

interface MockPage {
  url: string;
  title: string;
  category: string;
  summary: string;
  content: string[];
}

interface BrowserTab {
  id: string;
  history: string[];
  historyIndex: number;
  refreshTick: number;
}

const INSTAGRAM_URL = 'https://www.instagram.com/jebby.whistles/';
const HOME_URL = 'browser://home';

const BOOKMARKS: MockPage[] = [
  {
    url: 'https://forecast.local',
    title: 'Local Weather',
    category: 'Daily',
    summary: '58°F · Partly cloudy with coastal fog clearing by noon.',
    content: [
      'Today: High of 64°F, low of 49°F. Light breeze from the west at 8 mph.',
      'Tomorrow: Mostly sunny, 66°F / 50°F.',
      'Weekend: Mild afternoon skies with crisp twilight.',
    ],
  },
  {
    url: 'https://roastnotes.local',
    title: 'Brew Guide',
    category: 'Lifestyle',
    summary: 'Pour-over ratio notes for washed Ethiopian beans.',
    content: [
      'Dose: 18g medium-fine grind.',
      'Water: 300g at 202°F. Bloom for 40 seconds with 45g water.',
      'Finish pouring in steady concentric circles by 2:10 for a clean, floral cup.',
    ],
  },
  {
    url: 'https://fieldframes.local',
    title: 'Film Log',
    category: 'Photography',
    summary: 'Saved exposure reminders for overcast coastal walks.',
    content: [
      'Roll #14 — Kodak Portra 400 (35mm). Shot mostly at f/5.6 along the bluff.',
      'Next up: Pick up prints from the neighborhood lab before Friday.',
      'Note: Try a slower shutter on the pier pilings at dusk.',
    ],
  },
  {
    url: 'https://vinylshelf.local',
    title: 'Listening Shelf',
    category: 'Music',
    summary: 'Quiet Sunday morning records and acoustic playlists.',
    content: [
      'Khruangbin — Con Todo El Mundo',
      'Sade — Diamond Life',
      'Ryo Fukui — Scenery',
      'Nujabes — Modal Soul',
    ],
  },
];

function isInstagramUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('instagram.com') ||
    lower === 'instagram' ||
    lower.includes('jebby.whistles')
  );
}

function isRedditUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('reddit.com') ||
    lower === 'reddit' ||
    lower.includes('doesanybodyelse') ||
    lower.includes('softstatic')
  );
}

function isObituaryUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('memorials.university.edu') ||
    lower.includes('obituary') ||
    lower.includes('memorial') ||
    lower.includes('in-memoriam')
  );
}

function isPoliceRecordsUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('unioncity.gov') ||
    lower.includes('public-records') ||
    lower.includes('public records') ||
    lower === 'ucpd' ||
    lower === 'police' ||
    lower.includes('arrest records') ||
    lower.includes('missing persons')
  );
}

function getTabTitle(url: string): string {
  if (isInstagramUrl(url)) return 'Instagram';
  if (isRedditUrl(url)) return 'Reddit';
  if (isObituaryUrl(url)) return 'Obituary';
  if (isPoliceRecordsUrl(url)) return 'Public Records';
  if (url === HOME_URL) return 'New Tab';
  const matched = BOOKMARKS.find((b) => b.url === url);
  if (matched) return matched.title;
  if (url.startsWith('https://search.local/')) {
    const q = decodeURIComponent(url.split('?q=')[1] ?? '');
    return q ? `${q} - Search` : 'Search';
  }
  return url.replace(/^https?:\/\//, '');
}

function InstagramTabGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="igTabGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="url(#igTabGrad)" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="4.2" stroke="url(#igTabGrad)" strokeWidth="2.2" />
      <circle cx="17.2" cy="6.8" r="1.4" fill="url(#igTabGrad)" />
    </svg>
  );
}

function RedditTabGlyph() {
  return (
    <svg viewBox="0 0 32 32" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#FF4500" />
      <path
        fill="#FFFFFF"
        d="M25.6 15.8c0-1.1-.9-2-2-2-.5 0-1 .2-1.4.6-1.4-1-3.3-1.6-5.4-1.7l.9-4.3 3 .6c0 .8.7 1.4 1.5 1.4.8 0 1.5-.7 1.5-1.5s-.7-1.5-1.5-1.5c-.6 0-1.1.4-1.3.9l-3.4-.7c-.2-.1-.5.1-.5.3l-1 4.8c-2.2.1-4.1.7-5.5 1.7-.4-.4-.9-.6-1.4-.6-1.1 0-2 .9-2 2 0 .8.5 1.5 1.2 1.8-.1.3-.1.6-.1.9 0 3.2 3.7 5.8 8.3 5.8s8.3-2.6 8.3-5.8c0-.3 0-.6-.1-.9.7-.3 1.2-1 1.2-1.8zm-13.4 1.9c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5-.7 1.5-1.5 1.5-1.5-.7-1.5-1.5zm7.9 3.6c-.9.9-2.7 1-4.1 1s-3.2-.1-4.1-1c-.2-.2-.2-.5 0-.7.2-.2.5-.2.7 0 .6.6 1.9.8 3.4.8s2.8-.2 3.4-.8c.2-.2.5-.2.7 0 .2.2.2.5 0 .7zm-.3-2.1c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z"
      />
    </svg>
  );
}

function ObituaryTabGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#f5efe2" />
      <path
        d="M6.5 5.5H17.5V12C17.5 16 14.8 18.5 12 20C9.2 18.5 6.5 16 6.5 12V5.5Z"
        stroke="#9a7e49"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="11.2" r="2" fill="#9a7e49" opacity="0.85" />
    </svg>
  );
}

function PoliceTabGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#0f2544" />
      <path
        d="M6.5 5.5H17.5V12C17.5 16 14.8 18.5 12 20C9.2 18.5 6.5 16 6.5 12V5.5Z"
        stroke="#dce4ef"
        strokeWidth="1.5"
      />
      <path
        d="M12 8.2L13.1 10.9L16 11.1L13.8 12.9L14.5 15.7L12 14.2L9.5 15.7L10.2 12.9L8 11.1L10.9 10.9L12 8.2Z"
        fill="#dce4ef"
      />
    </svg>
  );
}

function createTab(id: string, initialUrl: string): BrowserTab {
  return {
    id,
    history: [initialUrl],
    historyIndex: 0,
    refreshTick: 0,
  };
}

let nextTabSeq = 4;

interface BrowserAppProps {
  systemVolume?: number;
  hiddenQuestionState: HiddenQuestionState;
  onUpdateHiddenQuestionState: (next: HiddenQuestionState) => void;
  onUnlockAllJebUsbVideos: () => void;
}

export function BrowserApp({
  systemVolume = 68,
  hiddenQuestionState,
  onUpdateHiddenQuestionState,
  onUnlockAllJebUsbVideos,
}: BrowserAppProps) {
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [
    createTab('tab-1', INSTAGRAM_URL),
    createTab('tab-2', REDDIT_URL),
    createTab('tab-3', OBITUARY_URL),
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [addressDraft, setAddressDraft] = useState<string | null>(null);
  const [homeQuery, setHomeQuery] = useState('');
  const [igProfileUrls, setIgProfileUrls] = useState<Record<string, string>>({});

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentUrl = activeTab.history[activeTab.historyIndex] ?? HOME_URL;
  const onInstagram = isInstagramUrl(currentUrl);
  const onReddit = isRedditUrl(currentUrl);
  const onObituary = isObituaryUrl(currentUrl);
  const onPoliceRecords = isPoliceRecordsUrl(currentUrl);

  const effectiveUrl = onInstagram
    ? igProfileUrls[activeTab.id] ?? currentUrl
    : currentUrl;
  const displayAddress = addressDraft !== null ? addressDraft : effectiveUrl === HOME_URL ? '' : effectiveUrl;

  const updateActiveTab = (updater: (tab: BrowserTab) => BrowserTab) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? updater(t) : t)));
  };

  const navigate = (url: string) => {
    const trimmed = url.trim();
    const nextUrl =
      trimmed === '' || trimmed === HOME_URL
        ? HOME_URL
        : isInstagramUrl(trimmed)
          ? INSTAGRAM_URL
          : isRedditUrl(trimmed)
            ? REDDIT_URL
            : isObituaryUrl(trimmed)
              ? OBITUARY_URL
              : isPoliceRecordsUrl(trimmed)
                ? POLICE_PORTAL_URL
                : trimmed;

    updateActiveTab((tab) => ({
      ...tab,
      history: [...tab.history.slice(0, tab.historyIndex + 1), nextUrl],
      historyIndex: tab.historyIndex + 1,
    }));
    setAddressDraft(null);
  };

  const handleRefresh = () => {
    updateActiveTab((tab) => ({
      ...tab,
      refreshTick: tab.refreshTick + 1,
    }));
    setAddressDraft(null);
  };

  const handleSubmitAddress = (e: FormEvent) => {
    e.preventDefault();
    const raw = (addressDraft ?? displayAddress).trim();
    if (!raw) {
      navigate(HOME_URL);
      return;
    }
    const lower = raw.toLowerCase();
    if (lower.includes('instagram') || lower.includes('jebby') || lower === 'jeb') {
      navigate(INSTAGRAM_URL);
      return;
    }
    if (lower.includes('reddit') || lower.includes('doesanybodyelse') || lower.includes('softstatic')) {
      navigate(REDDIT_URL);
      return;
    }
    if (lower.includes('obituary') || lower.includes('memorial') || lower.includes('in memoriam')) {
      navigate(OBITUARY_URL);
      return;
    }
    if (
      lower.includes('unioncity') ||
      lower.includes('public-records') ||
      lower.includes('public records') ||
      lower.includes('police') ||
      lower.includes('ucpd') ||
      lower.includes('arrest')
    ) {
      navigate(POLICE_PORTAL_URL);
      return;
    }
    const matched = BOOKMARKS.find(
      (b) =>
        b.url.toLowerCase().includes(lower) ||
        b.title.toLowerCase().includes(lower),
    );
    if (matched) {
      navigate(matched.url);
    } else if (raw.startsWith('http://') || raw.startsWith('https://')) {
      navigate(raw);
    } else {
      navigate(`https://search.local/?q=${encodeURIComponent(raw)}`);
    }
  };

  const handleHomeSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = homeQuery.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (lower.includes('instagram') || lower.includes('jebby') || lower.includes('jeb')) {
      navigate(INSTAGRAM_URL);
      setHomeQuery('');
      return;
    }
    if (lower.includes('reddit') || lower.includes('doesanybodyelse') || lower.includes('softstatic')) {
      navigate(REDDIT_URL);
      setHomeQuery('');
      return;
    }
    if (lower.includes('obituary') || lower.includes('memorial') || lower.includes('in memoriam')) {
      navigate(OBITUARY_URL);
      setHomeQuery('');
      return;
    }
    if (
      lower.includes('unioncity') ||
      lower.includes('public-records') ||
      lower.includes('public records') ||
      lower.includes('police') ||
      lower.includes('ucpd') ||
      lower.includes('arrest')
    ) {
      navigate(POLICE_PORTAL_URL);
      setHomeQuery('');
      return;
    }
    const matched = BOOKMARKS.find(
      (b) =>
        b.title.toLowerCase().includes(lower) ||
        b.category.toLowerCase().includes(lower),
    );
    if (matched) {
      navigate(matched.url);
    } else {
      navigate(`https://search.local/?q=${encodeURIComponent(q)}`);
    }
    setHomeQuery('');
  };

  const goBack = () => {
    if (activeTab.historyIndex <= 0) return;
    updateActiveTab((tab) => ({ ...tab, historyIndex: tab.historyIndex - 1 }));
    setAddressDraft(null);
  };

  const goForward = () => {
    if (activeTab.historyIndex >= activeTab.history.length - 1) return;
    updateActiveTab((tab) => ({ ...tab, historyIndex: tab.historyIndex + 1 }));
    setAddressDraft(null);
  };

  const openNewTab = () => {
    const newId = `tab-${nextTabSeq++}`;
    setTabs((prev) => [...prev, createTab(newId, HOME_URL)]);
    setActiveTabId(newId);
    setAddressDraft(null);
  };

  const closeTab = (id: string) => {
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      const fallback = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
      setActiveTabId(fallback.id);
      setAddressDraft(null);
    }
  };

  const switchTab = (id: string) => {
    setActiveTabId(id);
    setAddressDraft(null);
  };

  const getPageIcon = (url: string) => {
    if (isInstagramUrl(url)) return <InstagramTabGlyph />;
    if (isRedditUrl(url)) return <RedditTabGlyph />;
    if (isObituaryUrl(url)) return <ObituaryTabGlyph />;
    if (isPoliceRecordsUrl(url)) return <PoliceTabGlyph />;
    if (url.includes('forecast')) return <CloudSun className="w-5 h-5 text-sky-500" />;
    if (url.includes('roast')) return <Coffee className="w-5 h-5 text-amber-600" />;
    if (url.includes('fieldframes'))
      return <Compass className="w-5 h-5 text-slate-600 dark:text-slate-300" />;
    return <Music className="w-5 h-5 text-rose-500" />;
  };

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#141923] text-slate-900 dark:text-slate-100">
      {/* Browser tab strip */}
      <div className="shrink-0 h-9 px-2 pt-1.5 bg-slate-200/80 dark:bg-[#10141d] border-b border-slate-200/90 dark:border-white/8 flex items-end gap-1 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const tabUrl = tab.history[tab.historyIndex] ?? HOME_URL;
          const isActive = tab.id === activeTab.id;
          const title = getTabTitle(tabUrl);
          return (
            <div
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') switchTab(tab.id);
              }}
              className={`group h-[30px] min-w-[120px] max-w-[200px] px-2.5 rounded-t-lg flex items-center gap-2 text-[12px] font-medium select-none cursor-pointer transition-colors shrink-0 ${
                isActive
                  ? 'bg-slate-50 dark:bg-[#181f2c] text-slate-900 dark:text-white shadow-[0_-1px_0_rgba(15,23,42,0.06)]'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-white/[0.06]'
              }`}
            >
              {isInstagramUrl(tabUrl) ? (
                <InstagramTabGlyph />
              ) : isRedditUrl(tabUrl) ? (
                <RedditTabGlyph />
              ) : isObituaryUrl(tabUrl) ? (
                <ObituaryTabGlyph />
              ) : isPoliceRecordsUrl(tabUrl) ? (
                <PoliceTabGlyph />
              ) : (
                <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
              <span className="truncate flex-1">{title}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                  aria-label={`Close ${title} tab`}
                  className="w-4 h-4 rounded-sm flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-slate-300/70 dark:hover:bg-white/15 shrink-0 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={openNewTab}
          aria-label="New tab"
          className="h-7 w-7 mb-0.5 rounded-md flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-300/60 dark:hover:bg-white/10 shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation bar */}
      <div className="shrink-0 px-3 py-1.5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181f2c] flex items-center gap-2">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={goBack}
            disabled={activeTab.historyIndex <= 0}
            aria-label="Back"
            className="w-7.5 h-7.5 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={activeTab.historyIndex >= activeTab.history.length - 1}
            aria-label="Forward"
            className="w-7.5 h-7.5 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh"
            className="w-7.5 h-7.5 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate(HOME_URL)}
            aria-label="Home"
            className="w-7.5 h-7.5 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmitAddress} className="flex-1 min-w-0">
          <div className="h-8 px-3 rounded-full bg-white dark:bg-[#0f141e] border border-slate-200 dark:border-white/12 flex items-center gap-2 focus-within:border-blue-500/70">
            {currentUrl === HOME_URL ? (
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            )}
            <input
              type="text"
              value={displayAddress}
              onChange={(e) => setAddressDraft(e.target.value)}
              onBlur={() => setAddressDraft(null)}
              onFocus={(e) => {
                setAddressDraft(currentUrl === HOME_URL ? '' : currentUrl);
                e.currentTarget.select();
              }}
              placeholder="Search or enter address"
              aria-label="Address bar"
              className="w-full bg-transparent text-[12.5px] outline-none placeholder:text-slate-400"
            />
          </div>
        </form>
      </div>

      {/* Bookmarks strip */}
      <div className="shrink-0 px-3 py-1 border-b border-slate-100 dark:border-white/8 bg-white dark:bg-[#141923] flex items-center gap-1 overflow-x-auto no-scrollbar">
        <Bookmark className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
        <button
          type="button"
          onClick={() => navigate(INSTAGRAM_URL)}
          className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            onInstagram
              ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8'
          }`}
        >
          <InstagramTabGlyph />
          Instagram
        </button>
        <button
          type="button"
          onClick={() => navigate(REDDIT_URL)}
          className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            onReddit
              ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8'
          }`}
        >
          <RedditTabGlyph />
          Reddit
        </button>
        <button
          type="button"
          onClick={() => navigate(OBITUARY_URL)}
          className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            onObituary
              ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8'
          }`}
        >
          <ObituaryTabGlyph />
          Obituary
        </button>
        <button
          type="button"
          onClick={() => navigate(POLICE_PORTAL_URL)}
          className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            onPoliceRecords
              ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8'
          }`}
        >
          <PoliceTabGlyph />
          Public Records
        </button>
        {BOOKMARKS.map((item) => (
          <button
            key={item.url}
            type="button"
            onClick={() => navigate(item.url)}
            className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentUrl === item.url
                ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/8'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      {/* Viewport — keep each open tab mounted so switching tabs preserves state & scroll */}
      <div className="flex-1 min-h-0 relative overflow-hidden">
        {tabs.map((tab) => {
          const tabUrl = tab.history[tab.historyIndex] ?? HOME_URL;
          const isActive = tab.id === activeTab.id;
          const tabOnInstagram = isInstagramUrl(tabUrl);
          const tabOnReddit = isRedditUrl(tabUrl);
          const tabOnObituary = isObituaryUrl(tabUrl);
          const tabOnPoliceRecords = isPoliceRecordsUrl(tabUrl);
          const tabPage = BOOKMARKS.find((p) => p.url === tabUrl) ?? null;
          const tabIsSearch = tabUrl.startsWith('https://search.local/');
          const tabSearchTerm = tabIsSearch
            ? decodeURIComponent(tabUrl.split('?q=')[1] ?? '')
            : '';

          return (
            <div
              key={tab.id}
              className={isActive ? 'h-full w-full relative overflow-hidden' : 'hidden'}
              aria-hidden={!isActive}
            >
              {tabOnInstagram ? (
                <InstagramApp
                  key={`${tab.id}-ig-${tab.refreshTick}`}
                  systemVolume={systemVolume}
                  onProfileChange={(username) => {
                    const next = `https://www.instagram.com/${username}/`;
                    setIgProfileUrls((prev) =>
                      prev[tab.id] === next ? prev : { ...prev, [tab.id]: next },
                    );
                  }}
                />
              ) : tabOnReddit ? (
                <RedditApp key={`${tab.id}-rd-${tab.refreshTick}`} />
              ) : tabOnObituary ? (
                <ObituaryApp key={`${tab.id}-ob-${tab.refreshTick}`} />
              ) : tabOnPoliceRecords ? (
                <PoliceRecordsApp
                  key={`${tab.id}-pd-${tab.refreshTick}`}
                  isTabActive={isActive}
                  systemVolume={systemVolume}
                  hiddenQuestionState={hiddenQuestionState}
                  onUpdateHiddenQuestionState={onUpdateHiddenQuestionState}
                  onUnlockAllJebUsbVideos={onUnlockAllJebUsbVideos}
                />
              ) : (
                <div className="h-full w-full overflow-y-auto os-scroll">
                  {tabUrl === HOME_URL ? (
                    <div className="max-w-[700px] mx-auto px-6 py-12 flex flex-col items-center">
                      <div className="w-12 h-12 rounded-2xl bg-blue-600/10 dark:bg-blue-500/15 flex items-center justify-center mb-4">
                        <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <h2 className="text-[22px] font-semibold tracking-tight">New Tab</h2>

                      <form onSubmit={handleHomeSearch} className="mt-6 w-full max-w-[460px] relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={homeQuery}
                          onChange={(e) => setHomeQuery(e.target.value)}
                          placeholder="Search saved pages or type a URL"
                          className="w-full rounded-xl bg-slate-50 dark:bg-[#1b2230] border border-slate-200 dark:border-white/12 pl-11 pr-4 py-3 text-[13.5px] outline-none focus:border-blue-500/70"
                        />
                      </form>

                      <div className="mt-10 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => navigate(INSTAGRAM_URL)}
                          className="text-left p-4 rounded-xl border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <InstagramTabGlyph />
                            <span className="text-[14px] font-semibold">
                              Instagram — @jebby.whistles
                            </span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-2">
                            Jeb Whistleflare · M21, Raven. Making the world a better place little by little &lt;3
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(REDDIT_URL)}
                          className="text-left p-4 rounded-xl border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <RedditTabGlyph />
                            <span className="text-[14px] font-semibold">
                              Reddit — r/DoesAnybodyElse
                            </span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-2">
                            DAE remember the sky being completely black for a few minutes when they were younger?
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(OBITUARY_URL)}
                          className="text-left p-4 rounded-xl border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <ObituaryTabGlyph />
                            <span className="text-[14px] font-semibold">
                              University Memorials — Jeb Whistleflare
                            </span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-2">
                            In Loving Memory of Jeb Whistleflare · August 18th, 2100 – April 22nd, 2121
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(POLICE_PORTAL_URL)}
                          className="text-left p-4 rounded-xl border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <PoliceTabGlyph />
                            <span className="text-[14px] font-semibold">
                              Union City PD — Public Records
                            </span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-2">
                            www.unioncity.gov/public-records · Public Records &amp; Missing Persons Division
                          </p>
                        </button>

                        {BOOKMARKS.map((page) => (
                          <button
                            key={page.url}
                            type="button"
                            onClick={() => navigate(page.url)}
                            className="text-left p-4 rounded-xl border border-slate-200/80 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              {getPageIcon(page.url)}
                              <span className="text-[14px] font-semibold">{page.title}</span>
                            </div>
                            <p className="mt-1.5 text-[12.5px] text-slate-500 dark:text-slate-400 line-clamp-2">
                              {page.summary}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : tabPage ? (
                    <div className="max-w-[660px] mx-auto px-6 py-10">
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 mb-2">
                        {tabPage.category} · {tabPage.url}
                      </div>
                      <h2 className="text-[26px] font-semibold tracking-tight">{tabPage.title}</h2>
                      <p className="mt-2 text-[14.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {tabPage.summary}
                      </p>
                      <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/10 space-y-3.5 text-[14px] text-slate-700 dark:text-slate-300 leading-relaxed">
                        {tabPage.content.map((line, idx) => (
                          <p key={idx}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-[520px] mx-auto px-6 py-16 text-center">
                      <Globe className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <h2 className="text-[18px] font-semibold">
                        {tabIsSearch ? `No offline results for "${tabSearchTerm}"` : 'Unable to connect'}
                      </h2>
                      <p className="mt-2 text-[13.5px] text-slate-500 dark:text-slate-400">
                        This simulated browser runs offline and only displays bookmarked local pages.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(HOME_URL)}
                        className="mt-5 px-4 py-2 rounded-lg text-[13px] font-medium bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Return to New Tab
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
