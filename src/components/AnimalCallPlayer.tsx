import { useEffect, useRef, useState } from 'react';
import { AudioLines, Loader2, Square, Volume2 } from 'lucide-react';
import { getAnimalAudio } from '../data/animalAudio';
import { stopSpeaking } from '../utils/soundAndSpeech';

interface AnimalCallPlayerProps {
  speciesId: string;
  speciesName: string;
  compact?: boolean;
}

/**
 * Clean, kid-friendly audio player for verified open-licensed (CC0 / CC BY / CC BY-SA)
 * wildlife recordings. Loads audio strictly on demand when clicked.
 */
export function AnimalCallPlayer({
  speciesId,
  speciesName,
  compact = false,
}: AnimalCallPlayerProps) {
  const record = getAnimalAudio(speciesId);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');

  useEffect(() => {
    setStatus('idle');
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, [speciesId]);

  if (!record) return null;

  const handleTogglePlay = async () => {
    if (status === 'playing' || status === 'loading') {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setStatus('idle');
      return;
    }

    stopSpeaking();
    try {
      setStatus('loading');
      if (!audioRef.current || audioRef.current.src !== record.audioUrl) {
        const audio = new Audio(record.audioUrl);
        audio.preload = 'none';
        audio.onended = () => setStatus('idle');
        audio.onerror = () => setStatus('error');
        audioRef.current = audio;
      }
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
      setStatus('playing');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div
      data-testid={`animal-call-player-${speciesId}`}
      className={`rounded-2xl border border-[#C6E3D2] bg-[#F2FAF5] flex flex-wrap items-center justify-between gap-2.5 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          data-testid="animal-call-play-btn"
          aria-pressed={status === 'playing'}
          aria-label={
            status === 'playing'
              ? `Stop ${speciesName} call`
              : `Play real ${speciesName} call (${record.callLabel})`
          }
          onClick={handleTogglePlay}
          className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
            status === 'playing'
              ? 'bg-[#14532D] text-white hover:bg-[#166534]'
              : 'bg-[#15803D] text-white hover:bg-[#166534] shadow-2xs'
          }`}
        >
          {status === 'loading' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
          ) : status === 'playing' ? (
            <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {status === 'playing'
              ? 'Stop call'
              : status === 'loading'
                ? 'Loading…'
                : 'Hear real call'}
          </span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
            <AudioLines
              className={`w-3.5 h-3.5 shrink-0 ${
                status === 'playing' ? 'text-[#16A34A] animate-pulse' : 'text-[#2D6A4F]'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{record.callLabel}</span>
          </div>
          <p className="text-[11px] text-[#3E6454] truncate">
            {status === 'error' ? (
              'Audio unavailable right now — try again when online.'
            ) : (
              <>
                Sound: {record.audioCredit} · {record.audioLicense}
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
