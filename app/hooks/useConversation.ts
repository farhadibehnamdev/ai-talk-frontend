"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AUDIO_CONFIG, API_CONFIG, WS_CONFIG } from "../lib/constants";
import {
  generateId,
  createAudioBlobUrl,
  revokeAudioBlobUrl,
} from "../lib/utils";
import type {
  ConversationState,
  ConnectionStatus,
  RecordingStatus,
  EnglishLevel,
  ScenarioId,
  Message,
  ServerMessage,
  ConnectedMessage,
  TranscriptMessage,
  AITextMessage,
  AIAudioStartMessage,
  AnalysisMessage,
  ErrorMessage,
  UseConversationReturn,
} from "../types";

/**
 * Initial conversation state
 */
const initialState: ConversationState = {
  phase: "setup",
  sessionId: null,
  level: null,
  scenario: null,
  messages: [],
  currentTranscript: "",
  isAISpeaking: false,
  startTime: null,
  endTime: null,
  feedback: null,
};

/**
 * Custom hook for managing the entire conversation flow.
 *
 * Features:
 * - WebSocket connection management with auto-reconnect
 * - Audio recording (tap-to-talk)
 * - Real-time transcript updates
 * - Streaming AI text responses
 * - AI audio playback
 * - Conversation analysis/feedback
 *
 * @returns Conversation state and control methods
 */
export function useConversation(): UseConversationReturn {
  // ===========================================
  // State
  // ===========================================
  const [state, setState] = useState<ConversationState>(initialState);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [recordingStatus, setRecordingStatus] =
    useState<RecordingStatus>("idle");

  // ===========================================
  // Refs
  // ===========================================
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioBufferRef = useRef<ArrayBuffer[]>([]);
  const currentAIMessageIdRef = useRef<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const pendingAudioRef = useRef<ArrayBuffer[]>([]);
  const isPlayingAudioRef = useRef(false);
  const sampleRateRef = useRef<number>(AUDIO_CONFIG.OUTPUT_SAMPLE_RATE);
  const stateRef = useRef(state);

  // Keep stateRef updated
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // ===========================================
  // Audio Playback (declared first since it's used by handlers)
  // ===========================================

  /**
   * Play pending audio chunks
   */
  const playPendingAudio = useCallback(async () => {
    if (isPlayingAudioRef.current || pendingAudioRef.current.length === 0) {
      return;
    }

    isPlayingAudioRef.current = true;

    // Initialize audio context if needed
    if (!audioContextRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioContextRef.current = new AudioContextClass({
        sampleRate: sampleRateRef.current,
      });
    }

    const ctx = audioContextRef.current;

    // Resume if suspended
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    while (pendingAudioRef.current.length > 0) {
      const buffer = pendingAudioRef.current.shift();
      if (!buffer) continue;

      // Store for later replay
      audioBufferRef.current.push(buffer);

      try {
        // Convert PCM to Float32
        const int16Array = new Int16Array(buffer);
        const float32Array = new Float32Array(int16Array.length);

        for (let i = 0; i < int16Array.length; i++) {
          float32Array[i] =
            int16Array[i] / (int16Array[i] < 0 ? 0x8000 : 0x7fff);
        }

        // Create audio buffer
        const audioBuffer = ctx.createBuffer(
          1,
          float32Array.length,
          sampleRateRef.current,
        );
        audioBuffer.getChannelData(0).set(float32Array);

        // Play
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);

        await new Promise<void>((resolve) => {
          source.onended = () => resolve();
          source.start();
        });
      } catch (error) {
        console.error("Error playing audio chunk:", error);
      }
    }

    isPlayingAudioRef.current = false;
  }, []);

  // ===========================================
  // WebSocket Message Handlers (declared before handleMessage)
  // ===========================================

  /**
   * Handle connection confirmation
   */
  const handleConnected = useCallback((message: ConnectedMessage) => {
    setState((prev) => ({
      ...prev,
      sessionId: message.session_id,
      phase: prev.level && prev.scenario ? "ready" : "setup",
    }));
    setConnectionStatus("connected");
    reconnectAttemptsRef.current = 0;
  }, []);

  /**
   * Handle user transcript from ASR
   */
  const handleTranscript = useCallback((message: TranscriptMessage) => {
    setState((prev) => ({
      ...prev,
      currentTranscript: message.text,
    }));

    // If final, add as a message
    if (message.is_final && message.text.trim()) {
      const userMessage: Message = {
        id: generateId(),
        role: "user",
        content: message.text,
        timestamp: new Date(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        currentTranscript: "",
        phase: "responding",
      }));
    }
  }, []);

  /**
   * Handle AI text response (streaming)
   */
  const handleAIText = useCallback((message: AITextMessage) => {
    setState((prev) => {
      // If this is the start of a new AI message
      if (!currentAIMessageIdRef.current || message.is_complete) {
        if (message.is_complete && message.full_text) {
          // Update the existing message with full text
          const updatedMessages = prev.messages.map((msg) =>
            msg.id === currentAIMessageIdRef.current
              ? { ...msg, content: message.full_text!, isStreaming: false }
              : msg,
          );
          currentAIMessageIdRef.current = null;
          return {
            ...prev,
            messages: updatedMessages,
          };
        }
        return prev;
      }

      // Append token to existing message
      const updatedMessages = prev.messages.map((msg) =>
        msg.id === currentAIMessageIdRef.current
          ? { ...msg, content: msg.content + message.text }
          : msg,
      );

      return {
        ...prev,
        messages: updatedMessages,
      };
    });

    // Create new AI message if needed
    if (!currentAIMessageIdRef.current && !message.is_complete) {
      const newMessageId = generateId();
      currentAIMessageIdRef.current = newMessageId;

      const aiMessage: Message = {
        id: newMessageId,
        role: "assistant",
        content: message.text,
        timestamp: new Date(),
        isStreaming: true,
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, aiMessage],
        isAISpeaking: true,
      }));
    }
  }, []);

  /**
   * Handle AI audio stream start
   */
  const handleAIAudioStart = useCallback((message: AIAudioStartMessage) => {
    sampleRateRef.current = message.sample_rate;
    audioBufferRef.current = [];
    pendingAudioRef.current = [];

    setState((prev) => ({
      ...prev,
      isAISpeaking: true,
    }));
  }, []);

  /**
   * Handle turn complete (AI finished responding)
   */
  const handleTurnComplete = useCallback(() => {
    // Create audio URL from collected chunks if we have audio
    if (audioBufferRef.current.length > 0 && currentAIMessageIdRef.current) {
      const totalLength = audioBufferRef.current.reduce(
        (acc, buf) => acc + buf.byteLength,
        0,
      );
      const combined = new Uint8Array(totalLength);
      let offset = 0;

      for (const buffer of audioBufferRef.current) {
        combined.set(new Uint8Array(buffer), offset);
        offset += buffer.byteLength;
      }

      const audioUrl = createAudioBlobUrl(
        combined.buffer,
        sampleRateRef.current,
      );
      const messageId = currentAIMessageIdRef.current;

      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((msg) =>
          msg.id === messageId ? { ...msg, audioUrl } : msg,
        ),
        isAISpeaking: false,
        phase: "active",
      }));

      audioBufferRef.current = [];
    } else {
      setState((prev) => ({
        ...prev,
        isAISpeaking: false,
        phase: "active",
      }));
    }

    currentAIMessageIdRef.current = null;
  }, []);

  /**
   * Handle conversation analysis/feedback
   */
  const handleAnalysis = useCallback((message: AnalysisMessage) => {
    setState((prev) => ({
      ...prev,
      feedback: message.data,
      phase: "ended",
      endTime: new Date(),
    }));
  }, []);

  /**
   * Handle error messages
   */
  const handleError = useCallback((message: ErrorMessage) => {
    console.error("Server error:", message.message);
    setState((prev) => ({
      ...prev,
      phase: "error",
    }));
  }, []);

  /**
   * Handle incoming WebSocket messages
   */
  const handleMessage = useCallback(
    (event: MessageEvent) => {
      // Handle binary audio data
      if (event.data instanceof Blob) {
        event.data.arrayBuffer().then((buffer) => {
          pendingAudioRef.current.push(buffer);
          playPendingAudio();
        });
        return;
      }

      // Handle JSON messages
      try {
        const message: ServerMessage = JSON.parse(event.data);

        switch (message.type) {
          case "connected":
            handleConnected(message as ConnectedMessage);
            break;
          case "transcript":
            handleTranscript(message as TranscriptMessage);
            break;
          case "ai_text":
            handleAIText(message as AITextMessage);
            break;
          case "ai_audio_start":
            handleAIAudioStart(message as AIAudioStartMessage);
            break;
          case "turn_complete":
            handleTurnComplete();
            break;
          case "analysis":
            handleAnalysis(message as AnalysisMessage);
            break;
          case "error":
            handleError(message as ErrorMessage);
            break;
          case "pong":
            // Ping-pong for keepalive, no action needed
            break;
          default:
            console.warn("Unknown message type:", message.type);
        }
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    },
    [
      playPendingAudio,
      handleConnected,
      handleTranscript,
      handleAIText,
      handleAIAudioStart,
      handleTurnComplete,
      handleAnalysis,
      handleError,
    ],
  );

  // ===========================================
  // WebSocket Connection
  // ===========================================

  // Ref to hold the connect function for reconnection
  const connectRef = useRef<(() => Promise<void>) | null>(null);

  /**
   * Connect to WebSocket server
   */
  const connect = useCallback(async () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnectionStatus("connecting");

    try {
      const ws = new WebSocket(API_CONFIG.WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
        setConnectionStatus("connected");

        // Send level if already selected
        const currentLevel = stateRef.current.level;
        if (currentLevel) {
          ws.send(JSON.stringify({ type: "set_level", level: currentLevel }));
        }
      };

      ws.onmessage = handleMessage;

      ws.onclose = (event) => {
        console.log("WebSocket closed:", event.code, event.reason);
        setConnectionStatus("disconnected");

        // Attempt reconnection if not intentionally closed
        if (
          event.code !== 1000 &&
          reconnectAttemptsRef.current < WS_CONFIG.MAX_RECONNECT_ATTEMPTS
        ) {
          setConnectionStatus("reconnecting");
          reconnectAttemptsRef.current++;

          reconnectTimeoutRef.current = setTimeout(() => {
            if (connectRef.current) {
              connectRef.current();
            }
          }, WS_CONFIG.RECONNECT_INTERVAL_MS);
        }
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setConnectionStatus("error");
      };
    } catch (error) {
      console.error("Failed to connect:", error);
      setConnectionStatus("error");
    }
  }, [handleMessage]);

  // Keep connectRef updated
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  /**
   * Disconnect from WebSocket server
   */
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, "User disconnected");
      wsRef.current = null;
    }

    setConnectionStatus("disconnected");
  }, []);

  // ===========================================
  // Audio Recording
  // ===========================================

  /**
   * Start recording audio
   */
  const startRecording = useCallback(async () => {
    if (recordingStatus === "recording") return;

    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: AUDIO_CONFIG.INPUT_SAMPLE_RATE,
          channelCount: AUDIO_CONFIG.INPUT_CHANNELS,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: AUDIO_CONFIG.INPUT_MIME_TYPE,
      });

      mediaRecorderRef.current = mediaRecorder;

      // Handle data available
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);

          // Send to server if connected
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(event.data);
          }
        }
      };

      // Handle recording stop
      mediaRecorder.onstop = () => {
        // Signal server to process accumulated audio
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "process_audio" }));
        }
      };

      // Start recording with chunk interval
      mediaRecorder.start(AUDIO_CONFIG.CHUNK_INTERVAL_MS);
      setRecordingStatus("recording");

      setState((prev) => ({
        ...prev,
        phase: prev.phase === "ready" ? "active" : prev.phase,
        startTime: prev.startTime || new Date(),
      }));
    } catch (error) {
      console.error("Failed to start recording:", error);
      setRecordingStatus("idle");
    }
  }, [recordingStatus]);

  /**
   * Stop recording audio
   */
  const stopRecording = useCallback(() => {
    if (recordingStatus !== "recording") return;

    setRecordingStatus("processing");

    // Stop MediaRecorder
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }

    // Stop all tracks
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    mediaRecorderRef.current = null;
    setRecordingStatus("idle");
  }, [recordingStatus]);

  // ===========================================
  // Conversation Controls
  // ===========================================

  /**
   * End the conversation and request analysis
   */
  const endConversation = useCallback(() => {
    // Stop recording if active
    if (recordingStatus === "recording") {
      stopRecording();
    }

    // Request analysis from server
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "end_conversation" }));
    }

    setState((prev) => ({
      ...prev,
      phase: "ended",
      endTime: new Date(),
    }));
  }, [recordingStatus, stopRecording]);

  /**
   * Set English level
   */
  const setLevel = useCallback((level: EnglishLevel) => {
    setState((prev) => ({
      ...prev,
      level,
      phase: prev.scenario ? "ready" : "setup",
    }));

    // Send to server if connected
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "set_level", level }));
    }
  }, []);

  /**
   * Set conversation scenario
   */
  const setScenario = useCallback((scenario: ScenarioId) => {
    setState((prev) => ({
      ...prev,
      scenario,
      phase: prev.level ? "ready" : "setup",
    }));
  }, []);

  /**
   * Reset conversation to initial state
   */
  const resetConversation = useCallback(() => {
    // Cleanup audio URLs
    stateRef.current.messages.forEach((msg) => {
      if (msg.audioUrl) {
        revokeAudioBlobUrl(msg.audioUrl);
      }
    });

    // Reset state but preserve level selection
    const currentLevel = stateRef.current.level;
    setState({
      ...initialState,
      level: currentLevel,
    });

    // Reset refs
    audioBufferRef.current = [];
    pendingAudioRef.current = [];
    currentAIMessageIdRef.current = null;
    audioChunksRef.current = [];

    setRecordingStatus("idle");
  }, []);

  // ===========================================
  // Cleanup
  // ===========================================

  useEffect(() => {
    return () => {
      // Disconnect WebSocket
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounting");
        wsRef.current = null;
      }

      // Stop recording
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }

      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Close audio context
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }

      // Cleanup audio URLs
      stateRef.current.messages.forEach((msg) => {
        if (msg.audioUrl) {
          revokeAudioBlobUrl(msg.audioUrl);
        }
      });
    };
  }, []);

  // ===========================================
  // Return
  // ===========================================

  return {
    // State
    state,
    connectionStatus,
    recordingStatus,

    // Actions
    connect,
    disconnect,
    startRecording,
    stopRecording,
    endConversation,
    setLevel,
    setScenario,
    resetConversation,
  };
}

export default useConversation;
