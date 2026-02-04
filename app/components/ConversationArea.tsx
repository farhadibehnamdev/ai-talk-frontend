'use client';

import React, { useRef, useEffect } from 'react';
import type { Message } from '../types';
import { MessageBubble, TranscriptPreview, TypingIndicator } from './MessageBubble';
import { MessageIcon } from './Icons';

interface ConversationAreaProps {
  messages: Message[];
  currentTranscript: string;
  isAISpeaking: boolean;
  isProcessing: boolean;
  playingMessageId: string | null;
  onPlayAudio: (audioUrl: string, messageId: string) => void;
  onStopAudio: () => void;
}

/**
 * ConversationArea component displays the chat interface.
 *
 * Features:
 * - Scrollable message list with auto-scroll to bottom
 * - User messages in blue bubbles (right-aligned)
 * - AI messages in white/gray bubbles (left-aligned)
 * - Live transcript preview while speaking
 * - Typing indicator when AI is processing
 * - Empty state for new conversations
 * - Smooth scroll animations
 */
export function ConversationArea({
  messages,
  currentTranscript,
  isAISpeaking,
  isProcessing,
  playingMessageId,
  onPlayAudio,
  onStopAudio,
}: ConversationAreaProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /**
   * Auto-scroll to bottom when new messages arrive or transcript updates
   */
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, currentTranscript, isAISpeaking]);

  /**
   * Render empty state when no messages
   */
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
        <MessageIcon className="text-blue-500" size={32} />
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        Ready to practice?
      </h3>
      <p className="text-gray-500 text-sm max-w-xs">
        Tap the microphone button below to start speaking. I&apos;ll listen and respond naturally.
      </p>
      <div className="mt-6 flex flex-col gap-2 text-xs text-gray-400">
        <p>💡 Speak clearly and at a natural pace</p>
        <p>🎯 Don&apos;t worry about making mistakes</p>
        <p>✨ I&apos;ll help you improve as we chat</p>
      </div>
    </div>
  );

  const hasContent = messages.length > 0 || currentTranscript || isAISpeaking || isProcessing;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
      {/* Messages container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-4 py-6"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 transparent',
        }}
      >
        {!hasContent ? (
          renderEmptyState()
        ) : (
          <div className="max-w-3xl mx-auto">
            {/* Welcome message at the start */}
            {messages.length === 0 && (currentTranscript || isProcessing) && (
              <div className="text-center mb-6">
                <p className="text-sm text-gray-500">
                  Conversation started. Say something!
                </p>
              </div>
            )}

            {/* Render all messages */}
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isPlaying={playingMessageId === message.id}
                onPlayAudio={onPlayAudio}
                onStopAudio={onStopAudio}
              />
            ))}

            {/* Show live transcript while user is speaking */}
            {currentTranscript && (
              <TranscriptPreview text={currentTranscript} />
            )}

            {/* Show typing indicator when waiting for AI response */}
            {isProcessing && !isAISpeaking && messages.length > 0 && (
              <TypingIndicator />
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} className="h-1" />
          </div>
        )}
      </div>

      {/* Gradient fade at bottom */}
      <div className="h-4 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none" />
    </div>
  );
}

export default ConversationArea;
