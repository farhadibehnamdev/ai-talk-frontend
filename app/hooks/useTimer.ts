'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { formatTime } from '../lib/utils';
import type { UseTimerReturn } from '../types';

/**
 * Custom hook for managing a session timer.
 *
 * Features:
 * - Start, stop, and reset functionality
 * - Automatic formatting to MM:SS
 * - Cleanup on unmount
 *
 * @returns Timer state and controls
 */
export function useTimer(): UseTimerReturn {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Start the timer
   */
  const start = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  }, [isRunning]);

  /**
   * Stop the timer without resetting
   */
  const stop = useCallback(() => {
    if (!isRunning) return;

    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [isRunning]);

  /**
   * Reset the timer to zero and stop it
   */
  const reset = useCallback(() => {
    setIsRunning(false);
    setSeconds(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /**
   * Cleanup interval on unmount
   */
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  /**
   * Format seconds to MM:SS
   */
  const formatted = formatTime(seconds);

  return {
    seconds,
    formatted,
    isRunning,
    start,
    stop,
    reset,
  };
}

export default useTimer;
