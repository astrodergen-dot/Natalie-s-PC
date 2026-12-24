import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { NoteItem } from '../../types/os';

interface NotesAppProps {
  notes: NoteItem[];
  onCreateNote: () => NoteItem;
  onUpdateNote: (id: string, patch: Partial<Pick<NoteItem, 'title' | 'content'>>) => void;
  onDeleteNote: (id: string) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function NotesApp({ notes, onCreateNote, onUpdateNote, onDeleteNote }: NotesAppProps) {
  const [activeId, setActiveId] = useState<string | null>(notes[0]?.id ?? null);

  useEffect(() => {
    if (notes.length === 0) {
      setActiveId(null);
    } else if (!activeId || !notes.some((n) => n.id === activeId)) {
      setActiveId(notes[0].id);
    }
  }, [notes, activeId]);

  const activeNote = notes.find((n) => n.id === activeId) ?? null;
  const wordCount = activeNote?.content.trim()
    ? activeNote.content.trim().split(/\s+/).length
    : 0;

  const handleNew = () => {
    const created = onCreateNote();
    setActiveId(created.id);
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#141923] text-slate-900 dark:text-slate-100">
      {/* Sidebar list */}
      <aside className="w-[210px] sm:w-[232px] shrink-0 border-r border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#10151e] flex flex-col">
        <div className="p-2.5 border-b border-slate-200/80 dark:border-white/8 flex items-center justify-between">
          <span className="text-[12.5px] font-semibold px-1">All Notes</span>
          <button
            type="button"
            onClick={handleNew}
            title="New note"
            aria-label="New note"
            className="w-7 h-7 rounded-md flex items-center justify-center bg-amber-400/25 text-amber-800 dark:text-amber-300 hover:bg-amber-400/40 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto os-scroll p-1.5 space-y-1">
          {notes.length === 0 ? (
            <p className="text-[12px] text-slate-500 dark:text-slate-400 px-2.5 py-6 text-center">
              No notes yet.
            </p>
          ) : (
            notes.map((note) => {
              const isSelected = note.id === activeId;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveId(note.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400/22 dark:bg-amber-400/18 text-slate-900 dark:text-white'
                      : 'hover:bg-slate-200/65 dark:hover:bg-white/7 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-[13px] font-semibold truncate">
                    {note.title.trim() || 'Untitled Note'}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums shrink-0">{formatShortDate(note.updatedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{note.content.trim() || 'Empty note'}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Editor */}
      <div className="flex-1 min-w-0 flex flex-col">
        {activeNote ? (
          <>
            <div className="shrink-0 px-5 pt-4 pb-2 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-white/8">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note title"
                className="flex-1 min-w-0 bg-transparent text-[19px] font-semibold tracking-tight outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => onDeleteNote(activeNote.id)}
                title="Delete note"
                aria-label="Delete note"
                className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/12 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <textarea
              value={activeNote.content}
              onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
              placeholder="Write something down..."
              spellCheck
              className="flex-1 w-full resize-none bg-transparent px-5 py-4 text-[14px] leading-relaxed outline-none os-scroll placeholder:text-slate-400"
            />

            <div className="shrink-0 h-8 px-5 border-t border-slate-100 dark:border-white/8 flex items-center justify-between text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · {activeNote.content.length} chars
              </span>
              <span>Saved locally</span>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-[14px] text-slate-500 dark:text-slate-400">
              Select a note or create a new one.
            </p>
            <button
              type="button"
              onClick={handleNew}
              className="mt-3 px-4 py-1.5 rounded-lg text-[13px] font-medium bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90 transition-opacity cursor-pointer"
            >
              New Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
