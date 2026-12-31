import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DARK_AUDIO_URL, FALLEN_VIDEO_URL } from '../../config/policeRecordsData';
import type { HiddenQuestionState } from '../../types/os';

interface HiddenQuestionViewProps {
  isTabActive: boolean;
  systemVolume: number;
  state: HiddenQuestionState;
  onUpdateState: (next: HiddenQuestionState) => void;
  onUnlockAllUsbVideos: () => void;
  onGoBack: () => void;
}

const MR_K_ANSWERS = new Set(['mr k', 'professor k', 'dr k', 'k']);
const KIERAN_ANSWERS = new Set(['kieran', 'krane', 'kieran krane']);
const XAVIER_ANSWERS = new Set(['xavier', 'montes', 'xavier montes']);
const MONTY_ANSWERS = new Set(['monty', 'montrovi', 'alpha']);
const DAVID_ANSWERS = new Set(['david', 'ashwood', 'david ashwood']);
const DEAN_ANSWERS = new Set(['dean']);
const FALLEN_ANSWERS = new Set(['fallen', 'seraphim', 'fallen seraphim']);
const JEB_ANSWERS = new Set(['jeb', 'whistleflare', 'jeb whistleflare']);

type AnswerEvaluation =
  | { kind: 'jeb-first' }
  | { kind: 'jeb-second' }
  | { kind: 'final'; text: string | null; tone: 'white' | 'purple' | 'video' };

function evaluateHiddenAnswer(rawInput: string, jebStarted: boolean): AnswerEvaluation {
  const normalized = rawInput.trim().toLowerCase().replace(/\s+/g, ' ');

  if (JEB_ANSWERS.has(normalized)) {
    return jebStarted ? { kind: 'jeb-second' } : { kind: 'jeb-first' };
  }
  if (FALLEN_ANSWERS.has(normalized)) {
    return { kind: 'final', text: null, tone: 'video' };
  }
  if (MR_K_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'inconvenient', tone: 'white' };
  }
  if (KIERAN_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'You died though', tone: 'white' };
  }
  if (XAVIER_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'He did not', tone: 'white' };
  }
  if (MONTY_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'I struck a deal', tone: 'purple' };
  }
  if (DAVID_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'He could never, he loved him', tone: 'white' };
  }
  if (DEAN_ANSWERS.has(normalized)) {
    return { kind: 'final', text: 'She restrained him...', tone: 'white' };
  }
  return { kind: 'final', text: 'You are not ready yet...', tone: 'white' };
}

export function HiddenQuestionView({
  isTabActive,
  systemVolume,
  state,
  onUpdateState,
  onUnlockAllUsbVideos,
  onGoBack,
}: HiddenQuestionViewProps) {
  const [answerDraft, setAnswerDraft] = useState('');
  const [videoEnded, setVideoEnded] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const gestureCleanupRef = useRef<(() => void) | null>(null);
  const videoGestureCleanupRef = useRef<(() => void) | null>(null);

  const isVideoMode = state.answered && state.responseTone === 'video';

  const getModerateVolume = useCallback(
    () => Math.max(0, Math.min(1, (systemVolume / 100) * 0.52)),
    [systemVolume],
  );

  const clearAudioGestureFallback = useCallback(() => {
    if (gestureCleanupRef.current) {
      gestureCleanupRef.current();
      gestureCleanupRef.current = null;
    }
  }, []);

  const clearVideoGestureFallback = useCallback(() => {
    if (videoGestureCleanupRef.current) {
      videoGestureCleanupRef.current();
      videoGestureCleanupRef.current = null;
    }
  }, []);

  const stopDarkAudio = useCallback(() => {
    clearAudioGestureFallback();
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore media pause/reset errors
    }
  }, [clearAudioGestureFallback]);

  const stopFallenVideo = useCallback(() => {
    clearVideoGestureFallback();
    const video = videoRef.current;
    if (!video) return;
    try {
      video.pause();
      video.currentTime = 0;
    } catch {
      // Ignore video pause/reset errors
    }
  }, [clearVideoGestureFallback]);

  // Create and tear down single Dark.mp3 audio instance
  useEffect(() => {
    const audio = new Audio();
    audio.src = DARK_AUDIO_URL;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = getModerateVolume();
    audioRef.current = audio;

    return () => {
      clearAudioGestureFallback();
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore teardown errors
      }
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep Dark.mp3 and fallen.mp4 volume synced with systemVolume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = getModerateVolume();
    }
    if (videoRef.current) {
      videoRef.current.volume = Math.max(0, Math.min(1, systemVolume / 100));
    }
  }, [getModerateVolume, systemVolume]);

  // Play Dark.mp3 while on this page and not playing fallen.mp4
  useEffect(() => {
    if (!isTabActive || isVideoMode) {
      stopDarkAudio();
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = getModerateVolume();
    audio.loop = true;

    const attempt = audio.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        clearAudioGestureFallback();
        const resumeOnGesture = () => {
          clearAudioGestureFallback();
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

    return () => {
      stopDarkAudio();
    };
  }, [isTabActive, isVideoMode, getModerateVolume, stopDarkAudio, clearAudioGestureFallback]);

  // Automatically play fallen.mp4 once with no visible controls when triggered
  useEffect(() => {
    if (!isVideoMode || !isTabActive) {
      stopFallenVideo();
      return;
    }
    setVideoEnded(false);
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, systemVolume / 100));
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek error before metadata loads
    }

    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => {
        clearVideoGestureFallback();
        const resumeVideo = () => {
          clearVideoGestureFallback();
          if (videoRef.current) {
            videoRef.current.play().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', resumeVideo, { once: true });
        window.addEventListener('keydown', resumeVideo, { once: true });
        videoGestureCleanupRef.current = () => {
          window.removeEventListener('pointerdown', resumeVideo);
          window.removeEventListener('keydown', resumeVideo);
        };
      });
    }

    return () => {
      stopFallenVideo();
    };
  }, [isVideoMode, isTabActive, systemVolume, stopFallenVideo, clearVideoGestureFallback]);

  // Clean up on tab switch or unmount
  useEffect(() => {
    return () => {
      stopDarkAudio();
      stopFallenVideo();
    };
  }, [stopDarkAudio, stopFallenVideo]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (state.answered) return;
    if (!answerDraft.trim()) return;

    const evaluation = evaluateHiddenAnswer(answerDraft, state.jebStarted);
    setAnswerDraft('');

    if (evaluation.kind === 'jeb-first') {
      onUpdateState({
        answered: false,
        jebStarted: true,
        jebCompleted: false,
        responseText: 'what did you say',
        responseTone: 'white',
      });
      return;
    }

    if (evaluation.kind === 'jeb-second') {
      onUpdateState({
        answered: true,
        jebStarted: true,
        jebCompleted: true,
        responseText: 'Come find me',
        responseTone: 'white',
      });
      onUnlockAllUsbVideos();
      return;
    }

    if (evaluation.tone === 'video') {
      stopDarkAudio();
    }

    onUpdateState({
      answered: true,
      jebStarted: state.jebStarted,
      jebCompleted: false,
      responseText: evaluation.text,
      responseTone: evaluation.tone,
    });
  };

  const handleGoBack = () => {
    stopDarkAudio();
    stopFallenVideo();
    onGoBack();
  };

  return (
    <div className="relative h-full w-full bg-black text-white flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Minimal Go Back button */}
      <button
        type="button"
        onClick={handleGoBack}
        className="absolute top-4 left-5 z-20 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-white/45 hover:text-white/90 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Go Back</span>
      </button>

      {isVideoMode ? (
        <div className="w-full h-full flex items-center justify-center bg-black">
          <video
            ref={videoRef}
            src={FALLEN_VIDEO_URL}
            playsInline
            preload="auto"
            onEnded={() => setVideoEnded(true)}
            className={`max-w-full max-h-full object-contain pointer-events-none transition-opacity duration-500 ${
              videoEnded ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </div>
      ) : state.answered ? (
        <div className="px-6 sm:px-12 max-w-[920px] text-center">
          <p
            className={`text-[30px] sm:text-[46px] md:text-[56px] font-bold tracking-tight leading-tight ${
              state.responseTone === 'purple' ? 'text-purple-400' : 'text-white'
            }`}
          >
            {state.responseText}
          </p>
        </div>
      ) : (
        <div className="px-6 sm:px-12 w-full max-w-[940px] flex flex-col items-center text-center gap-10">
          {state.jebStarted ? (
            <h1 className="text-[32px] sm:text-[48px] md:text-[58px] font-bold tracking-tight leading-tight text-white">
              what did you say
            </h1>
          ) : (
            <h1 className="text-[28px] sm:text-[42px] md:text-[52px] font-bold tracking-tight leading-[1.12] text-white">
              Answer me this. WHO killed them? Who killed Kieran and Jeb? You have ONE TRY
            </h1>
          )}

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[420px] flex flex-col items-center gap-5"
          >
            <input
              type="text"
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label="Enter answer"
              className="w-full bg-transparent border-b border-white/45 focus:border-white py-2.5 text-center text-[18px] sm:text-[20px] text-white placeholder:text-white/25 outline-none transition-colors"
            />
            <button
              type="submit"
              className="px-5 py-1.5 text-[12px] tracking-[0.2em] uppercase text-white/60 hover:text-white border border-white/25 hover:border-white/60 transition-colors cursor-pointer"
            >
              Submit
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
