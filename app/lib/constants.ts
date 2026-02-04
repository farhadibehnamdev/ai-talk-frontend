// ===========================================
// API Configuration
// ===========================================

export const API_CONFIG = {
  WS_URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/conversation',
  HTTP_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
} as const;

// ===========================================
// Audio Configuration
// ===========================================

export const AUDIO_CONFIG = {
  // Input (recording) settings
  INPUT_SAMPLE_RATE: 16000,
  INPUT_CHANNELS: 1,
  INPUT_MIME_TYPE: 'audio/webm;codecs=opus',
  CHUNK_INTERVAL_MS: 100,

  // Output (playback) settings
  OUTPUT_SAMPLE_RATE: 24000,
  OUTPUT_CHANNELS: 1,

  // Volume
  DEFAULT_VOLUME: 0.8,
  MIN_VOLUME: 0,
  MAX_VOLUME: 1,
} as const;

// ===========================================
// English Levels
// ===========================================

import type { EnglishLevel, EnglishLevelOption } from '../types';

export const ENGLISH_LEVELS: EnglishLevelOption[] = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'Simple words and short sentences. I\'m just starting to learn English.',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'Everyday conversations. I can express myself but make some mistakes.',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Complex topics and nuanced discussions. I want to perfect my English.',
  },
] as const;

// ===========================================
// Conversation Scenarios
// ===========================================

import type { Scenario, ScenarioId } from '../types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'open',
    title: 'Open Conversation',
    description: 'Talk freely about any topic you\'d like',
    icon: '💬',
  },
  {
    id: 'restaurant',
    title: 'Restaurant',
    description: 'Practice ordering food and making reservations',
    icon: '🍽️',
    systemPromptAddition: 'You are a friendly waiter/waitress at a restaurant. Help the customer order food, explain menu items, and handle their requests naturally.',
  },
  {
    id: 'job_interview',
    title: 'Job Interview',
    description: 'Practice answering interview questions professionally',
    icon: '💼',
    systemPromptAddition: 'You are a hiring manager conducting a job interview. Ask typical interview questions, follow up on answers, and give the candidate a realistic interview experience.',
  },
  {
    id: 'small_talk',
    title: 'Casual Small Talk',
    description: 'Practice everyday conversations with new people',
    icon: '☕',
    systemPromptAddition: 'You are a friendly person at a coffee shop or social gathering. Engage in casual small talk about weather, hobbies, weekend plans, and everyday topics.',
  },
  {
    id: 'travel',
    title: 'Travel & Directions',
    description: 'Practice asking for directions and travel situations',
    icon: '✈️',
    systemPromptAddition: 'You are a helpful local or travel assistant. Help with directions, transportation, tourist recommendations, and travel-related questions.',
  },
  {
    id: 'shopping',
    title: 'Shopping',
    description: 'Practice buying items and asking about products',
    icon: '🛍️',
    systemPromptAddition: 'You are a helpful store assistant. Help the customer find products, explain features, handle returns, and assist with purchases.',
  },
  {
    id: 'doctor',
    title: 'Doctor\'s Visit',
    description: 'Practice describing symptoms and medical conversations',
    icon: '🏥',
    systemPromptAddition: 'You are a friendly doctor or medical receptionist. Help the patient describe symptoms, understand medical advice, and schedule appointments.',
  },
  {
    id: 'hotel',
    title: 'Hotel Check-in',
    description: 'Practice hotel reservations and requests',
    icon: '🏨',
    systemPromptAddition: 'You are a hotel receptionist. Help the guest with check-in, room requests, amenities questions, and any hotel-related needs.',
  },
] as const;

export const getScenarioById = (id: ScenarioId): Scenario | undefined => {
  return SCENARIOS.find((scenario) => scenario.id === id);
};

// ===========================================
// UI Configuration
// ===========================================

export const UI_CONFIG = {
  // Animation durations (ms)
  ANIMATION_FAST: 150,
  ANIMATION_NORMAL: 300,
  ANIMATION_SLOW: 500,

  // Debounce/throttle times (ms)
  DEBOUNCE_TIME: 300,
  THROTTLE_TIME: 100,

  // Max message length for display
  MAX_MESSAGE_PREVIEW: 100,

  // Timer format
  TIMER_FORMAT: 'mm:ss',
} as const;

// ===========================================
// WebSocket Configuration
// ===========================================

export const WS_CONFIG = {
  // Reconnection settings
  RECONNECT_INTERVAL_MS: 3000,
  MAX_RECONNECT_ATTEMPTS: 5,

  // Ping/pong settings
  PING_INTERVAL_MS: 30000,

  // Message types
  MESSAGE_TYPES: {
    // Client -> Server
    AUDIO: 'audio',
    END_CONVERSATION: 'end_conversation',
    SET_LEVEL: 'set_level',
    PING: 'ping',
    PROCESS_AUDIO: 'process_audio',

    // Server -> Client
    CONNECTED: 'connected',
    TRANSCRIPT: 'transcript',
    AI_TEXT: 'ai_text',
    AI_AUDIO_START: 'ai_audio_start',
    TURN_COMPLETE: 'turn_complete',
    ANALYSIS: 'analysis',
    ERROR: 'error',
    PONG: 'pong',
  },
} as const;

// ===========================================
// Feedback Configuration
// ===========================================

export const FEEDBACK_CONFIG = {
  // Score ranges for display
  SCORE_RANGES: {
    EXCELLENT: { min: 90, max: 100, label: 'Excellent!', color: 'text-green-600' },
    GOOD: { min: 75, max: 89, label: 'Good job!', color: 'text-blue-600' },
    FAIR: { min: 60, max: 74, label: 'Keep practicing!', color: 'text-yellow-600' },
    NEEDS_WORK: { min: 0, max: 59, label: 'Room to improve', color: 'text-orange-600' },
  },

  // Encouraging messages based on score
  getEncouragingMessage: (score: number): string => {
    if (score >= 90) return "Outstanding! You're speaking like a pro! 🌟";
    if (score >= 75) return "Great work! Your English is really improving! 👏";
    if (score >= 60) return "Good effort! Keep practicing and you'll get even better! 💪";
    return "Every conversation is a step forward! Don't give up! 🚀";
  },

  getScoreLabel: (score: number): { label: string; color: string } => {
    if (score >= 90) return { label: 'Excellent!', color: 'text-green-600' };
    if (score >= 75) return { label: 'Good job!', color: 'text-blue-600' };
    if (score >= 60) return { label: 'Keep practicing!', color: 'text-yellow-600' };
    return { label: 'Room to improve', color: 'text-orange-600' };
  },
} as const;

// ===========================================
// Local Storage Keys
// ===========================================

export const STORAGE_KEYS = {
  ENGLISH_LEVEL: 'ai-talk-english-level',
  PREFERRED_SCENARIO: 'ai-talk-preferred-scenario',
  VOLUME: 'ai-talk-volume',
  MUTED: 'ai-talk-muted',
} as const;
