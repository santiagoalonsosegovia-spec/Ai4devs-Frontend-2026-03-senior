import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import KanbanBoard from "./KanbanBoard";
import { useKanban } from "./useKanban";

/**
 * Drop this page into your router:
 *   <Route path="/positions/:positionId/kanban" element={<KanbanPage />} />
 */
export default function KanbanPage() {
  const { positionId } = useParams<{ positionId: string }>();
  const navigate = useNavigate();

  const { positionName, columns, candidates, isLoading, error, handleStageChange } =
    useKanban(positionId ?? "");

  return (
    <KanbanBoard
      positionName={positionName}
      columns={columns}
      candidates={candidates}
      isLoading={isLoading}
      error={error}
      onStageChange={handleStageChange}
      onBack={() => navigate(-1)}
    />
  );
}
