import { useState, useEffect, useCallback, useRef } from "react";
import { fetchPositionFlow, fetchCandidates, updateCandidateStage } from "./api";
import type { Candidate, Column, InterviewStep } from "./types";

function slugify(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

interface UseKanbanResult {
  positionName: string;
  columns: Column[];
  candidates: Candidate[];
  isLoading: boolean;
  error: string | null;
  handleStageChange: (candidateId: string, newStep: InterviewStep) => Promise<void>;
}

export function useKanban(positionId: number | string): UseKanbanResult {
  const [positionName, setPositionName] = useState("");
  const [columns, setColumns] = useState<Column[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keep a ref to interviewSteps for the stage-change handler
  const stepsRef = useRef<InterviewStep[]>([]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    Promise.all([
      fetchPositionFlow(positionId),
      fetchCandidates(positionId),
    ])
      .then(([flowData, candidatesData]) => {
        if (cancelled) return;

        const steps = [...flowData.interviewFlow.interviewSteps].sort(
          (a, b) => a.orderIndex - b.orderIndex
        );
        stepsRef.current = steps;

        setPositionName(flowData.positionName);
        setColumns(
          steps.map((s) => ({
            id: s.id,
            name: s.name,
            orderIndex: s.orderIndex,
          }))
        );
        setCandidates(
          candidatesData.map((c) => ({
            id: slugify(c.fullName),
            fullName: c.fullName,
            currentInterviewStep: c.currentInterviewStep,
            averageScore: c.averageScore,
          }))
        );
      })
      .catch((err: unknown) => {
        if (!cancelled) setError((err as Error).message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [positionId]);

  const handleStageChange = useCallback(
    async (candidateId: string, newStep: InterviewStep) => {
      // Optimistic update
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId
            ? { ...c, currentInterviewStep: newStep.name }
            : c
        )
      );

      try {
        await updateCandidateStage(candidateId, {
          applicationId: candidateId,
          currentInterviewStep: String(newStep.id),
        });
      } catch (err) {
        // Roll back on failure
        console.error("Stage update failed:", err);
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === candidateId
              ? {
                  ...c,
                  currentInterviewStep:
                    stepsRef.current.find((s) => s.name !== newStep.name)
                      ?.name ?? c.currentInterviewStep,
                }
              : c
          )
        );
      }
    },
    []
  );

  return { positionName, columns, candidates, isLoading, error, handleStageChange };
}
