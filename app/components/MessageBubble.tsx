'use client';

import React, { useCallback } from 'react';
import type { Message } from '../types';
import { formatTimestamp, cn } from '../lib/utils';
import { PlayIcon, PauseIcon, BotIcon, UserIcon, LoaderIcon } from './Icons';

interface MessageBubbleProps {
  message: Message;
  isPlaying?: boolean;
  onPlayAudio?: (audioUrl: string, messageId: string) => void;
  onStopAudio?: () => void;
}

/**
 * MessageBubble component for displaying chat messages.
 *
 * Features:
 * - Different styles for user (blue) and AI (gray/white) messages
 * - Streaming text indicator for AI responses
 * - Audio replay button for AI messages with audio
 * - Timestamp display
 * - Smooth animations
 */
export function MessageBubble({
  message,
  isPlaying = false,
  onPlayAudio,
  onStopAudio,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const hasAudio = !!message.audioUrl;
  const isCurrentlyPlaying = isPlaying;

  /**
   * Handle audio play/pause toggle
   */
  const handleAudioToggle = useCallback(() => {
    if (!message.audioUrl) return;

    if (isCurrentlyPlaying) {
      onStopAudio?.();
    } else {
      onPlayAudio?.(message.audioUrl, message.id);
    }
  }, [message.audioUrl, message.id, isCurrentlyPlaying, onPlayAudio, onStopAudio]);

  return (
    <div
      className={cn(
        'flex w-full mb-4 animate-fadeIn',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'flex items-end gap-2 max-w-[85%] sm:max-w-[75%]',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        {/* Avatar */}
        <div
          className={cn(
            'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
            isUser ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
          )}
        >
          {isUser ? <UserIcon size={16} /> : <BotIcon size={16} />}
        </div>

        {/* Message content */}
        <div className="flex flex-col">
          {/* Bubble */}
          <div
            className={cn(
              'px-4 py-3 rounded-2xl shadow-sm',
              isUser
                ? 'bg-blue-500 text-white rounded-br-md'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'
            )}
          >
            {/* Message text */}
            <p className="text-sm sm:text-base whitespace-pre-wrap break-words leading-relaxed">
              {message.content}
              {/* Streaming cursor */}
              {message.isStreaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse rounded-sm" />
              )}
            </p>

            {/* Audio controls for AI messages */}
            {isAssistant && hasAudio && !message.isStreaming && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={handleAudioToggle}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                    isCurrentlyPlaying
                      ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {isCurrentlyPlaying ? (
                    <>
                      <PauseIcon size={14} />
                      <span>Pause</span>
                      {/* Audio wave animation */}
                      <div className="flex items-center gap-0.5 ml-1">
                        <span className="w-0.5 h-3 bg-blue-500 rounded-full animate-soundWave1" />
                        <span className="w-0.5 h-4 bg-blue-500 rounded-full animate-soundWave2" />
                        <span className="w-0.5 h-2 bg-blue-500 rounded-full animate-soundWave3" />
                      </div>
                    </>
                  ) : (
                    <>
                      <PlayIcon size={14} />
                      <span>Replay</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Loading indicator while waiting for audio */}
            {isAssistant && message.isStreaming && (
              <div className="mt-2 flex items-center gap-2 text-gray-400">
                <LoaderIcon size={12} />
                <span className="text-xs">Speaking...</span>
              </div>
            )}
          </div>

          {/* Timestamp */}
          <span
            className={cn(
              'text-xs text-gray-400 mt-1 px-2',
              isUser ? 'text-right' : 'text-left'
            )}
          >
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Typing indicator component shown when AI is processing
 */
export function TypingIndicator() {
  return (
    <div className="flex w-full mb-4 justify-start animate-fadeIn">
      <div className="flex items-end gap-2">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center">
          <BotIcon size={16} />
        </div>

        {/* Typing bubble */}
        <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Live transcript preview shown while user is speaking
 */
export function TranscriptPreview({ text }: { text: string }) {
  if (!text) return null;

  return (
    <div className="flex w-full mb-4 justify-end animate-fadeIn">
      <div className="flex items-end gap-2 flex-row-reverse max-w-[85%] sm:max-w-[75%]">
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center">
          <UserIcon size={16} />
        </div>

        {/* Preview bubble */}
        <div className="px-4 py-3 rounded-2xl rounded-br-md bg-blue-100 border-2 border-dashed border-blue-300">
          <p className="text-sm text-blue-700 italic">
            {text}
            <span className="inline-block w-2 h-4 ml-1 bg-blue-500 animate-pulse rounded-sm" />
          </p>
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
