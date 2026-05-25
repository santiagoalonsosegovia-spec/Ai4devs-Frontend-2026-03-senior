/**
 * Zod runtime schemas for all API responses and mutation payloads
 * consumed by the kanban board.
 *
 * WHY ZOD?
 * TypeScript types only exist at compile time. `res.json() as T` is a lie
 * to the compiler: it accepts whatever the server sends with zero runtime
 * check. Zod validates the actual runtime value and throws a ZodError if
 * the shape is wrong, which the hook's catch block surfaces as an ErrorState
 * instead of a silent crash or corrupted UI state.
 */
import { z } from 'zod';

// ── Shared primitives ─────────────────────────────────────────────────────────

/** Rejects "", null, and undefined */
const NonEmptyString = z.string().min(1);

/** IDs and orderIndex must be positive integers */
const PositiveInt = z.number().int().positive();

// ── Interview flow ────────────────────────────────────────────────────────────

export const InterviewStepSchema = z.object({
  id:              PositiveInt,
  interviewFlowId: PositiveInt,
  interviewTypeId: PositiveInt,
  name:            NonEmptyString,
  orderIndex:      PositiveInt,
});

export const PositionFlowApiResponseSchema = z.object({
  interviewFlow: z.object({
    positionName:  NonEmptyString,
    interviewFlow: z.object({
      id:             PositiveInt,
      description:    z.string().nullable(),
      interviewSteps: z
        .array(InterviewStepSchema)
        .min(1, 'Position must have at least one interview step'),
    }),
  }),
});

export type PositionFlowApiResponse = z.infer<typeof PositionFlowApiResponseSchema>;

// ── Candidates ────────────────────────────────────────────────────────────────

export const CandidateApiResponseSchema = z.object({
  id:            PositiveInt,
  applicationId: PositiveInt,
  fullName:      NonEmptyString,
  /** Name of the current InterviewStep, e.g. "Technical Interview" */
  currentInterviewStep: NonEmptyString,
  /**
   * 0 = no score data; 1–5 = average across interviews.
   * Clamped to [0, 5] — rejects NaN, Infinity and values outside range.
   */
  averageScore: z.number().min(0).max(5),
});

export const CandidatesApiResponseSchema = z.array(CandidateApiResponseSchema);

export type CandidateApiResponse = z.infer<typeof CandidateApiResponseSchema>;

// ── PUT stage mutation ────────────────────────────────────────────────────────

/**
 * Validates the request body BEFORE sending PUT /candidates/:id.
 * Prevents sending malformed payloads if hook state is ever corrupted.
 */
export const PutStageRequestSchema = z.object({
  applicationId:        PositiveInt,
  /** Numeric ID of the target InterviewStep — not the step name */
  currentInterviewStep: PositiveInt,
});

export type PutStageRequest = z.infer<typeof PutStageRequestSchema>;
