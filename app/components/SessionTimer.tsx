'use client';

import React from 'react';
import { ClockIcon } from './Icons';
import { cn } from '../lib/utils';

interface SessionTimerProps {
  /** Formatted time string (MM:SS) */
  time: string;
  /** Whether the timer is currently running */
  isRunning: boolean;
  /** Optional additional CSS classes */
  className?: string;
}

/**
 * SessionTimer component displays the elapsed conversation time.
 *
 * Features:
 * - Displays time in MM:SS format
 * - Clock icon with subtle animation when running
 * - Positioned in the top-right corner of the screen
 * - Minimal, non-distracting design
 * - Visual indicator when timer is active
 */
export function SessionTimer({
  time,
  isRunning,
  className,
}: SessionTimerProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full',
        'bg-white/80 backdrop-blur-sm border border-gray-200 shadow-sm',
        'transition-all duration-300',
        isRunning && 'border-green-200 bg-green-50/80',
        className
      )}
    >
      {/* Clock icon */}
      <ClockIcon
        size={16}
        className={cn(
          'transition-colors duration-300',
          isRunning ? 'text-green-600' : 'text-gray-400'
        )}
      />

      {/* Time display */}
      <span
        className={cn(
          'font-mono text-sm font-medium tabular-nums',
          'transition-colors duration-300',
          isRunning ? 'text-green-700' : 'text-gray-500'
        )}
      >
        {time}
      </span>

      {/* Active indicator dot */}
      {isRunning && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
      )}
    </div>
  );
}

/**
 * SessionTimerCompact - A more compact version for smaller spaces
 */
export function SessionTimerCompact({
  time,
  isRunning,
  className,
}: SessionTimerProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-1 rounded-md',
        'bg-gray-100 border border-gray-200',
        'transition-all duration-300',
        isRunning && 'bg-green-100 border-green-200',
        className
      )}
    >
      {/* Recording indicator */}
      {isRunning && (
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
      )}

      {/* Time display */}
      <span
        className={cn(
          'font-mono text-xs font-medium tabular-nums',
          isRunning ? 'text-green-700' : 'text-gray-500'
        )}
      >
        {time}
      </span>
    </div>
  );
}

export default SessionTimer;
