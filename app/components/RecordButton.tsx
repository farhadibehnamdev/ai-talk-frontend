"use client";

import React from "react";
import type { RecordingStatus, ConnectionStatus } from "../types";
import { MicrophoneIcon, StopIcon, LoaderIcon } from "./Icons";
import { cn } from "../lib/utils";

interface RecordButtonProps {
  recordingStatus: RecordingStatus;
  connectionStatus: ConnectionStatus;
  onStartRecording: () => void;
  onStopRecording: () => void;
  disabled?: boolean;
}

/**
 * RecordButton component for tap-to-talk voice recording.
 *
 * Features:
 * - Tap to start recording, tap again to stop (not hold)
 * - Large circular microphone button
 * - Animated pulsing/glowing effect while recording
 * - Wave ripple animations
 * - Different visual states: idle, recording, processing
 * - Accessible with proper ARIA labels
 */
export function RecordButton({
  recordingStatus,
  connectionStatus,
  onStartRecording,
  onStopRecording,
  disabled = false,
}: RecordButtonProps) {
  const isRecording = recordingStatus === "recording";
  const isProcessing = recordingStatus === "processing";
  const isConnected = connectionStatus === "connected";
  const isDisabled = disabled || !isConnected || isProcessing;

  /**
   * Handle button click - toggle recording
   */
  const handleClick = () => {
    if (isDisabled) return;

    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  /**
   * Get button label for accessibility
   */
  const getAriaLabel = (): string => {
    if (!isConnected) return "Connecting to server...";
    if (isProcessing) return "Processing your speech...";
    if (isRecording) return "Tap to stop recording";
    return "Tap to start speaking";
  };

  /**
   * Get status text to display
   */
  const getStatusText = (): string => {
    if (!isConnected) return "Connecting...";
    if (isProcessing) return "Processing...";
    if (isRecording) return "Listening... Tap to stop";
    return "Tap to speak";
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Status text */}
      <p
        className={cn(
          "text-sm font-medium transition-colors duration-200",
          isRecording ? "text-red-500" : "text-gray-500",
        )}
      >
        {getStatusText()}
      </p>

      {/* Button container with ripple effects */}
      <div className="relative">
        {/* Ripple waves when recording */}
        {isRecording && (
          <>
            <span className="absolute inset-0 rounded-full bg-red-400 opacity-20 animate-ping" />
            <span
              className="absolute inset-[-8px] rounded-full border-4 border-red-300 opacity-40 animate-ripple"
              style={{ animationDelay: "0s" }}
            />
            <span
              className="absolute inset-[-16px] rounded-full border-4 border-red-200 opacity-30 animate-ripple"
              style={{ animationDelay: "0.3s" }}
            />
            <span
              className="absolute inset-[-24px] rounded-full border-4 border-red-100 opacity-20 animate-ripple"
              style={{ animationDelay: "0.6s" }}
            />
          </>
        )}

        {/* Glow effect when recording */}
        {isRecording && (
          <div className="absolute inset-[-4px] rounded-full bg-red-500 opacity-30 blur-lg animate-pulse" />
        )}

        {/* Main button */}
        <button
          onClick={handleClick}
          disabled={isDisabled}
          aria-label={getAriaLabel()}
          aria-pressed={isRecording}
          className={cn(
            "relative z-10 w-20 h-20 rounded-full flex items-center justify-center",
            "transition-all duration-300 ease-out",
            "focus:outline-none focus:ring-4 focus:ring-offset-2",
            // Idle state
            !isRecording &&
              !isProcessing &&
              isConnected &&
              "bg-blue-500 hover:bg-blue-600 hover:scale-105 focus:ring-blue-300 shadow-lg hover:shadow-xl",
            // Recording state
            isRecording &&
              "bg-red-500 hover:bg-red-600 scale-110 focus:ring-red-300 shadow-xl",
            // Processing state
            isProcessing && "bg-gray-400 cursor-not-allowed shadow-md",
            // Disconnected/disabled state
            (!isConnected || disabled) &&
              !isProcessing &&
              "bg-gray-300 cursor-not-allowed shadow-md",
          )}
        >
          {/* Icon container with animations */}
          <div
            className={cn(
              "text-white transition-transform duration-200",
              isRecording && "animate-bounce-subtle",
            )}
          >
            {isProcessing ? (
              <LoaderIcon size={32} className="animate-spin" />
            ) : isRecording ? (
              <StopIcon size={32} />
            ) : (
              <MicrophoneIcon size={32} />
            )}
          </div>

          {/* Inner pulse effect when recording */}
          {isRecording && (
            <span className="absolute inset-2 rounded-full bg-white opacity-10 animate-pulse" />
          )}
        </button>
      </div>

      {/* Visual audio level indicator when recording */}
      {isRecording && (
        <div className="flex items-center justify-center gap-1 h-6">
          {[16, 20, 14, 22, 18].map((height, i) => (
            <span
              key={i}
              className="w-1 bg-red-500 rounded-full animate-soundWave"
              style={{
                animationDelay: `${i * 0.1}s`,
                height: `${height}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* Connection status indicator */}
      {!isConnected && (
        <div className="flex items-center gap-2 text-amber-600 text-xs">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span>Connecting to server...</span>
        </div>
      )}
    </div>
  );
}

export default RecordButton;
