// ─── API response shapes ─────────────────────────────────────────────────────

export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

export interface InterviewFlowData {
  id: number;
  description: string | null;
  interviewSteps: InterviewStep[];
}

/** Shape returned by getInterviewFlowByPositionService */
export interface PositionFlowData {
  positionName: string;
  interviewFlow: InterviewFlowData;
}

/**
 * Actual HTTP response shape from GET /position/:id/interviewflow
 * The controller wraps PositionFlowData in { interviewFlow: ... }
 */
export interface PositionFlowApiResponse {
  interviewFlow: PositionFlowData;
}

/** Shape of each item from GET /position/:id/candidates */
export interface CandidateApiResponse {
  id: number;
  applicationId: number;
  fullName: string;
  /** Name of the current InterviewStep, e.g. "Technical Interview" */
  currentInterviewStep: string;
  /** 0 = no score data; 1–5 = average across interviews */
  averageScore: number;
}

/** Body for PUT /candidates/:id */
export interface UpdateStagePayload {
  applicationId: number;
  /** Numeric ID of the target InterviewStep */
  currentInterviewStep: number;
}

// ─── Internal component shapes ────────────────────────────────────────────────

/** A candidate normalised for the board */
export interface Candidate {
  id: number;
  /** ID of the Application record (not the Candidate). The PUT /candidates/:id
   *  endpoint expects candidateId in the URL but applicationId in the body,
   *  so both are required. The naming is intentionally asymmetric to match the API. */
  applicationId: number;
  /** Full name as returned by the API. Not normalised: may contain accents and ñ.
   *  Do not use for alphabetical sorting without `localeCompare`. */
  fullName: string;
  /**
   * Name of the current InterviewStep. Must match InterviewStep.name EXACTLY
   * (case-sensitive, same spaces) for column–candidate grouping to work.
   * If there is a mismatch, the candidate will appear in no column — no error is thrown.
   */
  currentInterviewStep: string;
  /**
   * Average score across completed interviews (1–5 scale).
   * 0 means no interviews have been recorded yet — NOT a low score.
   * The UI renders 0 as “–” to avoid misleading the recruiter.
   */
  averageScore: number;
}

/**
 * A column derived from an InterviewStep.
 * Uses orderIndex (not array position) as the sort key because the API
 * does not guarantee that steps are returned in order. orderIndex is the
 * explicit contract from the data model.
 */
export interface KanbanColumn {
  id: number;
  name: string;
  orderIndex: number;
}

// ─── Component prop interfaces ────────────────────────────────────────────────

export interface KanbanBoardProps {
  positionName: string;
  columns: KanbanColumn[];
  candidates: Candidate[];
  /** Called when user drags/selects a new column for a candidate */
  onStageChange: (candidateId: number, newColumn: KanbanColumn) => Promise<void>;
  onBack: () => void;
}

export interface KanbanColumnProps {
  column: KanbanColumn;
  candidates: Candidate[];
  allColumns: KanbanColumn[];
  onStageChange: (candidateId: number, newColumn: KanbanColumn) => Promise<void>;
}

export interface CandidateCardProps {
  candidate: Candidate;
  index: number;
  allColumns: KanbanColumn[];
  onStageChange: (candidateId: number, newColumn: KanbanColumn) => Promise<void>;
}
