import { useState, useRef, useCallback, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/**
 * Try to find the audio URL from a song object,
 * checking common field names your backend might use.
 */
function resolveAudioUrl(song) {
  if (!song) return null;

  // Check all common field names
  const candidates = [
    song.audioUrl,
    song.audio_url,
    song.url,
    song.fileUrl,
    song.file_url,
    song.filePath,
    song.file_path,
    song.audioPath,
    song.audio_path,
    song.path,
    song.src,
    song.songUrl,
    song.song_url,
  ];

  const raw = candidates.find((v) => typeof v === 'string' && v.trim().length > 0);

  if (!raw) {
    console.warn('⚠️ No audio URL found on song object. Available keys:', Object.keys(song));
    console.warn('Song data:', song);
    return null;
  }

  // If it's already a full URL, return as-is
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('blob:')) {
    return raw;
  }

  // If it starts with /api, it's an API-relative path
  if (raw.startsWith('/api')) {
    return `${API_BASE}${raw}`;
  }

  // If it starts with /, prepend the server base (without /api)
  if (raw.startsWith('/')) {
    return `${API_BASE}${raw}`;
  }

  // Otherwise, treat as relative to /api/
  return `${API_BASE}/api/${raw}`;
}

export function useAudio() {
  const audioRef = useRef(null);
  const volumeRef = useRef(0.7);
  const mutedRef = useRef(false);
  const playlistRef = useRef([]);
  const currentIndexRef = useRef(0);
  const modeRef = useRef('single');

  const [state, setState] = useState({
    isPlaying: false,
    volume: 0.7,
    isMuted: false,
    currentTrackName: '',
  });

  const updateState = useCallback((updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const getOrCreateAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'auto';
    }
    return audioRef.current;
  }, []);

  const playSingle = useCallback(
    (song) => {
      const url = resolveAudioUrl(song);
      if (!url) {
        updateState({ isPlaying: false, currentTrackName: '' });
        return;
      }

      const audio = getOrCreateAudio();
      modeRef.current = 'single';
      audio.loop = true;
      audio.onended = null;
      audio.src = url;
      audio.volume = mutedRef.current ? 0 : volumeRef.current;

      audio
        .play()
        .then(() => {
          updateState({ isPlaying: true, currentTrackName: song.songName || 'Unknown' });
        })
        .catch((err) => {
          console.error('❌ Audio play() failed:', err.message);
          console.error('   URL attempted:', url);
          updateState({ isPlaying: false, currentTrackName: song.songName || '' });
        });
    },
    [getOrCreateAudio, updateState]
  );

  const playAll = useCallback(
    (songs) => {
      if (!songs || songs.length === 0) return;

      const audio = getOrCreateAudio();
      modeRef.current = 'all';
      playlistRef.current = songs;
      currentIndexRef.current = 0;
      audio.loop = false;

      const startTrack = (index) => {
        const track = songs[index];
        const url = resolveAudioUrl(track);
        if (!url) {
          console.warn('Skipping track — no audio URL:', track);
          // Skip to next track
          const nextIdx = index + 1;
          if (nextIdx < songs.length) {
            currentIndexRef.current = nextIdx;
            startTrack(nextIdx);
          } else {
            updateState({ isPlaying: false, currentTrackName: '' });
          }
          return;
        }

        audio.src = url;
        audio.volume = mutedRef.current ? 0 : volumeRef.current;

        audio
          .play()
          .then(() => {
            updateState({ isPlaying: true, currentTrackName: track.songName || 'Unknown' });
          })
          .catch((err) => {
            console.error('❌ Audio play() failed:', err.message);
            console.error('   URL attempted:', url);
            updateState({ isPlaying: false, currentTrackName: '' });
          });
      };

      startTrack(0);

      audio.onended = () => {
        const nextIdx = currentIndexRef.current + 1;
        if (nextIdx < playlistRef.current.length) {
          currentIndexRef.current = nextIdx;
          startTrack(nextIdx);
        } else {
          updateState({ isPlaying: false, currentTrackName: '' });
        }
      };
    },
    [getOrCreateAudio, updateState]
  );

  const stopAll = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.onended = null;
    }
    updateState({ isPlaying: false, currentTrackName: '' });
  }, [updateState]);

  const toggleMute = useCallback(() => {
    const newMuted = !mutedRef.current;
    mutedRef.current = newMuted;
    if (audioRef.current) {
      audioRef.current.volume = newMuted ? 0 : volumeRef.current;
    }
    updateState({ isMuted: newMuted });
  }, [updateState]);

  const changeVolume = useCallback(
    (e) => {
      const val = parseFloat(e.target.value);
      volumeRef.current = val;
      if (audioRef.current && !mutedRef.current) {
        audioRef.current.volume = val;
      }
      updateState({ volume: val });
    },
    [updateState]
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    isPlaying: state.isPlaying,
    volume: state.volume,
    isMuted: state.isMuted,
    currentTrackName: state.currentTrackName,
    playSingle,
    playAll,
    stopAll,
    toggleMute,
    changeVolume,
  };
}