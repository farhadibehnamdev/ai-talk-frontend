'use client';

import React from 'react';
import { SCENARIOS } from '../lib/constants';
import type { ScenarioId } from '../types';
import { CheckIcon } from './Icons';

interface ScenarioSelectionProps {
  selectedScenario: ScenarioId | null;
  onSelectScenario: (scenario: ScenarioId) => void;
  disabled?: boolean;
}

/**
 * ScenarioSelection component for choosing a conversation scenario.
 *
 * Displays a grid of scenario options including:
 * - Open Conversation (free topic)
 * - Restaurant
 * - Job Interview
 * - Casual Small Talk
 * - Travel & Directions
 * - Shopping
 * - Doctor's Visit
 * - Hotel Check-in
 */
export function ScenarioSelection({
  selectedScenario,
  onSelectScenario,
  disabled = false,
}: ScenarioSelectionProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
        Choose a conversation scenario
      </h2>
      <p className="text-sm text-gray-500 mb-6 text-center">
        Practice English in different real-life situations
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {SCENARIOS.map((scenario) => {
          const isSelected = selectedScenario === scenario.id;

          return (
            <button
              key={scenario.id}
              onClick={() => onSelectScenario(scenario.id)}
              disabled={disabled}
              className={`
                relative p-4 rounded-xl border-2 text-center transition-all duration-200
                flex flex-col items-center justify-center min-h-[120px]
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
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center">
                  <CheckIcon size={12} />
                </div>
              )}

              {/* Scenario icon */}
              <span className="text-3xl mb-2" role="img" aria-label={scenario.title}>
                {scenario.icon}
              </span>

              {/* Scenario title */}
              <span
                className={`font-medium text-sm leading-tight ${
                  isSelected ? 'text-blue-700' : 'text-gray-800'
                }`}
              >
                {scenario.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected scenario description */}
      {selectedScenario && (
        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">
              {SCENARIOS.find((s) => s.id === selectedScenario)?.icon}
            </span>
            <div>
              <h3 className="font-semibold text-gray-800">
                {SCENARIOS.find((s) => s.id === selectedScenario)?.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {SCENARIOS.find((s) => s.id === selectedScenario)?.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tip for open conversation */}
      {selectedScenario === 'open' && (
        <p className="mt-4 text-xs text-gray-500 text-center">
          💡 Tip: In open conversation, you can talk about anything - movies, hobbies, current events, or ask grammar questions!
        </p>
      )}
    </div>
  );
}

export default ScenarioSelection;
