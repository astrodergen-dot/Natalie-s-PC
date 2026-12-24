import { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import type { TrashEntry } from '../../types/os';
import { FolderIcon } from '../OSIcons';

interface RecycleBinAppProps {
  items: TrashEntry[];
  onRestore: (trashId: string) => void;
  onPermanentDelete: (trashId: string) => void;
  onEmptyBin: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function RecycleBinApp({
  items,
  onRestore,
  onPermanentDelete,
  onEmptyBin,
}: RecycleBinAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#141923] text-slate-900 dark:text-slate-100">
      {/* Toolbar */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#181f2c]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (selected) {
                onRestore(selected.id);
                setSelectedId(null);
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium hover:bg-slate-200/75 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore</span>
          </button>

          <button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (selected) {
                onPermanentDelete(selected.id);
                setSelectedId(null);
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/12 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete permanently</span>
          </button>
        </div>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={() => setConfirmEmpty(true)}
          className="px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/14 hover:bg-slate-200/60 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap cursor-pointer"
        >
          Empty Recycle Bin
        </button>
      </div>

      {/* Inline confirm banner */}
      {confirmEmpty && (
        <div className="shrink-0 px-4 py-2.5 bg-red-50 dark:bg-red-950/40 border-b border-red-200/80 dark:border-red-500/25 flex items-center justify-between gap-3 text-[12.5px]">
          <span className="text-red-800 dark:text-red-200 font-medium">
            Permanently delete all {items.length} item{items.length === 1 ? '' : 's'}?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmEmpty(false)}
              className="px-2.5 py-1 rounded-md hover:bg-red-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onEmptyBin();
                setSelectedId(null);
                setConfirmEmpty(false);
              }}
              className="px-3 py-1 rounded-md bg-red-600 text-white font-medium hover:bg-red-700 cursor-pointer"
            >
              Delete all
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div
        onClick={() => setSelectedId(null)}
        className="flex-1 min-h-0 overflow-y-auto os-scroll p-3"
      >
        {items.length === 0 ? (
          <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center">
            <p className="text-[14.5px] font-medium text-slate-600 dark:text-slate-300">
              Recycle Bin is empty.
            </p>
            <p className="mt-1 text-[12.5px] text-slate-400 dark:text-slate-500">
              Deleted folders and files will appear here.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2 px-3">Name</th>
                <th className="py-2 px-3 hidden sm:table-cell">Original Location</th>
                <th className="py-2 px-3">Date Deleted</th>
                <th className="py-2 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((entry) => {
                const isSelected = selectedId === entry.id;
                return (
                  <tr
                    key={entry.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(entry.id);
                    }}
                    className={`border-b border-slate-100 dark:border-white/6 transition-colors ${
                      isSelected
                        ? 'bg-blue-500/12 dark:bg-blue-500/18'
                        : 'hover:bg-slate-100/80 dark:hover:bg-white/6'
                    }`}
                  >
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FolderIcon kind={entry.folderKind} className="w-5 h-5 shrink-0" />
                        <span className="font-medium truncate">{entry.name}</span>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-slate-500 dark:text-slate-400 truncate max-w-[200px] hidden sm:table-cell">
                      {entry.originalPath}
                    </td>
                    <td className="py-2 px-3 text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDate(entry.deletedAt)}
                    </td>
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRestore(entry.id);
                        }}
                        className="text-[12px] font-medium text-blue-600 dark:text-blue-400 hover:underline mr-3 cursor-pointer"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPermanentDelete(entry.id);
                        }}
                        className="text-[12px] font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="shrink-0 h-7 px-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#10151e] flex items-center text-[11.5px] text-slate-600 dark:text-slate-400 tabular-nums">
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </div>
    </div>
  );
}
