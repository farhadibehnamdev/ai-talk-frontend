'use client';

import React from 'react';
import type { ConversationFeedback, GrammarMistake } from '../types';
import { FEEDBACK_CONFIG } from '../lib/constants';
import { cn, getScoreColor, getScoreBgColor } from '../lib/utils';
import {
  CloseIcon,
  TrophyIcon,
  CheckIcon,
  AlertIcon,
  StarIcon,
  RefreshIcon,
} from './Icons';

interface FeedbackPanelProps {
  feedback: ConversationFeedback;
  isOpen: boolean;
  onClose: () => void;
  onNewConversation: () => void;
  sessionDuration?: string;
}

/**
 * FeedbackPanel component displays conversation analysis results.
 *
 * Features:
 * - Modal overlay with smooth animations
 * - Grammar score display (0-100) with visual indicator
 * - Overall/Final score display (0-100)
 * - List of grammar mistakes with corrections
 * - Strengths and suggestions
 * - Encouraging summary message
 * - Options to close or start new conversation
 */
export function FeedbackPanel({
  feedback,
  isOpen,
  onClose,
  onNewConversation,
  sessionDuration,
}: FeedbackPanelProps) {
  if (!isOpen) return null;

  const { grammar_score, final_score, mistakes, strengths, suggestions } = feedback;
  const encouragingMessage = FEEDBACK_CONFIG.getEncouragingMessage(final_score);
  const grammarLabel = FEEDBACK_CONFIG.getScoreLabel(grammar_score);
  const finalLabel = FEEDBACK_CONFIG.getScoreLabel(final_score);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fadeIn"
        onClick={onClose}
      />

      {/* Modal content */}
      <div
        className={cn(
          'relative w-full max-w-lg max-h-[90vh] overflow-y-auto',
          'bg-white rounded-2xl shadow-2xl',
          'animate-slideUp'
        )}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
          aria-label="Close feedback"
        >
          <CloseIcon size={20} className="text-gray-500" />
        </button>

        {/* Header with trophy */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 px-6 py-8 text-center text-white rounded-t-2xl">
          <div className="w-16 h-16 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
            <TrophyIcon size={32} className="text-yellow-300" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Great Practice!</h2>
          <p className="text-blue-100 text-sm">
            {sessionDuration && `Session duration: ${sessionDuration}`}
          </p>
        </div>

        {/* Scores section */}
        <div className="px-6 py-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Grammar Score */}
            <ScoreCard
              label="Grammar Score"
              score={grammar_score}
              sublabel={grammarLabel.label}
            />

            {/* Final Score */}
            <ScoreCard
              label="Overall Score"
              score={final_score}
              sublabel={finalLabel.label}
              isPrimary
            />
          </div>

          {/* Encouraging message */}
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-center text-amber-800 font-medium">
              {encouragingMessage}
            </p>
          </div>

          {/* Mistakes section */}
          {mistakes.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <AlertIcon size={18} className="text-orange-500" />
                Areas to Improve
              </h3>
              <div className="space-y-3">
                {mistakes.map((mistake, index) => (
                  <MistakeCard key={index} mistake={mistake} />
                ))}
              </div>
            </div>
          )}

          {/* No mistakes message */}
          {mistakes.length === 0 && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-center">
              <CheckIcon size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-green-700 font-medium">
                Excellent! No grammar mistakes detected!
              </p>
            </div>
          )}

          {/* Strengths section */}
          {strengths.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <StarIcon size={18} className="text-yellow-500" filled />
                Your Strengths
              </h3>
              <ul className="space-y-2">
                {strengths.map((strength, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700"
                  >
                    <CheckIcon size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Suggestions section */}
          {suggestions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                💡 Suggestions
              </h3>
              <ul className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-600"
                  >
                    <span className="text-blue-500">→</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl flex gap-3">
          <button
            onClick={onClose}
            className={cn(
              'flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-200',
              'bg-white border border-gray-200 text-gray-700',
              'hover:bg-gray-50 hover:border-gray-300'
            )}
          >
            Close
          </button>
          <button
            onClick={onNewConversation}
            className={cn(
              'flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-200',
              'bg-blue-500 text-white',
              'hover:bg-blue-600',
              'flex items-center justify-center gap-2'
            )}
          >
            <RefreshIcon size={18} />
            New Conversation
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * ScoreCard component for displaying individual scores
 */
interface ScoreCardProps {
  label: string;
  score: number;
  sublabel: string;
  isPrimary?: boolean;
}

function ScoreCard({ label, score, sublabel, isPrimary = false }: ScoreCardProps) {
  const scoreColor = getScoreColor(score);
  const scoreBgColor = getScoreBgColor(score);

  return (
    <div
      className={cn(
        'rounded-xl p-4 text-center border',
        isPrimary
          ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200'
          : 'bg-white border-gray-200'
      )}
    >
      <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
        {label}
      </p>
      <div className="relative inline-flex items-center justify-center">
        {/* Circular progress background */}
        <svg className="w-20 h-20 transform -rotate-90">
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className="text-gray-200"
          />
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            strokeDasharray={`${(score / 100) * 226} 226`}
            strokeLinecap="round"
            className={cn(
              'transition-all duration-1000 ease-out',
              score >= 90 && 'text-green-500',
              score >= 75 && score < 90 && 'text-blue-500',
              score >= 60 && score < 75 && 'text-yellow-500',
              score < 60 && 'text-orange-500'
            )}
          />
        </svg>
        {/* Score number */}
        <span
          className={cn(
            'absolute text-2xl font-bold',
            scoreColor
          )}
        >
          {score}
        </span>
      </div>
      <p
        className={cn(
          'mt-2 text-sm font-medium',
          scoreColor
        )}
      >
        {sublabel}
      </p>
    </div>
  );
}

/**
 * MistakeCard component for displaying individual mistakes
 */
interface MistakeCardProps {
  mistake: GrammarMistake;
}

function MistakeCard({ mistake }: MistakeCardProps) {
  return (
    <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
      <div className="flex items-start gap-3">
        {/* Correction indicator */}
        <div className="flex-shrink-0 mt-1">
          <span className="text-lg">❌</span>
        </div>

        <div className="flex-1 min-w-0">
          {/* Original (wrong) */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-600 line-through font-medium">
              {mistake.original}
            </span>
            <span className="text-gray-400">→</span>
            <span className="text-green-600 font-medium">
              {mistake.correction}
            </span>
          </div>

          {/* Explanation */}
          {mistake.explanation && (
            <p className="text-sm text-gray-600 bg-white/60 rounded-lg px-3 py-2">
              💡 {mistake.explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default FeedbackPanel;
