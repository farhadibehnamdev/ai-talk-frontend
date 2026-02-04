'use client';

import React from 'react';
import { SessionTimer } from './SessionTimer';
import { CloseIcon, ArrowLeftIcon } from './Icons';
import { cn } from '../lib/utils';
import { getScenarioById } from '../lib/constants';
import type { ConversationPhase, ScenarioId, EnglishLevel } from '../types';

interface HeaderProps {
  /** Current conversation phase */
  phase: ConversationPhase;
  /** Selected scenario ID */
  scenario: ScenarioId | null;
  /** Selected English level */
  level: EnglishLevel | null;
  /** Formatted timer string (MM:SS) */
  timerValue: string;
  /** Whether the timer is running */
  isTimerRunning: boolean;
  /** Callback when end conversation is clicked */
  onEndConversation: () => void;
  /** Callback when back button is clicked (during setup) */
  onBack?: () => void;
  /** Optional additional CSS classes */
  className?: string;
}

/**
 * Header component for the conversation screen.
 *
 * Features:
 * - App title/logo on the left
 * - Current scenario display (when in conversation)
 * - Session timer on the right (MM:SS format)
 * - End Conversation button
 * - Back button during setup phase
 * - Minimal, non-distracting design
 */
export function Header({
  phase,
  scenario,
  level,
  timerValue,
  isTimerRunning,
  onEndConversation,
  onBack,
  className,
}: HeaderProps) {
  const isInConversation = phase === 'active' || phase === 'responding' || phase === 'processing';
  const isSetup = phase === 'setup' || phase === 'ready';
  const selectedScenario = scenario ? getScenarioById(scenario) : null;

  /**
   * Get level badge color
   */
  const getLevelColor = (lvl: EnglishLevel | null): string => {
    switch (lvl) {
      case 'beginner':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'advanced':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <header
      className={cn(
        'flex items-center justify-between px-4 py-3',
        'bg-white border-b border-gray-100 shadow-sm',
        'sticky top-0 z-40',
        className
      )}
    >
      {/* Left section */}
      <div className="flex items-center gap-3">
        {/* Back button (during setup) */}
        {isSetup && onBack && (
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeftIcon size={20} className="text-gray-600" />
          </button>
        )}

        {/* App title */}
        <div className="flex items-center gap-2">
          <span className="text-xl">🗣️</span>
          <h1 className="text-lg font-semibold text-gray-800">
            AI Talk
          </h1>
        </div>

        {/* Scenario & Level badges (when in conversation) */}
        {isInConversation && (
          <div className="hidden sm:flex items-center gap-2 ml-4 pl-4 border-l border-gray-200">
            {/* Scenario badge */}
            {selectedScenario && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium border border-gray-200">
                <span>{selectedScenario.icon}</span>
                <span>{selectedScenario.title}</span>
              </span>
            )}

            {/* Level badge */}
            {level && (
              <span
                className={cn(
                  'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
                  getLevelColor(level)
                )}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Session timer (only during conversation) */}
        {isInConversation && (
          <SessionTimer
            time={timerValue}
            isRunning={isTimerRunning}
          />
        )}

        {/* End Conversation button (only during conversation) */}
        {isInConversation && (
          <button
            onClick={onEndConversation}
            className={cn(
              'inline-flex items-center gap-2 px-3 py-2 rounded-lg',
              'text-sm font-medium transition-all duration-200',
              'bg-red-50 text-red-600 border border-red-200',
              'hover:bg-red-100 hover:border-red-300',
              'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2'
            )}
            aria-label="End conversation"
          >
            <CloseIcon size={16} />
            <span className="hidden sm:inline">End</span>
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
