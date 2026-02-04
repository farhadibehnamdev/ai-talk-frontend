'use client';

import React, { useState } from 'react';
import type { EnglishLevel, ScenarioId } from '../types';
import { LevelSelection } from './LevelSelection';
import { ScenarioSelection } from './ScenarioSelection';
import { ArrowRightIcon, ArrowLeftIcon, CheckIcon } from './Icons';
import { cn } from '../lib/utils';

interface SetupScreenProps {
  /** Currently selected English level */
  selectedLevel: EnglishLevel | null;
  /** Currently selected scenario */
  selectedScenario: ScenarioId | null;
  /** Callback when level is selected */
  onSelectLevel: (level: EnglishLevel) => void;
  /** Callback when scenario is selected */
  onSelectScenario: (scenario: ScenarioId) => void;
  /** Callback when setup is complete and user wants to start */
  onStart: () => void;
  /** Whether the start action is disabled (e.g., not connected) */
  isStartDisabled?: boolean;
  /** Loading state for the start button */
  isLoading?: boolean;
}

type SetupStep = 'level' | 'scenario';

/**
 * SetupScreen component for the pre-conversation setup flow.
 *
 * Features:
 * - Two-step setup: Level selection → Scenario selection
 * - Progress indicator
 * - Navigation between steps
 * - Start conversation button
 * - Smooth transitions between steps
 * - Mobile-friendly design
 */
export function SetupScreen({
  selectedLevel,
  selectedScenario,
  onSelectLevel,
  onSelectScenario,
  onStart,
  isStartDisabled = false,
  isLoading = false,
}: SetupScreenProps) {
  const [currentStep, setCurrentStep] = useState<SetupStep>('level');

  /**
   * Check if current step is complete
   */
  const isStepComplete = (step: SetupStep): boolean => {
    switch (step) {
      case 'level':
        return selectedLevel !== null;
      case 'scenario':
        return selectedScenario !== null;
      default:
        return false;
    }
  };

  /**
   * Handle continue to next step
   */
  const handleContinue = () => {
    if (currentStep === 'level' && selectedLevel) {
      setCurrentStep('scenario');
    }
  };

  /**
   * Handle back to previous step
   */
  const handleBack = () => {
    if (currentStep === 'scenario') {
      setCurrentStep('level');
    }
  };

  /**
   * Handle start conversation
   */
  const handleStart = () => {
    if (selectedLevel && selectedScenario && !isStartDisabled) {
      onStart();
    }
  };

  /**
   * Check if ready to start
   */
  const canStart = selectedLevel && selectedScenario && !isStartDisabled;

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-white to-gray-50">
      {/* Progress indicator */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center gap-3">
            {/* Step 1: Level */}
            <StepIndicator
              number={1}
              label="Level"
              isActive={currentStep === 'level'}
              isComplete={isStepComplete('level')}
              onClick={() => setCurrentStep('level')}
            />

            {/* Connector line */}
            <div
              className={cn(
                'flex-1 h-1 rounded-full max-w-[60px] transition-colors duration-300',
                isStepComplete('level') ? 'bg-blue-500' : 'bg-gray-200'
              )}
            />

            {/* Step 2: Scenario */}
            <StepIndicator
              number={2}
              label="Scenario"
              isActive={currentStep === 'scenario'}
              isComplete={isStepComplete('scenario')}
              onClick={() => isStepComplete('level') && setCurrentStep('scenario')}
              disabled={!isStepComplete('level')}
            />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <div
          className={cn(
            'transition-opacity duration-300',
            currentStep === 'level' ? 'opacity-100' : 'opacity-0 hidden'
          )}
        >
          <LevelSelection
            selectedLevel={selectedLevel}
            onSelectLevel={onSelectLevel}
          />
        </div>

        <div
          className={cn(
            'transition-opacity duration-300',
            currentStep === 'scenario' ? 'opacity-100' : 'opacity-0 hidden'
          )}
        >
          <ScenarioSelection
            selectedScenario={selectedScenario}
            onSelectScenario={onSelectScenario}
          />
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="px-4 py-4 bg-white border-t border-gray-100 shadow-lg">
        <div className="max-w-md mx-auto flex gap-3">
          {/* Back button (only on scenario step) */}
          {currentStep === 'scenario' && (
            <button
              onClick={handleBack}
              className={cn(
                'flex items-center justify-center gap-2 px-4 py-3 rounded-xl',
                'font-medium transition-all duration-200',
                'bg-gray-100 text-gray-700 border border-gray-200',
                'hover:bg-gray-200 hover:border-gray-300',
                'focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2'
              )}
            >
              <ArrowLeftIcon size={18} />
              <span>Back</span>
            </button>
          )}

          {/* Continue button (on level step) */}
          {currentStep === 'level' && (
            <button
              onClick={handleContinue}
              disabled={!isStepComplete('level')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl',
                'font-medium transition-all duration-200',
                isStepComplete('level')
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              )}
            >
              <span>Continue</span>
              <ArrowRightIcon size={18} />
            </button>
          )}

          {/* Start button (on scenario step) */}
          {currentStep === 'scenario' && (
            <button
              onClick={handleStart}
              disabled={!canStart || isLoading}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl',
                'font-medium transition-all duration-200',
                canStart && !isLoading
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed',
                'focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2'
              )}
            >
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Start Conversation</span>
                  <span className="text-lg">🎤</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Help text */}
        <p className="text-xs text-gray-400 text-center mt-3">
          {currentStep === 'level' && 'Select your English proficiency level'}
          {currentStep === 'scenario' && !canStart && 'Choose a scenario to practice'}
          {currentStep === 'scenario' && canStart && 'Ready to start your conversation!'}
        </p>
      </div>
    </div>
  );
}

/**
 * StepIndicator component for showing progress
 */
interface StepIndicatorProps {
  number: number;
  label: string;
  isActive: boolean;
  isComplete: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function StepIndicator({
  number,
  label,
  isActive,
  isComplete,
  onClick,
  disabled = false,
}: StepIndicatorProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex flex-col items-center gap-1 transition-all duration-200',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      )}
    >
      {/* Circle */}
      <div
        className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center',
          'font-semibold text-sm transition-all duration-300',
          'border-2',
          isComplete
            ? 'bg-blue-500 border-blue-500 text-white'
            : isActive
            ? 'bg-white border-blue-500 text-blue-500'
            : 'bg-gray-100 border-gray-200 text-gray-400'
        )}
      >
        {isComplete ? <CheckIcon size={18} /> : number}
      </div>

      {/* Label */}
      <span
        className={cn(
          'text-xs font-medium transition-colors duration-300',
          isActive || isComplete ? 'text-blue-600' : 'text-gray-400'
        )}
      >
        {label}
      </span>
    </button>
  );
}

export default SetupScreen;
