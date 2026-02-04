"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AUDIO_CONFIG, STORAGE_KEYS } from "../lib/constants";
import { getStorageItem, setStorageItem } from "../lib/utils";
import type { UseAudioPlayerReturn } from "../types";

/**
 * Custom hook for managing audio playback.
 *
 * Features:
 * - Play audio from URLs
 * - Stop playback
 * - Volume control with persistence
 * - Mute/unmute with persistence
 * - Track currently playing message
 * - Auto cleanup on unmount
 *
 * @returns Audio player state and controls
 */
export function useAudioPlayer(): UseAudioPlayerReturn {
  // State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMessageId, setCurrentMessageId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() =>
    getStorageItem(STORAGE_KEYS.MUTED, false),
  );
  const [volume, setVolumeState] = useState<number>(() =>
    getStorageItem(STORAGE_KEYS.VOLUME, AUDIO_CONFIG.DEFAULT_VOLUME),
  );

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  /**
   * Initialize audio context and gain node
   */
  const initializeAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);
      gainNodeRef.current.gain.value = isMuted ? 0 : volume;
    }
    return audioContextRef.current;
  }, [isMuted, volume]);

  /**
   * Play audio from a URL
   */
  const play = useCallback(
    (audioUrl: string, messageId: string) => {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      // Create new audio element
      const audio = new Audio(audioUrl);
      audio.volume = isMuted ? 0 : volume;
      audioRef.current = audio;

      // Set up event listeners
      audio.onplay = () => {
        setIsPlaying(true);
        setCurrentMessageId(messageId);
      };

      audio.onended = () => {
        setIsPlaying(false);
        setCurrentMessageId(null);
      };

      audio.onerror = (e) => {
        console.error("Audio playback error:", e);
        setIsPlaying(false);
        setCurrentMessageId(null);
      };

      audio.onpause = () => {
        if (audio.currentTime >= audio.duration) {
          setIsPlaying(false);
          setCurrentMessageId(null);
        }
      };

      // Resume audio context if suspended (required by some browsers)
      if (audioContextRef.current?.state === "suspended") {
        audioContextRef.current.resume();
      }

      // Play the audio
      audio.play().catch((error) => {
        console.error("Failed to play audio:", error);
        setIsPlaying(false);
        setCurrentMessageId(null);
      });
    },
    [isMuted, volume],
  );

  /**
   * Stop current playback
   */
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentMessageId(null);
  }, []);

  /**
   * Toggle mute state
   */
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newMuted = !prev;
      setStorageItem(STORAGE_KEYS.MUTED, newMuted);

      // Update current audio element volume
      if (audioRef.current) {
        audioRef.current.volume = newMuted ? 0 : volume;
      }

      // Update gain node if using Web Audio API
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = newMuted ? 0 : volume;
      }

      return newMuted;
    });
  }, [volume]);

  /**
   * Set volume level (0-1)
   */
  const setVolume = useCallback(
    (newVolume: number) => {
      // Clamp volume between 0 and 1
      const clampedVolume = Math.max(
        AUDIO_CONFIG.MIN_VOLUME,
        Math.min(AUDIO_CONFIG.MAX_VOLUME, newVolume),
      );

      setVolumeState(clampedVolume);
      setStorageItem(STORAGE_KEYS.VOLUME, clampedVolume);

      // Update current audio element volume
      if (audioRef.current && !isMuted) {
        audioRef.current.volume = clampedVolume;
      }

      // Update gain node if using Web Audio API
      if (gainNodeRef.current && !isMuted) {
        gainNodeRef.current.gain.value = clampedVolume;
      }
    },
    [isMuted],
  );

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      // Stop playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      // Close audio context
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  /**
   * Initialize audio context on first interaction
   */
  useEffect(() => {
    const handleUserInteraction = () => {
      initializeAudioContext();
      // Remove listeners after first interaction
      document.removeEventListener("click", handleUserInteraction);
      document.removeEventListener("touchstart", handleUserInteraction);
    };

    document.addEventListener("click", handleUserInteraction);
    document.addEventListener("touchstart", handleUserInteraction);

    return () => {
      document.removeEventListener("click", handleUserInteraction);
      document.removeEventListener("touchstart", handleUserInteraction);
    };
  }, [initializeAudioContext]);

  return {
    isPlaying,
    currentMessageId,
    play,
    stop,
    toggleMute,
    isMuted,
    volume,
    setVolume,
  };
}

export default useAudioPlayer;
