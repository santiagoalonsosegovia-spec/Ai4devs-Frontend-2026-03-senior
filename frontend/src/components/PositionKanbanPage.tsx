import React, { useCallback, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toast, ToastContainer } from 'react-bootstrap';
import KanbanBoard from './KanbanBoard';
import { PerformanceMonitor } from './PerformanceMonitor';
import { usePositionKanban } from '../hooks/usePositionKanban';
import { TOKENS } from '../utils/kanbanTokens';
import type { KanbanColumn } from '../types/kanban';

/**
 * Page container for the position kanban board.
 * Route: /positions/:id
 *
 * Responsibilities:
 * - Read :id from URL params
 * - Orchestrate data via usePositionKanban
 * - Show dismissible toast on stage-update failure
 * - Pass navigation handler to KanbanBoard
 */
const PositionKanbanPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Security P-1: parse before hooks; guard fires after all hooks are called
  // (React rules of hooks forbid early returns before hook calls).
  const numericId = parseInt(id ?? '', 10);
  const isValidId = Number.isFinite(numericId) && numericId > 0;

  const {
    positionName,
    columns,
    candidates,
    isLoading,
    error,
    retry,
    handleStageChange,
  } = usePositionKanban(isValidId ? numericId : 0);

  const [toastError, setToastError] = useState<string | null>(null);
  const clearToast = useCallback(() => setToastError(null), []);
  const handleMove = useCallback(
    async (candidateId: number, newColumn: KanbanColumn) => {
      const ok = await handleStageChange(candidateId, newColumn);
      if (!ok) setToastError(t('kanban.error.updateStage'));
    },
    [handleStageChange, t]
  );

  // Guard: redirect AFTER all hooks so React's order-of-hooks rule is satisfied.
  // Prevents path-traversal attempts like id="../admin".
  if (!isValidId) {
    navigate('/positions', { replace: true });
    return null;
  }

  // Toast auto-dismiss is handled by React Bootstrap's built-in autohide

  return (
    <main
      id="kanban-main"
      style={{ position: 'relative', minHeight: '100vh', background: TOKENS.surface.page }}
    >
      {/* WCAG C-1: skip link — visually hidden until focused; lets keyboard users
          bypass the header and jump directly to the board content. */}
      <a href="#kanban-main" className="kanban-skip-link">
        {t('kanban.skipLink')}
      </a>
      <PerformanceMonitor />
      <KanbanBoard
        positionName={positionName}
        columns={columns}
        candidates={candidates}
        onStageChange={handleMove}
        onBack={() => navigate('/positions')}
        isLoading={isLoading}
        error={error}
        onRetry={retry}
      />

      <ToastContainer position="bottom-center" style={{ zIndex: 1000 }}>
        <Toast
          bg="danger"
          show={!!toastError}
          onClose={clearToast}
          delay={5000}
          autohide
        >
          {/* WCAG C-3: role="alert" + aria-live="assertive" so screen readers
              announce the error immediately without requiring focus. */}
          <Toast.Body
            role="alert"
            aria-live="assertive"
            className="text-white d-flex align-items-center gap-2"
          >
            <span className="flex-grow-1">{toastError}</span>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </main>
  );
};

export default PositionKanbanPage;
