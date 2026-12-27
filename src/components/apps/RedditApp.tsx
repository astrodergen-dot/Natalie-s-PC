import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  Bell,
  Bookmark,
  ChevronDown,
  Compass,
  Flame,
  Home,
  MessageSquare,
  MinusCircle,
  PlusCircle,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import {
  NATALIE_AVATAR_BG_CLASS,
  NATALIE_AVATAR_IMG_CLASS,
  NATALIE_AVATAR_RAW_PATH,
} from '../../data/defaults';
import {
  POPULAR_COMMUNITIES,
  REDDIT_COMMENTS,
  REDDIT_POST,
  REDDIT_STORAGE_KEY,
  REDDIT_URL,
  REDDIT_USERS,
  countRedditComments,
  formatRedditScore,
} from '../../config/redditData';
import type {
  RedditComment,
  RedditCommunity,
  RedditParagraphBlock,
  RedditUserSummary,
} from '../../config/redditData';

type SortMode = 'Best' | 'Top' | 'New' | 'Old';
type VoteValue = -1 | 0 | 1;

interface PersistedRedditState {
  postVote: VoteValue;
  commentVotes: Record<string, VoteValue>;
  savedPost: boolean;
  joinedSubreddits: string[];
  userTopComments: RedditComment[];
  userRepliesByParent: Record<string, RedditComment[]>;
}

const DEFAULT_PERSISTED_STATE: PersistedRedditState = {
  postVote: 0,
  commentVotes: {},
  savedPost: false,
  joinedSubreddits: [],
  userTopComments: [],
  userRepliesByParent: {},
};

function loadRedditState(): PersistedRedditState {
  try {
    const raw = localStorage.getItem(REDDIT_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedRedditState>;
    return {
      postVote: parsed.postVote === 1 || parsed.postVote === -1 ? parsed.postVote : 0,
      commentVotes:
        parsed.commentVotes && typeof parsed.commentVotes === 'object'
          ? parsed.commentVotes
          : {},
      savedPost: Boolean(parsed.savedPost),
      joinedSubreddits: Array.isArray(parsed.joinedSubreddits)
        ? parsed.joinedSubreddits
        : [],
      userTopComments: Array.isArray(parsed.userTopComments)
        ? parsed.userTopComments
        : [],
      userRepliesByParent:
        parsed.userRepliesByParent && typeof parsed.userRepliesByParent === 'object'
          ? parsed.userRepliesByParent
          : {},
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

/**
 * Safely renders inline **bold** segments and single line breaks without raw HTML injection.
 */
function renderInlineFormatting(text: string): ReactNode[] {
  const lines = text.split('\n');
  const nodes: ReactNode[] = [];

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) {
      nodes.push(<br key={`br-${lineIdx}`} />);
    }
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    parts.forEach((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        nodes.push(
          <strong key={`b-${lineIdx}-${partIdx}`} className="font-semibold text-[#F2F4F5]">
            {part.slice(2, -2)}
          </strong>,
        );
      } else if (part) {
        nodes.push(<span key={`t-${lineIdx}-${partIdx}`}>{part}</span>);
      }
    });
  });

  return nodes;
}

function renderBlocks(blocks: RedditParagraphBlock[]): ReactNode {
  return (
    <div className="space-y-3">
      {blocks.map((block, idx) =>
        block.type === 'list' ? (
          <ul key={idx} className="list-disc pl-5 space-y-1 text-[#D7DADC]">
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx}>{renderInlineFormatting(item)}</li>
            ))}
          </ul>
        ) : (
          <p key={idx} className="leading-[1.55] text-[#D7DADC]">
            {renderInlineFormatting(block.content)}
          </p>
        ),
      )}
    </div>
  );
}

function commentMatchesQuery(comment: RedditComment, q: string): boolean {
  const lower = q.toLowerCase();
  if (comment.author.toLowerCase().includes(lower)) return true;
  const textHit = comment.blocks.some((b) =>
    b.type === 'text'
      ? b.content.toLowerCase().includes(lower)
      : b.items.some((item) => item.toLowerCase().includes(lower)),
  );
  if (textHit) return true;
  return Boolean(comment.replies?.some((r) => commentMatchesQuery(r, lower)));
}

function countUserCommentsInTree(comments: RedditComment[], username: string): number {
  return comments.reduce((sum, c) => {
    const self = c.author === username ? 1 : 0;
    const nested = c.replies ? countUserCommentsInTree(c.replies, username) : 0;
    return sum + self + nested;
  }, 0);
}

function RedditLogoMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`${className} shrink-0`} aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#FF4500" />
      <path
        fill="#FFFFFF"
        d="M25.6 15.8c0-1.1-.9-2-2-2-.5 0-1 .2-1.4.6-1.4-1-3.3-1.6-5.4-1.7l.9-4.3 3 .6c0 .8.7 1.4 1.5 1.4.8 0 1.5-.7 1.5-1.5s-.7-1.5-1.5-1.5c-.6 0-1.1.4-1.3.9l-3.4-.7c-.2-.1-.5.1-.5.3l-1 4.8c-2.2.1-4.1.7-5.5 1.7-.4-.4-.9-.6-1.4-.6-1.1 0-2 .9-2 2 0 .8.5 1.5 1.2 1.8-.1.3-.1.6-.1.9 0 3.2 3.7 5.8 8.3 5.8s8.3-2.6 8.3-5.8c0-.3 0-.6-.1-.9.7-.3 1.2-1 1.2-1.8zm-13.4 1.9c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5-.7 1.5-1.5 1.5-1.5-.7-1.5-1.5zm7.9 3.6c-.9.9-2.7 1-4.1 1s-3.2-.1-4.1-1c-.2-.2-.2-.5 0-.7.2-.2.5-.2.7 0 .6.6 1.9.8 3.4.8s2.8-.2 3.4-.8c.2-.2.5-.2.7 0 .2.2.2.5 0 .7zm-.3-2.1c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z"
      />
    </svg>
  );
}

function SubredditAvatar({
  color,
  sizeClass = 'w-6 h-6',
  textClass = 'text-[11px]',
}: {
  color: string;
  sizeClass?: string;
  textClass?: string;
}) {
  return (
    <span
      className={`${sizeClass} rounded-full inline-flex items-center justify-center font-bold text-white shrink-0 select-none ${textClass}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      r/
    </span>
  );
}

function UserAvatar({
  username,
  isDeleted,
  sizeClass = 'w-7 h-7',
}: {
  username: string;
  isDeleted?: boolean;
  sizeClass?: string;
}) {
  if (isDeleted) {
    return (
      <span
        className={`${sizeClass} rounded-full bg-[#263034] text-[#7A878C] inline-flex items-center justify-center text-[10px] font-semibold shrink-0 select-none`}
        aria-hidden="true"
      >
        ×
      </span>
    );
  }
  if (username === 'natalie.velez') {
    return (
      <span
        className={`${sizeClass} rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center ${NATALIE_AVATAR_BG_CLASS}`}
      >
        <img
          src={assetUrl(NATALIE_AVATAR_RAW_PATH)}
          alt="u/natalie.velez"
          referrerPolicy="no-referrer"
          className={NATALIE_AVATAR_IMG_CLASS}
        />
      </span>
    );
  }
  const color = REDDIT_USERS[username]?.avatarColor ?? '#334155';
  const letter = username.charAt(0).toUpperCase();
  return (
    <span
      className={`${sizeClass} rounded-full inline-flex items-center justify-center text-[11px] font-bold text-white shrink-0 select-none`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

interface CommentNodeProps {
  comment: RedditComment;
  depth: number;
  commentVotes: Record<string, VoteValue>;
  collapsedIds: Record<string, boolean>;
  replyingToId: string | null;
  replyDraft: string;
  searchQuery: string;
  onToggleCollapse: (id: string) => void;
  onVote: (id: string, next: VoteValue) => void;
  onOpenReply: (id: string | null) => void;
  onChangeReplyDraft: (val: string) => void;
  onSubmitReply: (parentId: string) => void;
  onSelectUser: (username: string) => void;
  onShareComment: () => void;
}

function RedditCommentNode({
  comment,
  depth,
  commentVotes,
  collapsedIds,
  replyingToId,
  replyDraft,
  searchQuery,
  onToggleCollapse,
  onVote,
  onOpenReply,
  onChangeReplyDraft,
  onSubmitReply,
  onSelectUser,
  onShareComment,
}: CommentNodeProps) {
  const vote = commentVotes[comment.id] ?? 0;
  const isCollapsed = Boolean(collapsedIds[comment.id]);
  const replies = comment.replies ?? [];
  const totalChildren = replies.length > 0 ? countRedditComments(replies) : 0;
  const scoreDisplay = formatRedditScore(comment.points, comment.pointsLabel, vote);
  const showScoreText = scoreDisplay !== '';
  const queryLower = searchQuery.trim().toLowerCase();
  const isDirectMatch =
    queryLower !== '' &&
    (comment.author.toLowerCase().includes(queryLower) ||
      comment.blocks.some((b) =>
        b.type === 'text'
          ? b.content.toLowerCase().includes(queryLower)
          : b.items.some((item) => item.toLowerCase().includes(queryLower)),
      ));

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitReply(comment.id);
  };

  // Cap extreme left-padding slightly so deeply nested mobile/window views stay readable
  const indentClass = depth > 0 ? 'mt-3' : 'pt-4';

  return (
    <div className={indentClass}>
      {/* Collapsed state */}
      {isCollapsed ? (
        <button
          type="button"
          onClick={() => onToggleCollapse(comment.id)}
          className="flex items-center gap-2 py-1 px-1.5 -ml-1.5 rounded-md hover:bg-white/[0.05] text-[12px] text-[#8BA2AD] transition-colors cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 text-[#8BA2AD] shrink-0" />
          <UserAvatar username={comment.author} isDeleted={comment.isDeleted} sizeClass="w-5 h-5" />
          <span className="font-semibold text-[#C8D0D4]">
            {comment.isDeleted ? '[deleted]' : `u/${comment.author}`}
          </span>
          {comment.isOP && (
            <span className="text-[10.5px] font-bold text-[#6A9BFF]">OP</span>
          )}
          <span>·</span>
          <span>{comment.ageLabel}</span>
          {totalChildren > 0 && (
            <>
              <span>·</span>
              <span>
                {totalChildren} {totalChildren === 1 ? 'reply' : 'replies'}
              </span>
            </>
          )}
        </button>
      ) : (
        <div
          className={`flex gap-2.5 rounded-lg transition-colors ${
            isDirectMatch ? 'bg-amber-500/10 ring-1 ring-amber-400/25 p-2 -mx-2' : ''
          }`}
        >
          {/* Avatar + clickable vertical thread guide */}
          <div className="flex flex-col items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!comment.isDeleted) onSelectUser(comment.author);
              }}
              className={comment.isDeleted ? 'cursor-default' : 'cursor-pointer hover:opacity-85'}
              aria-label={comment.isDeleted ? 'Deleted user' : `View u/${comment.author}`}
            >
              <UserAvatar username={comment.author} isDeleted={comment.isDeleted} sizeClass="w-7 h-7" />
            </button>
            {replies.length > 0 && (
              <button
                type="button"
                onClick={() => onToggleCollapse(comment.id)}
                title="Collapse thread"
                aria-label="Collapse thread"
                className="group flex-1 w-5 mt-1.5 flex justify-center cursor-pointer"
              >
                <span className="w-px h-full bg-[#2A353A] group-hover:bg-[#7A929D] transition-colors" />
              </button>
            )}
          </div>

          {/* Comment header, body, actions, and nested replies */}
          <div className="flex-1 min-w-0">
            {/* Author header */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-tight min-h-[28px]">
              {comment.isDeleted ? (
                <span className="font-semibold text-[#8BA2AD]">[deleted]</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectUser(comment.author)}
                  className="font-semibold text-[#F2F4F5] hover:underline hover:text-white cursor-pointer"
                >
                  u/{comment.author}
                </button>
              )}
              {comment.isOP && (
                <span className="text-[11px] font-bold text-[#6A9BFF]">OP</span>
              )}
              {showScoreText && (
                <>
                  <span className="text-[#6F828B]">·</span>
                  <span
                    className={`tabular-nums font-medium ${
                      vote === 1
                        ? 'text-[#FF4500]'
                        : vote === -1
                          ? 'text-[#7193FF]'
                          : 'text-[#8BA2AD]'
                    }`}
                  >
                    {scoreDisplay} {scoreDisplay === '1' || scoreDisplay === '-1' ? 'point' : 'points'}
                  </span>
                </>
              )}
              <span className="text-[#6F828B]">·</span>
              <span className="text-[#8BA2AD]">{comment.ageLabel}</span>
            </div>

            {/* Body */}
            <div className="mt-1 text-[13.5px] break-words">
              {renderBlocks(comment.blocks)}
            </div>

            {/* Action bar */}
            <div className="mt-1.5 -ml-1.5 flex items-center gap-1 text-[12px] text-[#8BA2AD]">
              <div className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => onVote(comment.id, vote === 1 ? 0 : 1)}
                  aria-label="Upvote comment"
                  className={`p-1 rounded-full hover:bg-white/[0.08] transition-colors cursor-pointer ${
                    vote === 1 ? 'text-[#FF4500]' : 'hover:text-[#FF4500]'
                  }`}
                >
                  <ArrowBigUp className={`w-4 h-4 ${vote === 1 ? 'fill-current' : ''}`} />
                </button>
                <span
                  className={`text-[11.5px] font-semibold tabular-nums min-w-[18px] text-center ${
                    vote === 1
                      ? 'text-[#FF4500]'
                      : vote === -1
                        ? 'text-[#7193FF]'
                        : 'text-[#C8D0D4]'
                  }`}
                >
                  {showScoreText ? scoreDisplay : 'Vote'}
                </span>
                <button
                  type="button"
                  onClick={() => onVote(comment.id, vote === -1 ? 0 : -1)}
                  aria-label="Downvote comment"
                  className={`p-1 rounded-full hover:bg-white/[0.08] transition-colors cursor-pointer ${
                    vote === -1 ? 'text-[#7193FF]' : 'hover:text-[#7193FF]'
                  }`}
                >
                  <ArrowBigDown className={`w-4 h-4 ${vote === -1 ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenReply(replyingToId === comment.id ? null : comment.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-white/[0.08] hover:text-[#F2F4F5] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Reply
              </button>

              <button
                type="button"
                onClick={onShareComment}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-white/[0.08] hover:text-[#F2F4F5] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </button>

              {replies.length > 0 && (
                <button
                  type="button"
                  onClick={() => onToggleCollapse(comment.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-white/[0.08] hover:text-[#F2F4F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Collapse thread"
                >
                  <MinusCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Collapse</span>
                </button>
              )}
            </div>

            {/* Inline Reply Composer */}
            {replyingToId === comment.id && (
              <form
                onSubmit={handleReplySubmit}
                className="mt-2.5 rounded-xl border border-[#344248] bg-[#131F23] p-2.5 space-y-2"
              >
                <textarea
                  value={replyDraft}
                  onChange={(e) => onChangeReplyDraft(e.target.value)}
                  placeholder={`Reply to ${comment.isDeleted ? '[deleted]' : `u/${comment.author}`}...`}
                  rows={2}
                  autoFocus
                  className="w-full bg-transparent text-[13px] text-[#F2F4F5] placeholder:text-[#6F828B] outline-none resize-y"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenReply(null);
                      onChangeReplyDraft('');
                    }}
                    className="px-3 py-1 rounded-full text-[12px] font-semibold text-[#C8D0D4] hover:bg-white/[0.08] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!replyDraft.trim()}
                    className="px-3.5 py-1 rounded-full text-[12px] font-semibold bg-[#0079D3] hover:bg-[#1484D7] text-white disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  >
                    Comment
                  </button>
                </div>
              </form>
            )}

            {/* Nested replies */}
            {replies.length > 0 && (
              <div className={depth >= 5 ? 'pl-1' : ''}>
                {replies.map((reply) => (
                  <RedditCommentNode
                    key={reply.id}
                    comment={reply}
                    depth={depth + 1}
                    commentVotes={commentVotes}
                    collapsedIds={collapsedIds}
                    replyingToId={replyingToId}
                    replyDraft={replyDraft}
                    searchQuery={searchQuery}
                    onToggleCollapse={onToggleCollapse}
                    onVote={onVote}
                    onOpenReply={onOpenReply}
                    onChangeReplyDraft={onChangeReplyDraft}
                    onSubmitReply={onSubmitReply}
                    onSelectUser={onSelectUser}
                    onShareComment={onShareComment}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function mergeUserReplies(
  comment: RedditComment,
  userRepliesByParent: Record<string, RedditComment[]>,
): RedditComment {
  const baseReplies = (comment.replies ?? []).map((r) =>
    mergeUserReplies(r, userRepliesByParent),
  );
  const addedReplies = (userRepliesByParent[comment.id] ?? []).map((r) =>
    mergeUserReplies(r, userRepliesByParent),
  );
  const allReplies = [...baseReplies, ...addedReplies];
  return {
    ...comment,
    replies: allReplies.length > 0 ? allReplies : undefined,
  };
}

export function RedditApp() {
  const [persisted, setPersisted] = useState<PersistedRedditState>(loadRedditState);
  const [sortMode, setSortMode] = useState<SortMode>('Best');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [topCommentDraft, setTopCommentDraft] = useState('');
  const [topComposerFocused, setTopComposerFocused] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<RedditCommunity | null>(null);
  const [selectedUser, setSelectedUser] = useState<RedditUserSummary | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(REDDIT_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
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

  const mergedComments = useMemo(() => {
    const base = [...REDDIT_COMMENTS, ...persisted.userTopComments];
    return base.map((c) => mergeUserReplies(c, persisted.userRepliesByParent));
  }, [persisted.userTopComments, persisted.userRepliesByParent]);

  const totalComments = useMemo(
    () => countRedditComments(mergedComments),
    [mergedComments],
  );

  const sortedAndFilteredComments = useMemo(() => {
    const q = searchQuery.trim();
    const filtered = q
      ? mergedComments.filter((c) => commentMatchesQuery(c, q))
      : mergedComments;

    const list = [...filtered];
    if (sortMode === 'Top') {
      list.sort((a, b) => {
        const aScore = (a.points ?? 0) + (persisted.commentVotes[a.id] ?? 0);
        const bScore = (b.points ?? 0) + (persisted.commentVotes[b.id] ?? 0);
        return bScore - aScore;
      });
    } else if (sortMode === 'New') {
      list.sort((a, b) => b.orderIndex - a.orderIndex);
    } else if (sortMode === 'Old') {
      list.sort((a, b) => a.orderIndex - b.orderIndex);
    }
    // 'Best' preserves the exact natural thread ordering from the prompt.
    return list;
  }, [mergedComments, persisted.commentVotes, searchQuery, sortMode]);

  const handleTogglePostVote = (target: 1 | -1) => {
    setPersisted((prev) => ({
      ...prev,
      postVote: prev.postVote === target ? 0 : target,
    }));
  };

  const handleCommentVote = (id: string, next: VoteValue) => {
    setPersisted((prev) => ({
      ...prev,
      commentVotes: { ...prev.commentVotes, [id]: next },
    }));
  };

  const handleToggleSavePost = () => {
    const willSave = !persisted.savedPost;
    setPersisted((prev) => ({ ...prev, savedPost: willSave }));
    showToast(willSave ? 'Post saved' : 'Removed from saved');
  };

  const handleToggleJoin = (subredditName: string) => {
    const isJoined = persisted.joinedSubreddits.includes(subredditName);
    setPersisted((prev) => ({
      ...prev,
      joinedSubreddits: isJoined
        ? prev.joinedSubreddits.filter((n) => n !== subredditName)
        : [...prev.joinedSubreddits, subredditName],
    }));
    showToast(isJoined ? `Left ${subredditName}` : `Joined ${subredditName}`);
  };

  const handleShare = async (msg = 'Link copied to clipboard') => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(REDDIT_URL);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframes
    }
    showToast(msg);
  };

  const handleToggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmitTopComment = (e: FormEvent) => {
    e.preventDefault();
    const text = topCommentDraft.trim();
    if (!text) return;

    const newComment: RedditComment = {
      id: `user-top-${Date.now()}`,
      author: 'natalie.velez',
      points: 1,
      pointsLabel: '1',
      ageLabel: 'just now',
      orderIndex: 1000 + Date.now(),
      blocks: text.split(/\n\n+/).map((p) => ({ type: 'text', content: p })),
    };

    setPersisted((prev) => ({
      ...prev,
      userTopComments: [...prev.userTopComments, newComment],
      commentVotes: { ...prev.commentVotes, [newComment.id]: 1 },
    }));
    setTopCommentDraft('');
    setTopComposerFocused(false);
    showToast('Comment posted');
  };

  const handleSubmitReply = (parentId: string) => {
    const text = replyDraft.trim();
    if (!text) return;

    const newReply: RedditComment = {
      id: `user-reply-${Date.now()}`,
      author: 'natalie.velez',
      points: 1,
      pointsLabel: '1',
      ageLabel: 'just now',
      orderIndex: 1000 + Date.now(),
      blocks: text.split(/\n\n+/).map((p) => ({ type: 'text', content: p })),
    };

    setPersisted((prev) => ({
      ...prev,
      userRepliesByParent: {
        ...prev.userRepliesByParent,
        [parentId]: [...(prev.userRepliesByParent[parentId] ?? []), newReply],
      },
      commentVotes: { ...prev.commentVotes, [newReply.id]: 1 },
    }));
    setCollapsedIds((prev) => ({ ...prev, [parentId]: false }));
    setReplyingToId(null);
    setReplyDraft('');
    showToast('Reply posted');
  };

  const openUserProfile = (username: string) => {
    const profile = REDDIT_USERS[username] ?? {
      username,
      karma: '1.2k',
      cakeDay: 'May 14, 2120',
      bio: '',
      avatarColor: '#475569',
    };
    setSelectedCommunity(null);
    setSelectedUser(profile);
  };

  const openCommunity = (name: string) => {
    const found =
      POPULAR_COMMUNITIES.find((c) => c.name === name) ?? POPULAR_COMMUNITIES[0];
    setSelectedUser(null);
    setSelectedCommunity(found);
  };

  const postScoreText = formatRedditScore(
    REDDIT_POST.points,
    REDDIT_POST.pointsLabel,
    persisted.postVote,
  );
  const currentCommunity = POPULAR_COMMUNITIES[0];
  const isJoinedMain = persisted.joinedSubreddits.includes(REDDIT_POST.subreddit);

  return (
    <div className="relative h-full w-full bg-[#0B1416] text-[#F2F4F5] flex flex-col overflow-hidden">
      {/* Top Reddit Navigation Bar */}
      <header className="shrink-0 h-13 px-3 sm:px-4 bg-[#0B1416] border-b border-[#222E33] flex items-center justify-between gap-3 z-20">
        <button
          type="button"
          onClick={() => {
            setSelectedUser(null);
            setSelectedCommunity(null);
            setSearchQuery('');
            mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <RedditLogoMark className="w-7 h-7" />
          <span className="font-bold text-[19px] tracking-tight text-white hidden sm:inline">
            reddit
          </span>
        </button>

        {/* Search Bar */}
        <div className="flex-1 max-w-[520px] relative">
          <Search className="w-4 h-4 text-[#8BA2AD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in r/DoesAnybodyElse"
            aria-label="Search Reddit"
            className="w-full h-9 pl-10 pr-8 rounded-full bg-[#1A282D] hover:bg-[#223237] focus:bg-[#223237] text-[13px] text-[#F2F4F5] placeholder:text-[#8BA2AD] outline-none focus:ring-1 focus:ring-[#4C5F68] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8BA2AD] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right User Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => showToast('No new notifications')}
            aria-label="Notifications"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#C8D0D4] hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openUserProfile('natalie.velez')}
            aria-label="User profile"
            title="u/natalie.velez"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:ring-2 hover:ring-white/20 transition-all cursor-pointer"
          >
            <UserAvatar username="natalie.velez" sizeClass="w-7 h-7" />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Sidebar: Popular Communities */}
        <aside className="hidden md:flex flex-col w-[220px] shrink-0 border-r border-[#222E33] bg-[#0B1416] overflow-y-auto os-scroll px-2.5 py-3">
          <div className="space-y-0.5 pb-3 border-b border-[#222E33]">
            <button
              type="button"
              onClick={() => {
                setSelectedCommunity(null);
                setSelectedUser(null);
                mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium text-[#D7DADC] hover:bg-[#1A282D] transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4 text-[#8BA2AD]" />
              Home
            </button>
            <button
              type="button"
              onClick={() => showToast('Viewing popular thread')}
              className="w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium text-[#D7DADC] hover:bg-[#1A282D] transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4 text-[#8BA2AD]" />
              Popular
            </button>
            <button
              type="button"
              onClick={() => showToast('Explore feeds are offline')}
              className="w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium text-[#D7DADC] hover:bg-[#1A282D] transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#8BA2AD]" />
              Explore
            </button>
          </div>

          <div className="pt-3">
            <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A878C]">
              Communities
            </p>
            <div className="space-y-0.5">
              {POPULAR_COMMUNITIES.map((community) => {
                const active = community.name === REDDIT_POST.subreddit;
                return (
                  <button
                    key={community.name}
                    type="button"
                    onClick={() => openCommunity(community.name)}
                    className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-[12.5px] transition-colors cursor-pointer text-left ${
                      active
                        ? 'bg-[#1A282D] text-white font-semibold'
                        : 'text-[#D7DADC] hover:bg-[#162226]'
                    }`}
                  >
                    <SubredditAvatar color={community.iconColor} sizeClass="w-5.5 h-5.5" textClass="text-[9.5px]" />
                    <span className="truncate">{community.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Scrollable Post & Discussion Column */}
        <main
          ref={mainScrollRef}
          className="flex-1 min-w-0 min-h-0 overflow-y-auto os-scroll"
        >
          <div className="max-w-[740px] mx-auto px-4 sm:px-6 py-5 pb-16">
            {/* Post Card */}
            <article className="pb-5">
              {/* Subreddit / Author metadata */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => openCommunity(REDDIT_POST.subreddit)}
                    className="shrink-0 cursor-pointer"
                  >
                    <SubredditAvatar
                      color={currentCommunity.iconColor}
                      sizeClass="w-8 h-8"
                      textClass="text-[12px]"
                    />
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[12px] leading-tight">
                      <button
                        type="button"
                        onClick={() => openCommunity(REDDIT_POST.subreddit)}
                        className="font-bold text-[#F2F4F5] hover:underline cursor-pointer"
                      >
                        {REDDIT_POST.subreddit}
                      </button>
                      <span className="text-[#6F828B]">·</span>
                      <span className="text-[#8BA2AD]">{REDDIT_POST.ageLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openUserProfile(REDDIT_POST.author)}
                      className="text-[12px] text-[#8BA2AD] hover:text-[#F2F4F5] hover:underline cursor-pointer"
                    >
                      u/{REDDIT_POST.author}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleJoin(REDDIT_POST.subreddit)}
                  className={`h-7 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isJoinedMain
                      ? 'bg-[#1A282D] border border-[#3C4B52] text-[#F2F4F5] hover:bg-[#24343A]'
                      : 'bg-[#0079D3] hover:bg-[#1484D7] text-white'
                  }`}
                >
                  {isJoinedMain ? 'Joined' : 'Join'}
                </button>
              </div>

              {/* Post Title */}
              <h1 className="mt-3 text-[21px] sm:text-[23px] font-semibold leading-snug tracking-tight text-white">
                {REDDIT_POST.title}
              </h1>

              {/* Post Body */}
              <div className="mt-3.5 text-[14.5px]">
                {renderBlocks(REDDIT_POST.blocks)}
              </div>

              {/* Post Actions Bar */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                <div
                  className={`h-8 rounded-full inline-flex items-center px-1 gap-0.5 transition-colors ${
                    persisted.postVote === 1
                      ? 'bg-[#FF4500] text-white'
                      : persisted.postVote === -1
                        ? 'bg-[#6A5CFF] text-white'
                        : 'bg-[#1A282D] text-[#F2F4F5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePostVote(1)}
                    aria-label="Upvote post"
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/20 transition-colors cursor-pointer"
                  >
                    <ArrowBigUp
                      className={`w-4.5 h-4.5 ${persisted.postVote === 1 ? 'fill-current' : ''}`}
                    />
                  </button>
                  <span className="tabular-nums px-0.5">{postScoreText}</span>
                  <button
                    type="button"
                    onClick={() => handleTogglePostVote(-1)}
                    aria-label="Downvote post"
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/20 transition-colors cursor-pointer"
                  >
                    <ArrowBigDown
                      className={`w-4.5 h-4.5 ${persisted.postVote === -1 ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setTopComposerFocused(true)}
                  className="h-8 px-3 rounded-full bg-[#1A282D] hover:bg-[#24343A] text-[#F2F4F5] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="tabular-nums">{totalComments}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShare('Post link copied')}
                  className="h-8 px-3 rounded-full bg-[#1A282D] hover:bg-[#24343A] text-[#F2F4F5] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>

                <button
                  type="button"
                  onClick={handleToggleSavePost}
                  className={`h-8 px-3 rounded-full inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    persisted.savedPost
                      ? 'bg-[#283840] text-white'
                      : 'bg-[#1A282D] hover:bg-[#24343A] text-[#F2F4F5]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${persisted.savedPost ? 'fill-current' : ''}`}
                  />
                  {persisted.savedPost ? 'Saved' : 'Save'}
                </button>
              </div>
            </article>

            {/* New Top-Level Comment Composer */}
            <form
              onSubmit={handleSubmitTopComment}
              className={`rounded-2xl border transition-colors ${
                topComposerFocused
                  ? 'border-[#4C5F68] bg-[#131F23] p-3'
                  : 'border-[#2E3C42] bg-[#0B1416] px-4 py-2.5 hover:border-[#4C5F68]'
              }`}
            >
              {topComposerFocused ? (
                <>
                  <textarea
                    value={topCommentDraft}
                    onChange={(e) => setTopCommentDraft(e.target.value)}
                    placeholder="Join the conversation"
                    rows={3}
                    autoFocus
                    className="w-full bg-transparent text-[13.5px] text-[#F2F4F5] placeholder:text-[#7A878C] outline-none resize-y"
                  />
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTopCommentDraft('');
                        setTopComposerFocused(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-[#C8D0D4] hover:bg-white/[0.08] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!topCommentDraft.trim()}
                      className="px-4 py-1.5 rounded-full text-[12px] font-semibold bg-[#0079D3] hover:bg-[#1484D7] text-white disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      Comment
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setTopComposerFocused(true)}
                  className="w-full text-left text-[13.5px] text-[#8BA2AD] cursor-text"
                >
                  Join the conversation
                </button>
              )}
            </form>

            {/* Sort Bar */}
            <div className="mt-4 pb-2 flex items-center justify-between gap-3 border-b border-[#1D282C]">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="text-[#8BA2AD]">Sort by:</span>
                <div ref={sortMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setSortMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold text-[#F2F4F5] hover:bg-[#1A282D] transition-colors cursor-pointer"
                  >
                    {sortMode}
                    <ChevronDown className="w-3.5 h-3.5 text-[#8BA2AD]" />
                  </button>
                  {sortMenuOpen && (
                    <div className="absolute left-0 top-full mt-1 w-32 rounded-xl bg-[#1A282D] border border-[#2F3E44] shadow-xl py-1 z-30">
                      {(['Best', 'Top', 'New', 'Old'] as SortMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setSortMode(mode);
                            setSortMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-1.5 text-[12.5px] transition-colors cursor-pointer ${
                            sortMode === mode
                              ? 'bg-white/[0.08] font-semibold text-white'
                              : 'text-[#C8D0D4] hover:bg-white/[0.06]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {searchQuery.trim() && (
                <span className="text-[12px] text-[#8BA2AD]">
                  Filtering by &ldquo;{searchQuery.trim()}&rdquo; ({sortedAndFilteredComments.length}{' '}
                  {sortedAndFilteredComments.length === 1 ? 'thread' : 'threads'})
                </span>
              )}
            </div>

            {/* Comments Thread Tree */}
            <section aria-label="Comments" className="divide-y divide-[#172125]">
              {sortedAndFilteredComments.length > 0 ? (
                sortedAndFilteredComments.map((comment) => (
                  <div key={comment.id} className="pb-4">
                    <RedditCommentNode
                      comment={comment}
                      depth={0}
                      commentVotes={persisted.commentVotes}
                      collapsedIds={collapsedIds}
                      replyingToId={replyingToId}
                      replyDraft={replyDraft}
                      searchQuery={searchQuery}
                      onToggleCollapse={handleToggleCollapse}
                      onVote={handleCommentVote}
                      onOpenReply={(id) => {
                        setReplyingToId(id);
                        setReplyDraft('');
                      }}
                      onChangeReplyDraft={setReplyDraft}
                      onSubmitReply={handleSubmitReply}
                      onSelectUser={openUserProfile}
                      onShareComment={() => handleShare('Comment link copied')}
                    />
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-[#8BA2AD]">
                  <p className="text-[14px] font-medium text-[#D7DADC]">
                    No comments match &ldquo;{searchQuery.trim()}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mt-3 px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-[#1A282D] hover:bg-[#24343A] text-white cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </section>
          </div>
        </main>

        {/* Right Community Info Card */}
        <aside className="hidden xl:flex flex-col w-[264px] shrink-0 p-4 overflow-y-auto os-scroll">
          <div className="rounded-xl bg-[#131F23] border border-[#222E33] overflow-hidden">
            <div className="h-2.5 bg-[#FF4500]" />
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openCommunity(currentCommunity.name)}
                  className="font-bold text-[15px] text-white hover:underline cursor-pointer truncate"
                >
                  {currentCommunity.name}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleJoin(currentCommunity.name)}
                  className={`h-7 px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isJoinedMain
                      ? 'border border-[#3C4B52] text-[#F2F4F5] hover:bg-white/[0.06]'
                      : 'bg-[#0079D3] hover:bg-[#1484D7] text-white'
                  }`}
                >
                  {isJoinedMain ? 'Joined' : 'Join'}
                </button>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#9DB1BA]">
                {currentCommunity.description}
              </p>
              <div className="pt-2 border-t border-[#222E33] grid grid-cols-2 gap-2 text-[12px]">
                <div>
                  <div className="font-bold text-white tabular-nums">
                    {currentCommunity.members}
                  </div>
                  <div className="text-[#7A878C]">Members</div>
                </div>
                <div>
                  <div className="font-bold text-white tabular-nums flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    {currentCommunity.online}
                  </div>
                  <div className="text-[#7A878C]">Online</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#131F23] border border-[#222E33] p-4 space-y-2.5 text-[12px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A878C]">
              r/DoesAnybodyElse Rules
            </p>
            <ol className="space-y-1.5 text-[#9DB1BA] list-decimal pl-4">
              <li>Do not ask yes/no questions that aren&apos;t relatable habits or experiences.</li>
              <li>Be respectful toward other commenters.</li>
              <li>No spam or self-promotion.</li>
            </ol>
          </div>
        </aside>
      </div>

      {/* Subreddit Info Modal */}
      {selectedCommunity && (
        <div
          className="absolute inset-0 z-40 bg-black/65 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCommunity(null);
          }}
        >
          <div className="w-full max-w-[400px] rounded-2xl bg-[#131F23] border border-[#2C3A40] shadow-2xl overflow-hidden">
            <div className="h-3" style={{ backgroundColor: selectedCommunity.iconColor }} />
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SubredditAvatar
                    color={selectedCommunity.iconColor}
                    sizeClass="w-11 h-11"
                    textClass="text-[16px]"
                  />
                  <div>
                    <h2 className="text-[17px] font-bold text-white">
                      {selectedCommunity.name}
                    </h2>
                    <p className="text-[12px] text-[#8BA2AD] tabular-nums">
                      {selectedCommunity.members} members · {selectedCommunity.online} online
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCommunity(null)}
                  aria-label="Close community info"
                  className="text-[#8BA2AD] hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-[13px] leading-relaxed text-[#C8D0D4]">
                {selectedCommunity.description}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-[#222E33]">
                <span className="text-[11.5px] text-[#7A878C]">
                  {selectedCommunity.name === REDDIT_POST.subreddit
                    ? 'Currently viewing this community'
                    : 'Offline community preview'}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleJoin(selectedCommunity.name)}
                  className={`h-8 px-4 rounded-full text-[12px] font-semibold cursor-pointer ${
                    persisted.joinedSubreddits.includes(selectedCommunity.name)
                      ? 'border border-[#3C4B52] text-[#F2F4F5] hover:bg-white/[0.06]'
                      : 'bg-[#0079D3] hover:bg-[#1484D7] text-white'
                  }`}
                >
                  {persisted.joinedSubreddits.includes(selectedCommunity.name)
                    ? 'Joined'
                    : 'Join'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {selectedUser && (
        <div
          className="absolute inset-0 z-40 bg-black/65 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedUser(null);
          }}
        >
          <div className="w-full max-w-[360px] rounded-2xl bg-[#131F23] border border-[#2C3A40] shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar username={selectedUser.username} sizeClass="w-12 h-12" />
                <div>
                  <h2 className="text-[16px] font-bold text-white">
                    u/{selectedUser.username}
                  </h2>
                  <p className="text-[12px] text-[#8BA2AD]">
                    {selectedUser.karma} karma · Joined {selectedUser.cakeDay}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close profile"
                className="text-[#8BA2AD] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedUser.bio && (
              <p className="text-[13px] text-[#C8D0D4] leading-relaxed">{selectedUser.bio}</p>
            )}
            <div className="pt-3 border-t border-[#222E33] flex items-center justify-between text-[12px] text-[#8BA2AD]">
              <span>Comments in this thread</span>
              <span className="font-semibold text-white tabular-nums">
                {countUserCommentsInTree(mergedComments, selectedUser.username)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full bg-[#F2F4F5] text-[#0B1416] text-[12.5px] font-semibold shadow-lg pointer-events-none whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
