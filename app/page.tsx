"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useConversation, useTimer, useAudioPlayer } from "./hooks";
import {
  Header,
  SetupScreen,
  ConversationArea,
  RecordButton,
  FeedbackPanel,
} from "./components";

/**
 * Main conversation page for AI-Talk English learning app.
 *
 * Features:
 * - Two-step setup: English level selection → Scenario selection
 * - Real-time voice conversation with AI
 * - Tap-to-talk recording (not hold)
 * - Live transcript display while speaking
 * - AI text response with streaming
 * - AI voice response with audio playback
 * - Session timer
 * - Post-conversation feedback with scores and corrections
 */
export default function ConversationPage() {
  // ===========================================
  // Hooks
  // ===========================================
  const {
    state,
    connectionStatus,
    recordingStatus,
    connect,
    disconnect,
    startRecording,
    stopRecording,
    endConversation,
    setLevel,
    setScenario,
    resetConversation,
  } = useConversation();

  const timer = useTimer();
  const audioPlayer = useAudioPlayer();

  // ===========================================
  // Local State
  // ===========================================
  const [showFeedback, setShowFeedback] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // ===========================================
  // Refs to avoid stale closures in effects
  // ===========================================
  const connectRef = useRef(connect);
  const disconnectRef = useRef(disconnect);
  const timerRef = useRef(timer);

  // Keep refs updated
  useEffect(() => {
    connectRef.current = connect;
    disconnectRef.current = disconnect;
    timerRef.current = timer;
  });

  // ===========================================
  // Derived State
  // ===========================================
  const isSetupPhase = state.phase === "setup" || state.phase === "ready";
  const isConversationActive =
    state.phase === "active" ||
    state.phase === "processing" ||
    state.phase === "responding";
  const isConnected = connectionStatus === "connected";
  const isConnecting =
    connectionStatus === "connecting" || connectionStatus === "reconnecting";

  // ===========================================
  // Effects
  // ===========================================

  /**
   * Connect to WebSocket when component mounts
   */
  useEffect(() => {
    connectRef.current();

    return () => {
      disconnectRef.current();
    };
  }, []);

  /**
   * Start timer when conversation becomes active
   */
  useEffect(() => {
    if (state.phase === "active" && !timerRef.current.isRunning && hasStarted) {
      timerRef.current.start();
    }
  }, [state.phase, hasStarted]);

  /**
   * Handle conversation end - show feedback
   */
  const hasFeedback = state.phase === "ended" && state.feedback !== null;
  const prevHasFeedbackRef = useRef(hasFeedback);

  useEffect(() => {
    // Only trigger when hasFeedback changes from false to true
    if (hasFeedback && !prevHasFeedbackRef.current) {
      timerRef.current.stop();
      // Use setTimeout to avoid setState during render
      const timeoutId = setTimeout(() => {
        setShowFeedback(true);
      }, 0);
      return () => clearTimeout(timeoutId);
    }
    prevHasFeedbackRef.current = hasFeedback;
  }, [hasFeedback]);

  // ===========================================
  // Handlers
  // ===========================================

  /**
   * Handle starting the conversation after setup
   */
  const handleStartConversation = useCallback(() => {
    if (!isConnected) {
      connect();
    }
    setHasStarted(true);
    // The phase will change when user starts recording
  }, [isConnected, connect]);

  /**
   * Handle ending the conversation
   */
  const handleEndConversation = useCallback(() => {
    timer.stop();
    endConversation();
  }, [timer, endConversation]);

  /**
   * Handle closing feedback modal
   */
  const handleCloseFeedback = useCallback(() => {
    setShowFeedback(false);
  }, []);

  /**
   * Handle starting a new conversation
   */
  const handleNewConversation = useCallback(() => {
    setShowFeedback(false);
    timer.reset();
    resetConversation();
    setHasStarted(false);
  }, [timer, resetConversation]);

  /**
   * Handle audio playback
   */
  const handlePlayAudio = useCallback(
    (audioUrl: string, messageId: string) => {
      audioPlayer.play(audioUrl, messageId);
    },
    [audioPlayer],
  );

  /**
   * Handle stopping audio playback
   */
  const handleStopAudio = useCallback(() => {
    audioPlayer.stop();
  }, [audioPlayer]);

  /**
   * Handle back navigation during setup
   */
  const handleBack = useCallback(() => {
    // If in conversation, this would go back to setup
    // For now, we don't allow going back during conversation
  }, []);

  // ===========================================
  // Render
  // ===========================================

  return (
    <div className="flex flex-col h-screen bg-gray-50 full-screen">
      {/* Header - Always visible */}
      <Header
        phase={state.phase}
        scenario={state.scenario}
        level={state.level}
        timerValue={timer.formatted}
        isTimerRunning={timer.isRunning}
        onEndConversation={handleEndConversation}
        onBack={handleBack}
      />

      {/* Main content area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Setup Screen - Level & Scenario Selection */}
        {isSetupPhase && !hasStarted && (
          <SetupScreen
            selectedLevel={state.level}
            selectedScenario={state.scenario}
            onSelectLevel={setLevel}
            onSelectScenario={setScenario}
            onStart={handleStartConversation}
            isStartDisabled={!isConnected && !isConnecting}
            isLoading={isConnecting}
          />
        )}

        {/* Conversation Interface */}
        {(hasStarted || isConversationActive) && (
          <>
            {/* Conversation messages area */}
            <ConversationArea
              messages={state.messages}
              currentTranscript={state.currentTranscript}
              isAISpeaking={state.isAISpeaking}
              isProcessing={
                recordingStatus === "processing" || state.phase === "processing"
              }
              playingMessageId={audioPlayer.currentMessageId}
              onPlayAudio={handlePlayAudio}
              onStopAudio={handleStopAudio}
            />

            {/* Recording controls - Fixed at bottom */}
            <div className="shrink-0 px-4 py-6 bg-white border-t border-gray-100 shadow-lg safe-area-bottom">
              <RecordButton
                recordingStatus={recordingStatus}
                connectionStatus={connectionStatus}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                disabled={state.isAISpeaking || state.phase === "ended"}
              />
            </div>
          </>
        )}
      </main>

      {/* Feedback Modal */}
      {state.feedback && (
        <FeedbackPanel
          feedback={state.feedback}
          isOpen={showFeedback}
          onClose={handleCloseFeedback}
          onNewConversation={handleNewConversation}
          sessionDuration={timer.formatted}
        />
      )}

      {/* Connection status indicator (shown when disconnected) */}
      {connectionStatus === "error" && (
        <div className="fixed bottom-4 left-4 right-4 z-50">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 shadow-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-red-500 text-xl">⚠️</span>
              <div>
                <p className="text-red-800 font-medium text-sm">
                  Connection Lost
                </p>
                <p className="text-red-600 text-xs">Trying to reconnect...</p>
              </div>
            </div>
            <button
              onClick={() => connect()}
              className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading overlay during reconnection */}
      {connectionStatus === "reconnecting" && hasStarted && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 shadow-xl flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-700 font-medium">Reconnecting...</p>
          </div>
        </div>
      )}
    </div>
  );
}
