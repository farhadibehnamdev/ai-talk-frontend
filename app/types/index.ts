// ===========================================
// English Level Types
// ===========================================

export type EnglishLevel = 'beginner' | 'intermediate' | 'advanced';

export interface EnglishLevelOption {
  value: EnglishLevel;
  label: string;
  description: string;
}

// ===========================================
// Scenario Types
// ===========================================

export type ScenarioId =
  | 'open'
  | 'restaurant'
  | 'job_interview'
  | 'small_talk'
  | 'travel'
  | 'shopping'
  | 'doctor'
  | 'hotel';

export interface Scenario {
  id: ScenarioId;
  title: string;
  description: string;
  icon: string;
  systemPromptAddition?: string;
}

// ===========================================
// Message Types
// ===========================================

export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  audioUrl?: string;
  isStreaming?: boolean;
}

// ===========================================
// WebSocket Message Types
// ===========================================

// Client -> Server
export type ClientMessageType =
  | 'audio'
  | 'end_conversation'
  | 'set_level'
  | 'ping'
  | 'process_audio';

export interface ClientMessage {
  type: ClientMessageType;
  [key: string]: unknown;
}

export interface SetLevelMessage extends ClientMessage {
  type: 'set_level';
  level: EnglishLevel;
}

// Server -> Client
export type ServerMessageType =
  | 'connected'
  | 'transcript'
  | 'ai_text'
  | 'ai_audio_start'
  | 'turn_complete'
  | 'analysis'
  | 'error'
  | 'pong';

export interface ServerMessage {
  type: ServerMessageType;
  [key: string]: unknown;
}

export interface ConnectedMessage extends ServerMessage {
  type: 'connected';
  session_id: string;
}

export interface TranscriptMessage extends ServerMessage {
  type: 'transcript';
  text: string;
  is_final: boolean;
}

export interface AITextMessage extends ServerMessage {
  type: 'ai_text';
  text: string;
  is_complete: boolean;
  full_text?: string;
}

export interface AIAudioStartMessage extends ServerMessage {
  type: 'ai_audio_start';
  sample_rate: number;
}

export interface TurnCompleteMessage extends ServerMessage {
  type: 'turn_complete';
}

export interface AnalysisMessage extends ServerMessage {
  type: 'analysis';
  data: ConversationFeedback;
}

export interface ErrorMessage extends ServerMessage {
  type: 'error';
  message: string;
}

// ===========================================
// Feedback/Analysis Types
// ===========================================

export interface GrammarMistake {
  original: string;
  correction: string;
  explanation: string;
}

export interface ConversationFeedback {
  grammar_score: number;
  final_score: number;
  mistakes: GrammarMistake[];
  strengths: string[];
  suggestions: string[];
}

// ===========================================
// Connection State Types
// ===========================================

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

// ===========================================
// Recording State Types
// ===========================================

export type RecordingStatus = 'idle' | 'recording' | 'processing';

// ===========================================
// Conversation State Types
// ===========================================

export type ConversationPhase =
  | 'setup'        // Selecting level and scenario
  | 'ready'        // Ready to start
  | 'active'       // Conversation in progress
  | 'processing'   // Processing user input
  | 'responding'   // AI is responding
  | 'ended'        // Conversation ended, showing feedback
  | 'error';       // Error state

export interface ConversationState {
  phase: ConversationPhase;
  sessionId: string | null;
  level: EnglishLevel | null;
  scenario: ScenarioId | null;
  messages: Message[];
  currentTranscript: string;
  isAISpeaking: boolean;
  startTime: Date | null;
  endTime: Date | null;
  feedback: ConversationFeedback | null;
}

// ===========================================
// Audio Types
// ===========================================

export interface AudioChunk {
  data: ArrayBuffer;
  sampleRate: number;
  isFinal: boolean;
}

export interface AudioPlayerState {
  isPlaying: boolean;
  currentMessageId: string | null;
}

// ===========================================
// UI State Types
// ===========================================

export interface UIState {
  showFeedbackModal: boolean;
  showSettingsModal: boolean;
  isMuted: boolean;
  volume: number;
}

// ===========================================
// Hook Return Types
// ===========================================

export interface UseConversationReturn {
  // State
  state: ConversationState;
  connectionStatus: ConnectionStatus;
  recordingStatus: RecordingStatus;

  // Actions
  connect: () => Promise<void>;
  disconnect: () => void;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  endConversation: () => void;
  setLevel: (level: EnglishLevel) => void;
  setScenario: (scenario: ScenarioId) => void;
  resetConversation: () => void;
}

export interface UseAudioPlayerReturn {
  isPlaying: boolean;
  currentMessageId: string | null;
  play: (audioUrl: string, messageId: string) => void;
  stop: () => void;
  toggleMute: () => void;
  isMuted: boolean;
  volume: number;
  setVolume: (volume: number) => void;
}

export interface UseTimerReturn {
  seconds: number;
  formatted: string;
  isRunning: boolean;
  start: () => void;
  stop: () => void;
  reset: () => void;
}
