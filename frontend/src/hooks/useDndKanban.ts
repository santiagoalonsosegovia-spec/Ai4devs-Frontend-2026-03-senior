import { useState, useCallback } from 'react';
import {
  DragEndEvent,
  DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import type { Candidate, KanbanColumn } from '../types/kanban';

interface UseDndKanbanParams {
  candidates: Candidate[];
  columns: KanbanColumn[];
  onStageChange: (candidateId: number, newColumn: KanbanColumn) => void;
}

interface UseDndKanbanResult {
  /** Configured dnd-kit sensors (Mouse + Touch + Keyboard) */
  sensors: ReturnType<typeof useSensors>;
  /** The candidate currently being dragged, or null */
  activeCandidate: Candidate | null;
  /** Polite screen-reader announcement for last completed drag */
  announcement: string;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
}

/**
 * Encapsulates all dnd-kit interaction logic for the kanban board.
 *
 * Extracted from KanbanBoard to keep the visual component as a pure layout
 * orchestrator, and to make the drag-and-drop behaviour independently
 * testable without mounting the full board tree.
 *
 * Sensor configuration rationale:
 * - MouseSensor 8px distance: prevents accidental drags on a regular click.
 * - TouchSensor 250ms delay / 5px tolerance: allows native page scroll on
 *   mobile without triggering a drag accidentally.
 * - KeyboardSensor: full keyboard accessibility (Space to grab, arrow keys
 *   to move, Space/Enter to drop, Escape to cancel).
 */
export function useDndKanban({
  candidates,
  columns,
  onStageChange,
}: UseDndKanbanParams): UseDndKanbanResult {
  const { t } = useTranslation();
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const cand = candidates.find((c) => String(c.id) === String(event.active.id));
      if (cand) setActiveCandidate(cand);
    },
    [candidates]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveCandidate(null);
      const { active, over } = event;
      if (!over) return;

      const candidateId = Number(active.id);
      const targetColumnId = Number(over.id);
      const targetColumn = columns.find((c) => c.id === targetColumnId);
      if (!targetColumn) return;

      const cand = candidates.find((c) => c.id === candidateId);
      if (!cand || cand.currentInterviewStep === targetColumn.name) return;

      setAnnouncement(
        t('kanban.announcement.moved', { name: cand.fullName, stage: targetColumn.name })
      );
      onStageChange(candidateId, targetColumn);
    },
    [candidates, columns, onStageChange, t]
  );

  return { sensors, activeCandidate, announcement, handleDragStart, handleDragEnd };
}
