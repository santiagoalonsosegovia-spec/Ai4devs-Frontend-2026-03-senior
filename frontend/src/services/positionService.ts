import {
  PositionFlowApiResponseSchema,
  CandidatesApiResponseSchema,
  PutStageRequestSchema,
  type PositionFlowApiResponse,
  type CandidateApiResponse,
  type PutStageRequest,
} from '../schemas/kanban';

/**
 * Typed API error that preserves the HTTP status code.
 * Consumers can switch on `status` to handle 401/403/404 differently
 * (e.g. redirect to login on 401, show "access denied" on 403).
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const BASE_URL = process.env.REACT_APP_API_BASE_URL ?? 'http://localhost:3010';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, `Error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

/**
 * GET /position/:id/interviewflow
 * Validates the response at runtime with Zod before returning.
 * Throws a ZodError (caught by the hook) if the shape is unexpected.
 */
export function fetchPositionFlow(
  positionId: number | string
): Promise<PositionFlowApiResponse> {
  return apiFetch<unknown>(`/position/${positionId}/interviewflow`).then(
    (data) => PositionFlowApiResponseSchema.parse(data)
  );
}

/**
 * GET /position/:id/candidates
 * Returns [] (200) when position has no candidates or doesn't exist.
 */
export function fetchCandidates(
  positionId: number | string
): Promise<CandidateApiResponse[]> {
  return apiFetch<unknown>(`/position/${positionId}/candidates`).then(
    (data) => CandidatesApiResponseSchema.parse(data)
  );
}

/**
 * PUT /candidates/:candidateId
 * Validates the outgoing payload before sending to prevent corrupted requests.
 */
export function updateCandidateStage(
  candidateId: number,
  payload: PutStageRequest
): Promise<void> {
  const validated = PutStageRequestSchema.parse(payload);
  return apiFetch<void>(`/candidates/${candidateId}`, {
    method: 'PUT',
    body: JSON.stringify(validated),
  });
}
