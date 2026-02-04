/**
 * Components module for AI-Talk frontend.
 *
 * This module exports all reusable UI components.
 */

// Icons
export {
  MicrophoneIcon,
  MicrophoneOffIcon,
  PlayIcon,
  PauseIcon,
  StopIcon,
  SpeakerIcon,
  SpeakerMutedIcon,
  ClockIcon,
  CloseIcon,
  CheckIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  RefreshIcon,
  WifiIcon,
  WifiOffIcon,
  LoaderIcon,
  MessageIcon,
  UserIcon,
  BotIcon,
  TrophyIcon,
  AlertIcon,
  InfoIcon,
  StarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from './Icons';

// Selection components
export { LevelSelection } from './LevelSelection';
export { ScenarioSelection } from './ScenarioSelection';

// Chat components
export { MessageBubble, TranscriptPreview, TypingIndicator } from './MessageBubble';
export { ConversationArea } from './ConversationArea';

// Control components
export { RecordButton } from './RecordButton';
export { SessionTimer, SessionTimerCompact } from './SessionTimer';

// Layout components
export { Header } from './Header';
export { SetupScreen } from './SetupScreen';
export { FeedbackPanel } from './FeedbackPanel';
