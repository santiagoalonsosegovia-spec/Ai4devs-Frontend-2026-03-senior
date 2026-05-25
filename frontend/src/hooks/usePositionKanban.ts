import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchPositionFlow, fetchCandidates, updateCandidateStage, ApiError } from '../services/positionService';
import i18n from '../i18n/config';
import type { Candidate, KanbanColumn, InterviewStep } from '../types/kanban';

interface UsePositionKanbanResult {
  /** Title of the position shown in the board header */
  positionName: string;
  /** Ordered interview steps — one per column */
  columns: KanbanColumn[];
  /** All candidates for this position */
  candidates: Candidate[];
  /** True while the initial parallel fetch is in flight */
  isLoading: boolean;
  /** Non-null when the fetch failed — display to user + offer retry */
  error: string | null;
  /** Call to retry the failed initial fetch */
  retry: () => void;
  /**
   * Moves a candidate to a new column.
   * Applies an optimistic update immediately and rolls back on API failure.
   * Returns true on success, false on failure.
   */
  handleStageChange: (candidateId: number, newColumn: KanbanColumn) => Promise<boolean>;
}

/**
 * Gestiona el estado y las operaciones del tablero kanban de candidatos
 * para una posición específica.
 *
 * **Por qué existe como hook separado del componente visual:**
 * Separa la lógica de negocio (fetch, estado, mutaciones) del renderizado,
 * lo que permite:
 * 1. Testear la lógica de forma aislada sin montar el árbol React.
 * 2. Reutilizar el mismo estado en una vista alternativa (ej: lista, tabla)
 *    sin duplicar código.
 *
 * **Por qué devuelve un objeto y no un array:**
 * El consumidor puede desestructurar solo lo que necesita sin depender del
 * orden de los elementos, lo que hace el código más legible y mantenible.
 *
 * **Por qué el PUT es optimista:**
 * Actualiza la UI antes de esperar la respuesta de la API para minimizar la
 * latencia percibida (INP). Si el PUT falla, se revierte al valor capturado
 * ANTES del update — no al estado en el momento del error, que podría haber
 * cambiado por otra operación concurrente.
 *
 * **Por qué Promise.all y no await secuencial:**
 * `fetchPositionFlow` y `fetchCandidates` son independientes entre sí.
 * Hacerlos secuenciales duplicaría el tiempo de carga sin beneficio alguno.
 *
 * @param positionId - ID de la posición cuyo kanban se gestiona.
 *   Acepta `string` porque proviene de `useParams<{ id: string }>`.
 * @returns Objeto nombrado con el estado del tablero y los handlers de interacción.
 *
 * @example
 * const { columns, candidates, isLoading, error, handleStageChange } =
 *   usePositionKanban(id);
 */
export function usePositionKanban(positionId: string | number): UsePositionKanbanResult {
  const [positionName, setPositionName] = useState('');
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Incrementing this triggers a re-fetch (used by retry()).
  // A boolean toggle would also work but a counter is clearer when debugging.
  const [fetchTrigger, setFetchTrigger] = useState(0);

  // Stable ref to the full InterviewStep list. Stored in a ref (not state)
  // so that handleStageChange always reads the latest steps without needing
  // to be in its dependency array — avoiding stale closure issues.
  const stepsRef = useRef<InterviewStep[]>([]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    // Both requests start simultaneously. Each updates its own state slice as
    // soon as it resolves (LCP optimisation: positionName renders before
    // candidates arrive). isLoading turns false only when both settle.
    const flowPromise = fetchPositionFlow(positionId).then((flowResponse) => {
      if (cancelled) return;
      // The controller wraps the service result: { interviewFlow: { positionName, interviewFlow: {...} } }
      const { positionName: name, interviewFlow } = flowResponse.interviewFlow;
      const sortedSteps = [...interviewFlow.interviewSteps].sort(
        (a, b) => a.orderIndex - b.orderIndex
      );
      stepsRef.current = sortedSteps;
      setPositionName(name);
      setColumns(sortedSteps.map((s) => ({ id: s.id, name: s.name, orderIndex: s.orderIndex })));
    });

    const candidatesPromise = fetchCandidates(positionId).then((candidatesData) => {
      if (cancelled) return;
      setCandidates(
        candidatesData.map((c) => ({
          id: c.id,
          applicationId: c.applicationId,
          fullName: c.fullName,
          currentInterviewStep: c.currentInterviewStep,
          averageScore: c.averageScore,
        }))
      );
    });

    Promise.all([flowPromise, candidatesPromise])
      .catch((err: unknown) => {
        if (!cancelled) {
          const t = i18n.t as (k: string) => string;
          if (err instanceof ApiError) {
            const key =
              err.status === 401 ? 'kanban.error.unauthorized' :
              err.status === 403 ? 'kanban.error.forbidden' :
              err.status === 404 ? 'kanban.error.notFound' :
              err.status === 429 ? 'kanban.error.rateLimit' :
              err.status >= 500  ? 'kanban.error.server' :
              'kanban.error.loadFailed';
            setError(t(key));
          } else {
            setError(err instanceof Error ? err.message : t('kanban.error.loadFailed'));
          }
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      // If the component unmounts while the fetch is in flight, React will not
      // cancel the promise. Without this flag, calling setState on an unmounted
      // component causes memory leaks and warnings in dev mode.
      cancelled = true;
    };
  }, [positionId, fetchTrigger]);

  const handleStageChange = useCallback(
    async (candidateId: number, newColumn: KanbanColumn): Promise<boolean> => {
      const previous = candidates.find((c) => c.id === candidateId);
      if (!previous) return false;

      const targetStep = stepsRef.current.find((s) => s.id === newColumn.id);
      if (!targetStep) return false;

      // Optimistic update — move candidate to new column immediately.
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidateId ? { ...c, currentInterviewStep: newColumn.name } : c
        )
      );

      try {
        await updateCandidateStage(candidateId, {
          applicationId: previous.applicationId,
          currentInterviewStep: targetStep.id,
        });
        return true;
      } catch {
        // Rollback to the captured previous step
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === candidateId
              ? { ...c, currentInterviewStep: previous.currentInterviewStep }
              : c
          )
        );
        return false;
      }
    },
    [candidates]
  );

  const retry = useCallback(() => setFetchTrigger((t) => t + 1), []);

  return {
    positionName,
    columns,
    candidates,
    isLoading,
    error,
    retry,
    handleStageChange,
  };
}
