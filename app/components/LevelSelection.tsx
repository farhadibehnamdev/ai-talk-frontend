'use client';

import React from 'react';
import { ENGLISH_LEVELS } from '../lib/constants';
import type { EnglishLevel } from '../types';
import { CheckIcon } from './Icons';

interface LevelSelectionProps {
  selectedLevel: EnglishLevel | null;
  onSelectLevel: (level: EnglishLevel) => void;
  disabled?: boolean;
}

/**
 * LevelSelection component for choosing English proficiency level.
 *
 * Displays three options: Beginner, Intermediate, and Advanced.
 * Each option includes a description to help users choose appropriately.
 */
export function LevelSelection({
  selectedLevel,
  onSelectLevel,
  disabled = false,
}: LevelSelectionProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
        What is your English level?
      </h2>
      <p className="text-sm text-gray-500 mb-6 text-center">
        This helps the AI adjust to your skill level
      </p>

      <div className="space-y-3">
        {ENGLISH_LEVELS.map((level) => {
          const isSelected = selectedLevel === level.value;

          return (
            <button
              key={level.value}
              onClick={() => onSelectLevel(level.value)}
              disabled={disabled}
              className={`
                w-full p-4 rounded-xl border-2 text-left transition-all duration-200
                ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              `}
              aria-pressed={isSelected}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {level.value === 'beginner' && '🌱'}
                      {level.value === 'intermediate' && '🌿'}
                      {level.value === 'advanced' && '🌳'}
                    </span>
                    <span
                      className={`font-semibold text-lg ${
                        isSelected ? 'text-blue-700' : 'text-gray-800'
                      }`}
                    >
                      {level.label}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-sm ${
                      isSelected ? 'text-blue-600' : 'text-gray-500'
                    }`}
                  >
                    {level.description}
                  </p>
                </div>

                {/* Checkmark indicator */}
                <div
                  className={`
                    flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                    transition-all duration-200
                    ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-transparent'
                    }
                  `}
                >
                  <CheckIcon size={14} />
                </div>
              </div>

              {/* CEFR Reference */}
              <div className="mt-2">
                <span
                  className={`
                    inline-block px-2 py-0.5 rounded text-xs font-medium
                    ${
                      isSelected
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-500'
                    }
                  `}
                >
                  {level.value === 'beginner' && 'CEFR A1-A2'}
                  {level.value === 'intermediate' && 'CEFR B1-B2'}
                  {level.value === 'advanced' && 'CEFR C1-C2'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default LevelSelection;
