import { Desktop } from './components/Desktop';
import { LoginScreen } from './components/LoginScreen';
import { findWallpaperById } from './data/defaults';
import { useOSState } from './hooks/useOSState';

export default function App() {
  const os = useOSState();

  const activeWallpaper = findWallpaperById(os.settings.wallpaperId);

  if (!os.isUnlocked) {
    return <LoginScreen wallpaper={activeWallpaper} onUnlock={os.unlockSession} />;
  }

  return (
    <Desktop
      wallpaper={activeWallpaper}
      fsNodes={os.fsNodes}
      isUsbConnected={os.isUsbConnected}
      trash={os.trash}
      notes={os.notes}
      settings={os.settings}
      unlockedEarpieceTrackIds={os.unlockedEarpieceTrackIds}
      hiddenQuestionState={os.hiddenQuestionState}
      jebUnlockedUsbVideoIds={os.jebUnlockedUsbVideoIds}
      whatYouWantUsed={os.whatYouWantUsed}
      windows={os.windows}
      activeWindowId={os.activeWindowId}
      toasts={os.toasts}
      onLock={os.lockSession}
      onConnectUsb={os.connectUsb}
      onEjectUsb={os.ejectUsb}
      onOpenVideo={os.openVideo}
      onNotify={os.notify}
      onOpenApp={os.openApp}
      onFocusWindow={os.focusWindow}
      onCloseWindow={os.closeWindow}
      onMinimizeWindow={os.minimizeWindow}
      onToggleMaximizeWindow={os.toggleMaximizeWindow}
      onMoveWindow={os.moveWindow}
      onResizeWindow={os.resizeWindow}
      onToggleTaskbarWindow={os.toggleTaskbarWindow}
      onUpdateWindowTitle={os.updateWindowTitle}
      onCreateFolder={os.createFolder}
      onRenameNode={os.renameNode}
      onDeleteNode={os.deleteNodeToTrash}
      onRestoreTrash={os.restoreTrashEntry}
      onPermanentDeleteTrash={os.permanentlyDeleteTrashEntry}
      onEmptyRecycleBin={os.emptyRecycleBin}
      onCreateNote={os.createNote}
      onUpdateNote={os.updateNote}
      onDeleteNote={os.deleteNote}
      onUpdateSettings={os.updateSettings}
      onUnlockEarpieceTrack={os.unlockEarpieceTrack}
      onUpdateHiddenQuestionState={os.updateHiddenQuestionState}
      onUnlockAllJebUsbVideos={os.unlockAllJebUsbVideos}
      onMarkWhatYouWantUsed={os.markWhatYouWantUsed}
      onResetHiddenQuestion={os.resetHiddenQuestion}
      onRelockJebUsbVideos={os.relockJebUsbVideos}
      onResetOSData={os.resetOSData}
    />
  );
}
