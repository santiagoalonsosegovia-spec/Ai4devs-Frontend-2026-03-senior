// ─── API response shapes ────────────────────────────────────────────────────

export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

export interface InterviewFlow {
  id: number;
  description: string;
  interviewSteps: InterviewStep[];
}

export interface PositionFlowResponse {
  positionName: string;
  interviewFlow: InterviewFlow;
}

export interface CandidateResponse {
  fullName: string;
  currentInterviewStep: string; // step name, e.g. "Technical Interview"
  averageScore: number;         // 0–5
}

// PUT /candidates/:id/stage
export interface UpdateStagePayload {
  applicationId: string;
  currentInterviewStep: string; // step id as string, e.g. "3"
}

// ─── Internal component shapes ───────────────────────────────────────────────

/** A candidate normalised for the board — derived from CandidateResponse */
export interface Candidate {
  /** Stable key: derived from fullName (slugified) or an id if the API provides one */
  id: string;
  fullName: string;
  /** Name of the current step, matches InterviewStep.name */
  currentInterviewStep: string;
  averageScore: number;
}

/** A column derived from InterviewStep */
export interface Column {
  id: number;             // InterviewStep.id
  name: string;           // InterviewStep.name
  orderIndex: number;
}

// ─── Component prop interfaces ────────────────────────────────────────────────

export interface KanbanBoardProps {
  /** Position title shown in the header */
  positionName: string;
  /** Ordered list of interview steps (columns) */
  columns: Column[];
  /** All candidates for this position */
  candidates: Candidate[];
  /** Called when user moves a candidate to a new step */
  onStageChange: (candidateId: string, newStep: InterviewStep) => Promise<void>;
  /** Called when the ← back button is clicked */
  onBack: () => void;
  /** Optional: show a loading skeleton */
  isLoading?: boolean;
  /** Optional: surface an API error */
  error?: string | null;
}

export interface KanbanColumnProps {
  column: Column;
  candidates: Candidate[];
  isDragOver: boolean;
  onDragOver: (columnId: number) => void;
  onDragLeave: () => void;
  onDrop: (columnId: number) => void;
  onDragStart: (candidateId: string) => void;
  onDragEnd: () => void;
  onKeyMove: (candidateId: string, direction: 1 | -1) => void;
}

export interface CandidateCardProps {
  candidate: Candidate;
  /** Index within its column — used to pick avatar colour */
  index: number;
  onDragStart: (candidateId: string) => void;
  onDragEnd: () => void;
  onKeyMove: (candidateId: string, direction: 1 | -1) => void;
}

export interface ScoreDotsProps {
  score: number; // 0–5
}

export interface ScoreNumberProps {
  score: number; // 0–5
}
