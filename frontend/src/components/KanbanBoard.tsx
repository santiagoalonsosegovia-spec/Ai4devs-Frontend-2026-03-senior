import React, { useMemo } from 'react';
import './KanbanBoard.css';
import { Button } from 'react-bootstrap';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import type { KanbanBoardProps } from '../types/kanban';
import { TOKENS } from '../utils/kanbanTokens';
import { useTranslation } from 'react-i18next';
import KanbanColumn from './kanban/KanbanColumn';
import KanbanSkeleton from './kanban/KanbanSkeleton';
import { DragOverlayCard } from './kanban/CandidateCard';
import { useDndKanban } from '../hooks/useDndKanban';

// ─── KanbanBoard ──────────────────────────────────────────────────────────────

const KanbanBoard: React.FC<
  KanbanBoardProps & { isLoading?: boolean; error?: string | null; onRetry?: () => void }
> = ({
  positionName,
  columns,
  candidates,
  onStageChange,
  onBack,
  isLoading = false,
  error = null,
  onRetry,
}) => {
  const { t } = useTranslation();

  const { sensors, activeCandidate, announcement, handleDragStart, handleDragEnd } = useDndKanban({
    candidates,
    columns,
    onStageChange,
  });

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.orderIndex - b.orderIndex),
    [columns]
  );

  const candidatesByColumn = useMemo(
    () =>
      new Map(
        sortedColumns.map((col) => [
          col.id,
          candidates.filter((c) => c.currentInterviewStep === col.name),
        ])
      ),
    [sortedColumns, candidates]
  );

  if (isLoading) {
    return (
      <KanbanSkeleton
        positionName={positionName}
        columnCount={columns.length || 3}
        onBack={onBack}
      />
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        style={{
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          color: '#A32D2D',
          fontSize: TOKENS.font.md,
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: 32 }}>⚠️</span>
        <p style={{ margin: 0 }}>{error}</p>
        <button onClick={onRetry ?? (() => {})} className="kanban-retry-btn">
          {t('kanban.error.retry')}
        </button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      {/* Screen-reader live region for drag move announcements.
          "polite" is correct for routine state changes; "assertive" only for
          critical errors that require immediate attention (e.g. session expired). */}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
        }}
      >
        {announcement}
      </div>

      <div className="kanban-wrapper">
        {/* Header */}
        <div className="kanban-header" style={{ borderBottom: TOKENS.border.default }}>
          <Button
            variant="outline-secondary"
            size="sm"
            aria-label={t('kanban.backButton')}
            onClick={onBack}
            className="kanban-back-btn"
          >
            ←
          </Button>
          <h1
            className="kanban-header__title"
            title={positionName}
            style={{ color: TOKENS.text.primary }}
          >
            {positionName}
          </h1>
          <div
            aria-label={t('kanban.candidatesTotalLabel', { count: candidates.length })}
            className="kanban-header__badge"
            style={{ background: TOKENS.surface.column, border: TOKENS.border.default }}
          >
            <span style={{ fontSize: TOKENS.font.xs, color: TOKENS.text.muted, fontWeight: 400 }}>
              {t('kanban.candidatesBadge')}
            </span>
            <span style={{ fontSize: TOKENS.font.md, fontWeight: 600, color: TOKENS.text.primary }}>
              {candidates.length}
            </span>
          </div>
        </div>

        {/* Board columns */}
        <div className="kanban-board">
          <div className="kanban-columns">
            {sortedColumns.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                candidates={candidatesByColumn.get(col.id) ?? []}
                allColumns={sortedColumns}
                onStageChange={onStageChange}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Drag overlay — floating ghost that follows the cursor */}
      <DragOverlay>
        {activeCandidate ? (
          <DragOverlayCard
            candidate={activeCandidate}
            index={candidates.findIndex((c) => c.id === activeCandidate.id)}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
