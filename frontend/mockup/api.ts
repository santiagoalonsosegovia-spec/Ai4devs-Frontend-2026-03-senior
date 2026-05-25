import type {
  PositionFlowResponse,
  CandidateResponse,
  UpdateStagePayload,
} from "./types";

const BASE_URL = process.env.REACT_APP_API_BASE_URL ?? "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

/** GET /positions/:id/interviewFlow */
export function fetchPositionFlow(positionId: number | string): Promise<PositionFlowResponse> {
  return apiFetch<PositionFlowResponse>(`/positions/${positionId}/interviewFlow`);
}

/** GET /positions/:id/candidates */
export function fetchCandidates(positionId: number | string): Promise<CandidateResponse[]> {
  return apiFetch<CandidateResponse[]>(`/positions/${positionId}/candidates`);
}

/** PUT /candidates/:id/stage */
export function updateCandidateStage(
  candidateId: number | string,
  payload: UpdateStagePayload
): Promise<void> {
  return apiFetch<void>(`/candidates/${candidateId}/stage`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
