import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  Grid3X3,
  Heart,
  Home,
  MessageCircle,
  Search,
  Send,
  Tag,
  X,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import {
  NATALIE_AVATAR_BG_CLASS,
  NATALIE_AVATAR_IMG_CLASS,
  NATALIE_AVATAR_RAW_PATH,
} from '../../data/defaults';
import {
  CURRENT_IG_USER_ID,
  INSTAGRAM_STORAGE_KEY,
  INSTAGRAM_USERS,
  JEB_PROFILE,
  findInstagramUserByUsername,
  formatInstagramDate,
  getInstagramProfile,
} from '../../config/instagramData';
import type {
  InstagramComment,
  InstagramPost,
  InstagramReply,
  InstagramUser,
} from '../../config/instagramData';
import { RavenScareOverlay } from '../RavenScareOverlay';
import { RAVEN_SCARE_DURATION_MS, startRavenHorrorAudio } from '../../utils/scaryAudio';

const RAMZY_BUSINESS_PARTNER_POST_ID = 'ramzy-post-006';
const RAVEN_SCARE_IMAGE_PATH = '/assets/aistudio/excuseyou_49838390.png';
const RAVEN_IMAGE_NATURAL_RATIO = 1152 / 864;

function isPointOnRaven(
  e: ReactMouseEvent<HTMLImageElement>,
): boolean {
  const img = e.currentTarget;
  const rect = img.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;

  const natRatio =
    img.naturalWidth > 0 && img.naturalHeight > 0
      ? img.naturalWidth / img.naturalHeight
      : RAVEN_IMAGE_NATURAL_RATIO;
  const boxRatio = rect.width / rect.height;

  let renderedW = rect.width;
  let renderedH = rect.height;
  let offsetX = 0;
  let offsetY = 0;

  if (boxRatio > natRatio) {
    renderedW = rect.height * natRatio;
    offsetX = (rect.width - renderedW) / 2;
  } else {
    renderedH = rect.width / natRatio;
    offsetY = (rect.height - renderedH) / 2;
  }

  const relX = (e.clientX - rect.left - offsetX) / renderedW;
  const relY = (e.clientY - rect.top - offsetY) / renderedH;

  // Raven head, open book, purple jacket, and seated thighs/left leg on the bench
  const inUpperBodyAndBook =
    relX >= 0.745 && relX <= 0.925 && relY >= 0.295 && relY <= 0.585;
  const inLowerLeftLeg =
    relX >= 0.75 && relX <= 0.825 && relY >= 0.57 && relY <= 0.645;

  return inUpperBodyAndBook || inLowerLeftLeg;
}

interface PersistedInstagramState {
  likedPosts: string[];
  bookmarkedPosts: string[];
  likedComments: string[];
  followingIds: Record<string, boolean>;
  userCommentsByPost: Record<string, InstagramComment[]>;
  userRepliesByComment: Record<string, InstagramReply[]>;
}

const DEFAULT_PERSISTED_STATE: PersistedInstagramState = {
  likedPosts: [],
  bookmarkedPosts: [],
  likedComments: [],
  followingIds: {
    jeb: true,
    ramzy: true,
  },
  userCommentsByPost: {},
  userRepliesByComment: {},
};

const INITIAL_COMMENT_BATCH = 15;
const COMMENT_BATCH_STEP = 15;

function loadPersistedState(): PersistedInstagramState {
  try {
    const raw = localStorage.getItem(INSTAGRAM_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedInstagramState> & {
      isFollowing?: boolean;
    };
    const followingIds: Record<string, boolean> =
      parsed.followingIds && typeof parsed.followingIds === 'object'
        ? parsed.followingIds
        : {
            jeb: typeof parsed.isFollowing === 'boolean' ? parsed.isFollowing : true,
            ramzy: true,
          };
    return {
      likedPosts: Array.isArray(parsed.likedPosts) ? parsed.likedPosts : [],
      bookmarkedPosts: Array.isArray(parsed.bookmarkedPosts) ? parsed.bookmarkedPosts : [],
      likedComments: Array.isArray(parsed.likedComments) ? parsed.likedComments : [],
      followingIds,
      userCommentsByPost:
        parsed.userCommentsByPost && typeof parsed.userCommentsByPost === 'object'
          ? parsed.userCommentsByPost
          : {},
      userRepliesByComment:
        parsed.userRepliesByComment && typeof parsed.userRepliesByComment === 'object'
          ? parsed.userRepliesByComment
          : {},
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return n.toLocaleString('en-US');
}

function InstagramWordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className ?? ''}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5 shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="igBrandGrad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="48%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="url(#igBrandGrad)" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.2" stroke="url(#igBrandGrad)" strokeWidth="2" />
        <circle cx="17.2" cy="6.8" r="1.25" fill="url(#igBrandGrad)" />
      </svg>
      <span className="font-semibold text-[16px] tracking-tight text-slate-900 dark:text-white hidden sm:inline">
        Instagram
      </span>
    </span>
  );
}

function VerifiedBadge({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <CheckCircle2
      className={`${className} text-sky-500 fill-sky-500/15 shrink-0 inline-block`}
      aria-label="Verified"
    />
  );
}

function IGAvatar({
  user,
  sizeClass = 'w-8 h-8',
  textClass = 'text-[11px]',
  ring = false,
}: {
  user: Pick<InstagramUser, 'displayName' | 'avatarUrl' | 'avatarColor' | 'initials'>;
  sizeClass?: string;
  textClass?: string;
  ring?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [user.avatarUrl]);

  const showImg = Boolean(user.avatarUrl) && !failed;
  const isNatalieAvatar = showImg && user.avatarUrl === NATALIE_AVATAR_RAW_PATH;
  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden shrink-0 flex items-center justify-center font-semibold text-white select-none ${
        isNatalieAvatar ? NATALIE_AVATAR_BG_CLASS : ''
      } ${
        ring ? 'ring-2 ring-slate-200 dark:ring-white/15 ring-offset-2 ring-offset-white dark:ring-offset-[#0b0d11]' : ''
      }`}
      style={isNatalieAvatar ? undefined : { backgroundColor: user.avatarColor }}
    >
      {showImg ? (
        <img
          src={assetUrl(user.avatarUrl!)}
          alt={user.displayName}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={isNatalieAvatar ? NATALIE_AVATAR_IMG_CLASS : 'w-full h-full object-cover object-top'}
        />
      ) : (
        <span className={textClass}>{user.initials}</span>
      )}
    </div>
  );
}

function renderTextWithMentions(
  text: string,
  onNavigateProfile: (username: string) => void,
): ReactNode[] {
  const parts = text.split(/(@[a-zA-Z0-9._]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('@') && part.length > 1) {
      const handle = part.slice(1).replace(/[.,!?]+$/, '');
      const trailing = part.slice(1 + handle.length);
      return (
        <span key={idx}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigateProfile(handle);
            }}
            className="text-[#00376b] dark:text-sky-400 hover:underline font-medium cursor-pointer"
          >
            @{handle}
          </button>
          {trailing}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function PostMediaTile({
  post,
  ownerName,
  commentCount,
  likeCount,
  onClick,
}: {
  post: InstagramPost;
  ownerName: string;
  commentCount: number;
  likeCount: number;
  onClick: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const thumbSrc = post.type === 'video' ? post.posterUrl ?? post.mediaUrl : post.mediaUrl;
  const posClass =
    post.gridObjectPosition === 'center'
      ? 'object-center'
      : post.gridObjectPosition === 'bottom'
        ? 'object-bottom'
        : post.gridObjectPosition === 'top' ||
            post.id === 'jeb-post-002' ||
            post.id === 'jeb-post-003'
          ? 'object-top'
          : 'object-center';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={post.caption || `Post from ${formatInstagramDate(post.date)}`}
      className="group relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-white/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer"
    >
      {!imgFailed && thumbSrc ? (
        <img
          src={assetUrl(thumbSrc)}
          alt={post.caption || `Post by ${ownerName}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.025] ${posClass}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-slate-500 p-3 text-center">
          <Film className="w-6 h-6" />
          <span className="text-[11px] font-medium">{formatInstagramDate(post.date)}</span>
        </div>
      )}

      {post.type === 'video' && (
        <span
          className="absolute top-2.5 right-2.5 w-6 h-6 rounded-md bg-black/55 backdrop-blur-sm flex items-center justify-center text-white"
          aria-hidden="true"
        >
          <Film className="w-3.5 h-3.5" />
        </span>
      )}

      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
        <div className="flex items-center gap-5 text-white text-[13.5px] font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="w-4 h-4 fill-white" />
            {formatCompactCount(likeCount)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 fill-white" />
            {commentCount.toLocaleString('en-US')}
          </span>
        </div>
      </div>
    </button>
  );
}

interface ReplyTarget {
  commentId: string;
  username: string;
}

interface InstagramAppProps {
  onProfileChange?: (username: string) => void;
  systemVolume?: number;
}

export function InstagramApp({ onProfileChange, systemVolume = 68 }: InstagramAppProps) {
  const [persisted, setPersisted] = useState<PersistedInstagramState>(loadPersistedState);
  const [profileHistory, setProfileHistory] = useState<string[]>([JEB_PROFILE.username]);
  const [profileHistoryIndex, setProfileHistoryIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [visibleCommentCount, setVisibleCommentCount] = useState(INITIAL_COMMENT_BATCH);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [commentInput, setCommentInput] = useState('');
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [videoError, setVideoError] = useState(false);
  const [modalImgError, setModalImgError] = useState(false);
  const [ravenScareActive, setRavenScareActive] = useState(false);
  const [hoveringRaven, setHoveringRaven] = useState(false);

  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const commentsScrollRef = useRef<HTMLDivElement | null>(null);
  const pageScrollRef = useRef<HTMLDivElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const ravenTimerRef = useRef<number | null>(null);
  const stopRavenAudioRef = useRef<(() => void) | null>(null);

  const currentUser = INSTAGRAM_USERS[CURRENT_IG_USER_ID];
  const activeUsername = profileHistory[profileHistoryIndex] ?? JEB_PROFILE.username;
  const activeProfile = useMemo(
    () => getInstagramProfile(activeUsername),
    [activeUsername],
  );
  const activeProfileUser = useMemo<Pick<InstagramUser, 'displayName' | 'avatarUrl' | 'avatarColor' | 'initials'>>(() => {
    const found = findInstagramUserByUsername(activeProfile.username);
    if (found) return found;
    return {
      displayName: activeProfile.displayName,
      avatarUrl: activeProfile.avatarUrl,
      avatarColor: '#475569',
      initials: activeProfile.username.slice(0, 2).toUpperCase(),
    };
  }, [activeProfile]);

  const isFollowingActive = Boolean(persisted.followingIds[activeProfile.userId]);
  const profilePosts = activeProfile.posts;

  useEffect(() => {
    onProfileChange?.(activeProfile.username);
  }, [activeProfile.username, onProfileChange]);

  useEffect(() => {
    try {
      localStorage.setItem(INSTAGRAM_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  const stopRavenScare = () => {
    if (ravenTimerRef.current !== null) {
      window.clearTimeout(ravenTimerRef.current);
      ravenTimerRef.current = null;
    }
    if (stopRavenAudioRef.current) {
      stopRavenAudioRef.current();
      stopRavenAudioRef.current = null;
    }
    const rootEl = document.getElementById('root');
    rootEl?.classList.remove('animate-raven-screen-shake');
    setRavenScareActive(false);
  };

  const triggerRavenScare = () => {
    if (ravenScareActive) return;
    setHoveringRaven(false);
    setRavenScareActive(true);
    const rootEl = document.getElementById('root');
    rootEl?.classList.add('animate-raven-screen-shake');

    stopRavenAudioRef.current = startRavenHorrorAudio(
      RAVEN_SCARE_DURATION_MS,
      systemVolume,
    );

    ravenTimerRef.current = window.setTimeout(() => {
      stopRavenScare();
    }, RAVEN_SCARE_DURATION_MS);
  };

  useEffect(() => {
    if (selectedPostId === RAMZY_BUSINESS_PARTNER_POST_ID) {
      const preload = new Image();
      preload.src = assetUrl(RAVEN_SCARE_IMAGE_PATH);
    } else if (ravenScareActive) {
      stopRavenScare();
    }
    setHoveringRaven(false);
  }, [selectedPostId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      stopRavenScare();
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2200);
  };

  const navigateToProfile = (rawUsername: string) => {
    const clean = rawUsername.replace(/^@/, '').trim();
    if (!clean) return;
    const resolved = findInstagramUserByUsername(clean)?.username ?? clean;

    setSelectedPostId(null);
    setReplyTarget(null);
    setCommentInput('');
    setActiveTab('posts');
    setSearchFocused(false);
    setSearchQuery('');

    if (resolved.toLowerCase() !== activeUsername.toLowerCase()) {
      setProfileHistory((prev) => [...prev.slice(0, profileHistoryIndex + 1), resolved]);
      setProfileHistoryIndex((idx) => idx + 1);
    }
    pageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goProfileBack = () => {
    if (profileHistoryIndex <= 0) return;
    setSelectedPostId(null);
    setReplyTarget(null);
    setCommentInput('');
    setActiveTab('posts');
    setProfileHistoryIndex((idx) => idx - 1);
    pageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goProfileForward = () => {
    if (profileHistoryIndex >= profileHistory.length - 1) return;
    setSelectedPostId(null);
    setReplyTarget(null);
    setCommentInput('');
    setActiveTab('posts');
    setProfileHistoryIndex((idx) => idx + 1);
    pageScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedIndex = useMemo(
    () => (selectedPostId ? profilePosts.findIndex((p) => p.id === selectedPostId) : -1),
    [selectedPostId, profilePosts],
  );
  const selectedPost = selectedIndex >= 0 ? profilePosts[selectedIndex] : null;

  const getMergedComments = (post: InstagramPost): InstagramComment[] => {
    const extra = persisted.userCommentsByPost[post.id] ?? [];
    return [...post.comments, ...extra];
  };

  const getMergedReplies = (comment: InstagramComment): InstagramReply[] => {
    const base = comment.replies ?? [];
    const extra = persisted.userRepliesByComment[comment.id] ?? [];
    return [...base, ...extra];
  };

  const getTotalCommentCount = (post: InstagramPost): number => {
    const merged = getMergedComments(post);
    return merged.reduce((sum, c) => sum + 1 + getMergedReplies(c).length, 0);
  };

  const getPostLikeCount = (post: InstagramPost): number =>
    post.likes + (persisted.likedPosts.includes(post.id) ? 1 : 0);

  const openPost = (postId: string) => {
    setSelectedPostId(postId);
    setVisibleCommentCount(INITIAL_COMMENT_BATCH);
    setExpandedReplies({});
    setReplyTarget(null);
    setCommentInput('');
    setVideoError(false);
    setModalImgError(false);
  };

  const closePost = () => {
    setSelectedPostId(null);
    setReplyTarget(null);
    setCommentInput('');
  };

  const goToAdjacentPost = (delta: -1 | 1) => {
    if (selectedIndex < 0) return;
    const nextIdx = selectedIndex + delta;
    if (nextIdx >= 0 && nextIdx < profilePosts.length) {
      openPost(profilePosts[nextIdx].id);
    }
  };

  useEffect(() => {
    if (!selectedPostId) return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        e.stopPropagation();
        closePost();
      } else if (!isTyping && e.key === 'ArrowLeft') {
        goToAdjacentPost(-1);
      } else if (!isTyping && e.key === 'ArrowRight') {
        goToAdjacentPost(1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const togglePostLike = (postId: string) => {
    setPersisted((prev) => {
      const exists = prev.likedPosts.includes(postId);
      return {
        ...prev,
        likedPosts: exists
          ? prev.likedPosts.filter((id) => id !== postId)
          : [...prev.likedPosts, postId],
      };
    });
  };

  const toggleBookmark = (postId: string) => {
    const alreadySaved = persisted.bookmarkedPosts.includes(postId);
    setPersisted((prev) => ({
      ...prev,
      bookmarkedPosts: alreadySaved
        ? prev.bookmarkedPosts.filter((id) => id !== postId)
        : [...prev.bookmarkedPosts, postId],
    }));
    showToast(alreadySaved ? 'Removed from saved' : 'Saved to collection');
  };

  const toggleCommentLike = (id: string) => {
    setPersisted((prev) => {
      const exists = prev.likedComments.includes(id);
      return {
        ...prev,
        likedComments: exists
          ? prev.likedComments.filter((item) => item !== id)
          : [...prev.likedComments, id],
      };
    });
  };

  const toggleFollow = (userId: string) => {
    setPersisted((prev) => ({
      ...prev,
      followingIds: {
        ...prev.followingIds,
        [userId]: !prev.followingIds[userId],
      },
    }));
  };

  const handleShare = async (postId?: string) => {
    const url = postId
      ? `https://www.instagram.com/p/${postId}/`
      : `https://www.instagram.com/${activeProfile.username}/`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard may be unavailable inside restricted iframes
    }
    showToast(postId ? 'Post link copied' : 'Profile link copied');
  };

  const handleSubmitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    const text = commentInput.trim();
    if (!text) return;

    if (replyTarget) {
      const newReply: InstagramReply = {
        id: `user-reply-${Date.now()}`,
        userId: CURRENT_IG_USER_ID,
        text,
        timestamp: 'Just now',
        likes: 0,
      };
      setPersisted((prev) => ({
        ...prev,
        userRepliesByComment: {
          ...prev.userRepliesByComment,
          [replyTarget.commentId]: [
            ...(prev.userRepliesByComment[replyTarget.commentId] ?? []),
            newReply,
          ],
        },
      }));
      setExpandedReplies((prev) => ({ ...prev, [replyTarget.commentId]: true }));
      setReplyTarget(null);
      setCommentInput('');
      return;
    }

    const newComment: InstagramComment = {
      id: `user-comment-${Date.now()}`,
      userId: CURRENT_IG_USER_ID,
      text,
      timestamp: 'Just now',
      likes: 0,
    };
    const nextTotal = getMergedComments(selectedPost).length + 1;
    setPersisted((prev) => ({
      ...prev,
      userCommentsByPost: {
        ...prev.userCommentsByPost,
        [selectedPost.id]: [...(prev.userCommentsByPost[selectedPost.id] ?? []), newComment],
      },
    }));
    setVisibleCommentCount((prev) => Math.max(prev, nextTotal));
    setCommentInput('');

    window.setTimeout(() => {
      if (commentsScrollRef.current) {
        commentsScrollRef.current.scrollTo({
          top: commentsScrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }
    }, 60);
  };

  const startReply = (commentId: string, username: string) => {
    setReplyTarget({ commentId, username });
    setCommentInput(`@${username} `);
    commentInputRef.current?.focus();
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^@/, '');
    const allUsers = Object.values(INSTAGRAM_USERS);
    const list = q
      ? allUsers.filter(
          (u) =>
            u.username.toLowerCase().includes(q) ||
            u.displayName.toLowerCase().includes(q),
        )
      : [INSTAGRAM_USERS.jeb, INSTAGRAM_USERS.ramzy, INSTAGRAM_USERS.crys, INSTAGRAM_USERS.kieran];

    return list.slice(0, 6);
  }, [searchQuery]);

  const savedCountOnProfile = useMemo(
    () => profilePosts.filter((p) => persisted.bookmarkedPosts.includes(p.id)).length,
    [profilePosts, persisted.bookmarkedPosts],
  );

  const displayedPosts = useMemo(() => {
    if (activeTab === 'saved') {
      return profilePosts.filter((p) => persisted.bookmarkedPosts.includes(p.id));
    }
    return profilePosts;
  }, [activeTab, profilePosts, persisted.bookmarkedPosts]);

  const activeComments = selectedPost ? getMergedComments(selectedPost) : [];
  const displayedComments = activeComments.slice(0, visibleCommentCount);
  const remainingComments = Math.max(0, activeComments.length - displayedComments.length);

  return (
    <div className="relative h-full w-full bg-white dark:bg-[#0b0d11] text-slate-900 dark:text-slate-100 overflow-hidden flex flex-col">
      {/* Sticky Instagram site header */}
      <header className="shrink-0 h-14 px-3 sm:px-6 border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0b0d11]/95 backdrop-blur-md flex items-center justify-between gap-3 z-20">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateToProfile(JEB_PROFILE.username)}
            className="shrink-0 cursor-pointer"
            title="Return to @jebby.whistles"
          >
            <InstagramWordmark />
          </button>

          <div className="flex items-center gap-0.5 ml-1">
            <button
              type="button"
              onClick={goProfileBack}
              disabled={profileHistoryIndex <= 0}
              aria-label="Previous profile"
              title="Back"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goProfileForward}
              disabled={profileHistoryIndex >= profileHistory.length - 1}
              aria-label="Next profile"
              title="Forward"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* User Search Bar with Dropdown */}
        <div ref={searchWrapRef} className="flex-1 max-w-[260px] relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search accounts"
            aria-label="Search Instagram accounts"
            className="w-full h-8 pl-8 pr-7 rounded-lg bg-slate-100 dark:bg-white/[0.07] text-[12.5px] outline-none placeholder:text-slate-400 focus:ring-1 focus:ring-slate-300 dark:focus:ring-white/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchFocused && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-white dark:bg-[#161a24] border border-slate-200 dark:border-white/12 shadow-xl py-1.5 z-40 max-h-[280px] overflow-y-auto os-scroll">
              {!searchQuery.trim() && (
                <p className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Suggested
                </p>
              )}
              {searchResults.length > 0 ? (
                searchResults.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => navigateToProfile(user.username)}
                    className="w-full px-3 py-2 flex items-center gap-2.5 text-left hover:bg-slate-100 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                  >
                    <IGAvatar user={user} sizeClass="w-8 h-8" textClass="text-[11px]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[12.5px] font-semibold truncate">
                        <span>{user.username}</span>
                        {user.verified && <VerifiedBadge className="w-3 h-3" />}
                      </div>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                        {user.displayName}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="px-3 py-3 text-[12px] text-center text-slate-400">
                  No accounts found
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateToProfile(JEB_PROFILE.username)}
            aria-label="Home (@jebby.whistles)"
            title="@jebby.whistles"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              activeProfile.username === JEB_PROFILE.username && activeTab === 'posts'
                ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-white/10'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8'
            }`}
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'saved' ? 'posts' : 'saved'))}
            aria-label="Saved posts"
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              activeTab === 'saved'
                ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-white/10'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${activeTab === 'saved' ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => navigateToProfile(currentUser.username)}
            className="pl-0.5 cursor-pointer"
            title={currentUser.displayName}
          >
            <IGAvatar user={currentUser} sizeClass="w-7 h-7" textClass="text-[10px]" />
          </button>
        </div>
      </header>

      {/* Scrollable Profile Body */}
      <div ref={pageScrollRef} className="flex-1 min-h-0 overflow-y-auto os-scroll">
        <div className="max-w-[900px] mx-auto px-4 sm:px-8 pt-7 sm:pt-10 pb-12">
          {/* Profile header */}
          <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-12 pb-8 sm:pb-10">
            <div className="shrink-0">
              <IGAvatar
                user={activeProfileUser}
                sizeClass="w-24 h-24 sm:w-36 sm:h-36"
                textClass="text-2xl"
                ring
              />
            </div>

            <div className="flex-1 min-w-0 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <h1 className="text-[20px] font-medium tracking-tight inline-flex items-center gap-1.5">
                  <span>{activeProfile.username}</span>
                  {activeProfile.verified && <VerifiedBadge className="w-4 h-4" />}
                </h1>

                {activeProfile.userId !== CURRENT_IG_USER_ID && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFollow(activeProfile.userId)}
                      className={`h-8 px-4 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isFollowingActive
                          ? 'bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white hover:bg-slate-300/70 dark:hover:bg-white/18'
                          : 'bg-[#0095f6] text-white hover:bg-[#1877f2]'
                      }`}
                    >
                      {isFollowingActive ? 'Following' : 'Follow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare()}
                      className="h-8 px-3.5 rounded-lg text-[13px] font-semibold whitespace-nowrap shrink-0 bg-slate-200/80 dark:bg-white/12 text-slate-900 dark:text-white hover:bg-slate-300/70 dark:hover:bg-white/18 transition-colors cursor-pointer"
                    >
                      Share profile
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-center sm:justify-start gap-7 text-[14.5px] tabular-nums">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {activeProfile.stats.posts}
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-400">posts</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {activeProfile.stats.followers}
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-400">followers</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {activeProfile.stats.following}
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-400">following</span>
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-[14px] font-semibold text-slate-900 dark:text-white">
                  {activeProfile.displayName}
                </p>
                {activeProfile.bio && (
                  <p className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {activeProfile.bio}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Profile content tabs */}
          <div className="border-t border-slate-200 dark:border-white/10 flex items-center justify-center gap-12">
            <button
              type="button"
              onClick={() => setActiveTab('posts')}
              className={`-mt-px pt-3.5 pb-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.1em] uppercase border-t transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'posts'
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              Posts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`-mt-px pt-3.5 pb-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.1em] uppercase border-t transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'saved'
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved
              {savedCountOnProfile > 0 && (
                <span className="tabular-nums opacity-75">({savedCountOnProfile})</span>
              )}
            </button>
          </div>

          {/* 3-Column Post Grid or Placeholder */}
          {activeProfile.isPlaceholder ? (
            <div className="py-20 text-center text-slate-500 dark:text-slate-400">
              <div className="w-14 h-14 mx-auto mb-3.5 rounded-full border-2 border-slate-300 dark:border-white/20 flex items-center justify-center">
                <Camera className="w-6 h-6 opacity-60" />
              </div>
              <p className="text-[16px] font-semibold text-slate-800 dark:text-slate-200">
                No Posts Yet
              </p>
              <p className="mt-1 text-[13px] max-w-[300px] mx-auto">
                @{activeProfile.username} hasn&apos;t shared any photos available offline yet.
              </p>
            </div>
          ) : displayedPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
              {displayedPosts.map((post) => (
                <PostMediaTile
                  key={post.id}
                  post={post}
                  ownerName={activeProfile.displayName}
                  likeCount={getPostLikeCount(post)}
                  commentCount={getTotalCommentCount(post)}
                  onClick={() => openPost(post.id)}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 dark:text-slate-400">
              <Bookmark className="w-9 h-9 mx-auto mb-3 opacity-45" />
              <p className="text-[14px] font-medium text-slate-700 dark:text-slate-300">
                No saved posts from @{activeProfile.username}
              </p>
              <p className="mt-1 text-[12.5px]">
                Bookmark posts while browsing to keep them here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Post Detail Modal (scoped inside browser viewport) */}
      {selectedPost && (
        <div
          className="absolute inset-0 z-30 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePost();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Post by ${activeProfile.displayName}`}
        >
          <button
            type="button"
            onClick={closePost}
            aria-label="Close post"
            className="absolute top-3 right-3 z-40 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {selectedIndex > 0 && (
            <button
              type="button"
              onClick={() => goToAdjacentPost(-1)}
              aria-label="Previous post"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-white/90 dark:bg-white/15 hover:bg-white dark:hover:bg-white/25 text-slate-900 dark:text-white items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {selectedIndex < profilePosts.length - 1 && (
            <button
              type="button"
              onClick={() => goToAdjacentPost(1)}
              aria-label="Next post"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-white/90 dark:bg-white/15 hover:bg-white dark:hover:bg-white/25 text-slate-900 dark:text-white items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          <div className="w-full max-w-[940px] h-full max-h-[660px] bg-white dark:bg-[#11141b] rounded-md sm:rounded-lg overflow-hidden shadow-2xl border border-slate-200/40 dark:border-white/10 flex flex-col md:flex-row">
            {/* Media pane */}
            <div className="relative bg-black flex items-center justify-center md:flex-1 min-h-[210px] max-h-[42%] md:max-h-none md:min-w-0 shrink-0 md:shrink">
              {selectedPost.type === 'video' ? (
                videoError ? (
                  <div className="px-6 text-center text-slate-300 space-y-2">
                    <Film className="w-9 h-9 mx-auto text-slate-400" />
                    <p className="text-[14px] font-medium text-white">Video unavailable</p>
                    <p className="text-[12px] text-slate-400">
                      Could not load this recording right now. Check your connection and try refreshing.
                    </p>
                  </div>
                ) : (
                  <video
                    key={selectedPost.id}
                    controls
                    playsInline
                    preload="metadata"
                    poster={selectedPost.posterUrl ? assetUrl(selectedPost.posterUrl) : undefined}
                    onError={() => setVideoError(true)}
                    className="w-full h-full max-h-full object-contain bg-black"
                  >
                    <source src={assetUrl(selectedPost.mediaUrl)} type="video/mp4" />
                  </video>
                )
              ) : modalImgError ? (
                <div className="px-6 text-center text-slate-400 space-y-2">
                  <Film className="w-8 h-8 mx-auto opacity-60" />
                  <p className="text-[13px]">Image could not be loaded</p>
                </div>
              ) : (
                <img
                  key={selectedPost.id}
                  src={assetUrl(
                    ravenScareActive && selectedPost.id === RAMZY_BUSINESS_PARTNER_POST_ID
                      ? RAVEN_SCARE_IMAGE_PATH
                      : selectedPost.mediaUrl,
                  )}
                  alt={selectedPost.caption || `Post by ${activeProfile.displayName}`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setModalImgError(true)}
                  onMouseMove={(e) => {
                    if (
                      selectedPost.id === RAMZY_BUSINESS_PARTNER_POST_ID &&
                      !ravenScareActive
                    ) {
                      setHoveringRaven(isPointOnRaven(e));
                    } else if (hoveringRaven) {
                      setHoveringRaven(false);
                    }
                  }}
                  onMouseLeave={() => {
                    if (hoveringRaven) setHoveringRaven(false);
                  }}
                  onClick={(e) => {
                    if (
                      selectedPost.id === RAMZY_BUSINESS_PARTNER_POST_ID &&
                      !ravenScareActive &&
                      isPointOnRaven(e)
                    ) {
                      e.stopPropagation();
                      triggerRavenScare();
                    }
                  }}
                  className={`w-full h-full max-h-full object-contain ${
                    hoveringRaven &&
                    selectedPost.id === RAMZY_BUSINESS_PARTNER_POST_ID &&
                    !ravenScareActive
                      ? 'cursor-pointer'
                      : ''
                  }`}
                />
              )}

              {/* Tagged accounts overlay chip */}
              {selectedPost.taggedUserIds && selectedPost.taggedUserIds.length > 0 && (
                <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
                  {selectedPost.taggedUserIds.map((id) => {
                    const tagged = INSTAGRAM_USERS[id];
                    if (!tagged) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => navigateToProfile(tagged.username)}
                        className="px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/90 text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <Tag className="w-3 h-3 opacity-80" />
                        @{tagged.username}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right panel: header + caption/comments + actions + composer */}
            <div className="w-full md:w-[360px] lg:w-[390px] flex-1 md:flex-none min-h-0 flex flex-col bg-white dark:bg-[#11141b] border-t md:border-t-0 md:border-l border-slate-200 dark:border-white/10">
              {/* Author header */}
              <div className="shrink-0 h-14 px-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigateToProfile(activeProfile.username)}
                  className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                >
                  <IGAvatar user={activeProfileUser} sizeClass="w-8 h-8" textClass="text-[11px]" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-[13.5px] font-semibold leading-tight truncate hover:underline">
                      <span>{activeProfile.username}</span>
                      {activeProfile.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                      {formatInstagramDate(selectedPost.date)}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFollow(activeProfile.userId)}
                  className={`text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isFollowingActive
                      ? 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      : 'text-[#0095f6] hover:text-[#1877f2]'
                  }`}
                >
                  {isFollowingActive ? 'Following' : 'Follow'}
                </button>
              </div>

              {/* Scrollable caption + comments */}
              <div
                ref={commentsScrollRef}
                className="flex-1 min-h-0 overflow-y-auto os-scroll px-4 py-3.5 space-y-4"
              >
                {selectedPost.caption.trim() !== '' && (
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => navigateToProfile(activeProfile.username)}
                      className="shrink-0 cursor-pointer"
                    >
                      <IGAvatar user={activeProfileUser} sizeClass="w-8 h-8" textClass="text-[11px]" />
                    </button>
                    <div className="flex-1 min-w-0 text-[13.5px] leading-snug">
                      <button
                        type="button"
                        onClick={() => navigateToProfile(activeProfile.username)}
                        className="font-semibold mr-1.5 hover:underline cursor-pointer"
                      >
                        {activeProfile.username}
                        {activeProfile.verified && <VerifiedBadge className="w-3 h-3 ml-1" />}
                      </button>
                      <span className="text-slate-800 dark:text-slate-200 break-words">
                        {renderTextWithMentions(selectedPost.caption, navigateToProfile)}
                      </span>
                      <div className="mt-1 text-[11.5px] text-slate-500 dark:text-slate-400">
                        {formatInstagramDate(selectedPost.date)}
                      </div>
                    </div>
                  </div>
                )}

                {displayedComments.map((comment) => {
                  const user = INSTAGRAM_USERS[comment.userId] ?? {
                    id: comment.userId,
                    username: comment.userId,
                    displayName: comment.userId,
                    avatarColor: '#475569',
                    initials: comment.userId.slice(0, 2).toUpperCase(),
                  };
                  const isLiked = persisted.likedComments.includes(comment.id);
                  const likeTotal = comment.likes + (isLiked ? 1 : 0);
                  const replies = getMergedReplies(comment);
                  const repliesOpen = Boolean(expandedReplies[comment.id]);

                  return (
                    <div key={comment.id} className="space-y-2.5">
                      <div className="flex items-start gap-3 group">
                        <button
                          type="button"
                          onClick={() => navigateToProfile(user.username)}
                          className="shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
                          aria-label={`View ${user.username}'s profile`}
                        >
                          <IGAvatar user={user} sizeClass="w-8 h-8" textClass="text-[11px]" />
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13.5px] leading-snug break-words">
                            <button
                              type="button"
                              onClick={() => navigateToProfile(user.username)}
                              className="font-semibold mr-1.5 hover:underline cursor-pointer"
                            >
                              {user.username}
                            </button>
                            <span className="text-slate-800 dark:text-slate-200">
                              {renderTextWithMentions(comment.text, navigateToProfile)}
                            </span>
                          </p>
                          <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-slate-500 dark:text-slate-400">
                            <span>{comment.timestamp}</span>
                            {likeTotal > 0 && (
                              <span className="font-medium tabular-nums">
                                {likeTotal.toLocaleString('en-US')}{' '}
                                {likeTotal === 1 ? 'like' : 'likes'}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => startReply(comment.id, user.username)}
                              className="font-semibold hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCommentLike(comment.id)}
                          aria-label={isLiked ? 'Unlike comment' : 'Like comment'}
                          className="mt-1 shrink-0 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked ? 'fill-rose-500 text-rose-500' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {replies.length > 0 && (
                        <div className="pl-11 space-y-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReplies((prev) => ({
                                ...prev,
                                [comment.id]: !prev[comment.id],
                              }))
                            }
                            className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                          >
                            <span className="w-5 h-px bg-slate-300 dark:bg-white/25 inline-block" />
                            {repliesOpen
                              ? 'Hide replies'
                              : `View replies (${replies.length})`}
                          </button>

                          {repliesOpen && (
                            <div className="space-y-2.5 pt-0.5">
                              {replies.map((reply) => {
                                const replyUser = INSTAGRAM_USERS[reply.userId] ?? {
                                  id: reply.userId,
                                  username: reply.userId,
                                  displayName: reply.userId,
                                  avatarColor: '#475569',
                                  initials: reply.userId.slice(0, 2).toUpperCase(),
                                };
                                const replyLiked = persisted.likedComments.includes(reply.id);
                                const replyLikeTotal = reply.likes + (replyLiked ? 1 : 0);

                                return (
                                  <div key={reply.id} className="flex items-start gap-2.5">
                                    <button
                                      type="button"
                                      onClick={() => navigateToProfile(replyUser.username)}
                                      className="shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
                                      aria-label={`View ${replyUser.username}'s profile`}
                                    >
                                      <IGAvatar
                                        user={replyUser}
                                        sizeClass="w-6 h-6"
                                        textClass="text-[9.5px]"
                                      />
                                    </button>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[13px] leading-snug break-words">
                                        <button
                                          type="button"
                                          onClick={() => navigateToProfile(replyUser.username)}
                                          className="font-semibold mr-1.5 hover:underline cursor-pointer"
                                        >
                                          {replyUser.username}
                                        </button>
                                        <span className="text-slate-800 dark:text-slate-200">
                                          {renderTextWithMentions(reply.text, navigateToProfile)}
                                        </span>
                                      </p>
                                      <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                                        <span>{reply.timestamp}</span>
                                        {replyLikeTotal > 0 && (
                                          <span className="font-medium tabular-nums">
                                            {replyLikeTotal.toLocaleString('en-US')}{' '}
                                            {replyLikeTotal === 1 ? 'like' : 'likes'}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => toggleCommentLike(reply.id)}
                                      aria-label={replyLiked ? 'Unlike reply' : 'Like reply'}
                                      className="mt-0.5 shrink-0 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                    >
                                      <Heart
                                        className={`w-3 h-3 ${
                                          replyLiked ? 'fill-rose-500 text-rose-500' : ''
                                        }`}
                                      />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {remainingComments > 0 && (
                  <div className="pt-1 pb-2 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCommentCount((prev) => prev + COMMENT_BATCH_STEP)
                      }
                      className="px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200/80 dark:hover:bg-white/14 transition-colors cursor-pointer"
                    >
                      Load more comments ({remainingComments} remaining)
                    </button>
                  </div>
                )}
              </div>

              {/* Action bar & likes summary */}
              <div className="shrink-0 border-t border-slate-200 dark:border-white/10 px-4 pt-2.5 pb-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => togglePostLike(selectedPost.id)}
                      aria-label={
                        persisted.likedPosts.includes(selectedPost.id) ? 'Unlike post' : 'Like post'
                      }
                      className="hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      <Heart
                        className={`w-5.5 h-5.5 ${
                          persisted.likedPosts.includes(selectedPost.id)
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => commentInputRef.current?.focus()}
                      aria-label="Comment on post"
                      className="hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      <MessageCircle className="w-5.5 h-5.5 text-slate-900 dark:text-slate-100" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(selectedPost.id)}
                      aria-label="Share post"
                      className="hover:opacity-70 transition-opacity cursor-pointer"
                    >
                      <Send className="w-5 h-5 text-slate-900 dark:text-slate-100" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(selectedPost.id)}
                    aria-label={
                      persisted.bookmarkedPosts.includes(selectedPost.id)
                        ? 'Remove bookmark'
                        : 'Save post'
                    }
                    className="hover:opacity-70 transition-opacity cursor-pointer"
                  >
                    <Bookmark
                      className={`w-5.5 h-5.5 ${
                        persisted.bookmarkedPosts.includes(selectedPost.id)
                          ? 'fill-slate-900 text-slate-900 dark:fill-white dark:text-white'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-2 text-[13px] font-semibold tabular-nums">
                  {getPostLikeCount(selectedPost).toLocaleString('en-US')} likes
                </div>
                <div className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {formatInstagramDate(selectedPost.date)}
                </div>
              </div>

              {/* Reply target bar */}
              {replyTarget && (
                <div className="shrink-0 px-4 py-1.5 bg-slate-50 dark:bg-white/[0.04] border-t border-slate-200/80 dark:border-white/8 flex items-center justify-between text-[12px] text-slate-600 dark:text-slate-300">
                  <span>
                    Replying to <span className="font-semibold">@{replyTarget.username}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTarget(null);
                      setCommentInput('');
                    }}
                    aria-label="Cancel reply"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Comment composer */}
              <form
                onSubmit={handleSubmitComment}
                className="shrink-0 border-t border-slate-200 dark:border-white/10 px-4 py-2.5 flex items-center gap-2.5"
              >
                <IGAvatar user={currentUser} sizeClass="w-7 h-7" textClass="text-[10px]" />
                <input
                  ref={commentInputRef}
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add a comment..."
                  aria-label="Add a comment"
                  className="flex-1 min-w-0 bg-transparent text-[13px] outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim()}
                  className="text-[13px] font-semibold text-[#0095f6] hover:text-[#1877f2] disabled:opacity-35 disabled:pointer-events-none whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Subtle in-app feedback toast */}
      {toast && (
        <div
          role="status"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-lg bg-slate-900/95 dark:bg-slate-100 text-white dark:text-slate-900 text-[12.5px] font-medium shadow-lg pointer-events-none whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {ravenScareActive && <RavenScareOverlay durationMs={RAVEN_SCARE_DURATION_MS} />}
    </div>
  );
}
