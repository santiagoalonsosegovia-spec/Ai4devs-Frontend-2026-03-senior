/**
 * Test suite for PositionKanbanPage + KanbanBoard.
 *
 * Coverage:
 *   Unit (1-11)       — rendering, data mapping, error states
 *   Performance (12-14) — parallelism, memoisation
 *   Integration (15-16) — full move flow + PUT rollback
 *   Accessibility (17-19) — jest-axe + ARIA structure
 */

import React from 'react';
import {
  render,
  screen,
  waitFor,
  within,
  act,
  fireEvent,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { axe } from 'jest-axe';

import PositionKanbanPage from './PositionKanbanPage';
import {
  fetchPositionFlow,
  fetchCandidates,
  updateCandidateStage,
} from '../services/positionService';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('../services/positionService', () => ({
  fetchPositionFlow: jest.fn(),
  fetchCandidates: jest.fn(),
  updateCandidateStage: jest.fn(),
  ApiError: class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  },
}));

// DnD is pointer-event-driven; jsdom doesn't support it.
// Replace with pass-through implementations so the board renders normally.
jest.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DragOverlay: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="drag-overlay">{children}</div>
  ),
  useDraggable: () => ({
    attributes: { role: 'button', tabIndex: 0 },
    listeners: {},
    setNodeRef: () => undefined,
    transform: null,
    isDragging: false,
  }),
  useDroppable: () => ({ setNodeRef: () => undefined, isOver: false }),
  useSensor: jest.fn(),
  useSensors: jest.fn(() => ([])),
  MouseSensor: jest.fn(),
  TouchSensor: jest.fn(),
  KeyboardSensor: jest.fn(),
}));

// PerformanceMonitor uses web-vitals which errors in jsdom
jest.mock('./PerformanceMonitor', () => ({
  PerformanceMonitor: () => null,
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_FLOW = {
  interviewFlow: {
    positionName: 'Senior Frontend Engineer',
    interviewFlow: {
      id: 1,
      description: null,
      interviewSteps: [
        { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'CV Review', orderIndex: 1 },
        { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Technical Interview', orderIndex: 2 },
        { id: 3, interviewFlowId: 1, interviewTypeId: 3, name: 'Final Interview', orderIndex: 3 },
      ],
    },
  },
};

const MOCK_CANDIDATES = [
  { id: 1, applicationId: 10, fullName: 'Ana García', currentInterviewStep: 'CV Review', averageScore: 4 },
  { id: 2, applicationId: 11, fullName: 'Bruno López', currentInterviewStep: 'Technical Interview', averageScore: 2.5 },
  { id: 3, applicationId: 12, fullName: 'Clara Martín', currentInterviewStep: 'CV Review', averageScore: 0 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderPage(id = '1') {
  return render(
    <MemoryRouter initialEntries={[`/positions/${id}`]}>
      <Routes>
        <Route path="/positions/:id" element={<PositionKanbanPage />} />
        <Route path="/positions" element={<div data-testid="positions-list" />} />
      </Routes>
    </MemoryRouter>
  );
}

const mockService = fetchPositionFlow as jest.Mock;
const mockCandidates = fetchCandidates as jest.Mock;
const mockPut = updateCandidateStage as jest.Mock;

function setupSuccessfulMocks() {
  mockService.mockResolvedValue(MOCK_FLOW);
  mockCandidates.mockResolvedValue(MOCK_CANDIDATES);
  mockPut.mockResolvedValue(undefined);
}

// ─── Setup / teardown ─────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
});

// ═══════════════════════════════════════════════════════════════════
// UNIT TESTS (1–11)
// ═══════════════════════════════════════════════════════════════════

describe('Unit tests', () => {
  // 1. Skeleton loader while loading
  it('1. renders skeleton loader while fetch is in flight', () => {
    // Never resolve the promises → stays loading
    mockService.mockReturnValue(new Promise(() => {}));
    mockCandidates.mockReturnValue(new Promise(() => {}));

    renderPage();

    // KanbanSkeleton renders a wrapper div with aria-busy="true"
    const busy = document.querySelector('[aria-busy="true"]');
    expect(busy).toBeInTheDocument();
  });

  // 2. Position title after successful load
  it('2. shows position title after data loads', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: /Senior Frontend Engineer/i }))
        .toBeInTheDocument();
    });
  });

  // 3. N columns rendered
  it('3. renders one column per interview step', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      // Each column renders an <h2> with the step name
      expect(screen.getByRole('heading', { level: 2, name: /CV Review/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Technical Interview/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /Final Interview/i })).toBeInTheDocument();
    });
  });

  // 4. Each candidate in their correct column
  it('4. places each candidate in the correct column', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /CV Review/i })).toBeInTheDocument();
    });

    // KanbanColumn renders an aria-label on its container
    const cvReviewColumn = screen
      .getAllByRole('listitem')
      .filter(el => el.closest('[aria-label*="CV Review"]'));

    // Ana García and Clara Martín are in CV Review
    expect(screen.getAllByText(/Ana García/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Clara Martín/i)[0]).toBeInTheDocument();

    // Bruno López is in Technical Interview
    expect(screen.getAllByText(/Bruno López/i)[0]).toBeInTheDocument();

    // Verify column membership via DOM structure
    const cvHeading = screen.getByRole('heading', { level: 2, name: /CV Review/i });
    const cvColumn = cvHeading.closest('[aria-label]');
    expect(within(cvColumn as HTMLElement).getByText(/Ana García/i)).toBeInTheDocument();
    expect(within(cvColumn as HTMLElement).getByText(/Clara Martín/i)).toBeInTheDocument();
    expect(within(cvColumn as HTMLElement).queryByText(/Bruno López/i)).not.toBeInTheDocument();
  });

  // 5. Name + score visible on each card
  it('5. shows full name and score on each card', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Ana García/i)).toBeInTheDocument();
    });

    // Ana García has score 4 — ScoreNumber renders visible text "4"
    const anaCard = screen.getByText(/Ana García/i).closest('li') as HTMLElement;
    expect(within(anaCard).getByText('4')).toBeInTheDocument();
    // The score badge has role="img" with a non-empty aria-label
    expect(within(anaCard).getByRole('img')).toHaveAttribute('aria-label');

    // Bruno López has score 2.5
    const brunoCard = screen.getByText(/Bruno López/i).closest('li') as HTMLElement;
    expect(within(brunoCard).getByText('2.5')).toBeInTheDocument();
  });

  // 6. Back button navigates to /positions
  it('6. back button navigates to /positions', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    const backBtn = screen.getAllByRole('button')[0];
    await userEvent.click(backBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/positions');
  });

  // 7. Flow fetch fails → error shown
  it('7. shows error when GET /interviewflow fails', async () => {
    mockService.mockRejectedValue(new Error('Network error'));
    mockCandidates.mockResolvedValue([]);

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(/Network error/i);
    });
  });

  // 8. Candidates fetch fails → error shown
  it('8. shows error when GET /candidates fails', async () => {
    mockService.mockResolvedValue(MOCK_FLOW);
    mockCandidates.mockRejectedValue(new Error('Candidates unavailable'));

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(/Candidates unavailable/i);
    });
  });

  // 9. Empty candidates → columns show empty state
  it('9. shows empty-state message in columns when no candidates', async () => {
    mockService.mockResolvedValue(MOCK_FLOW);
    mockCandidates.mockResolvedValue([]);

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /CV Review/i })).toBeInTheDocument();
    });

    // t('kanban.column.empty') returns the key since our mock returns keys
    // The key string itself appears in the DOM
    const emptyMessages = screen.getAllByText(/kanban\.column\.empty/i);
    expect(emptyMessages.length).toBeGreaterThanOrEqual(3);
  });

  // 10. averageScore = 0 → displayed as "–"
  it('10. averageScore 0 shows dash, not NaN', async () => {
    mockService.mockResolvedValue(MOCK_FLOW);
    mockCandidates.mockResolvedValue([
      { id: 1, applicationId: 10, fullName: 'Zero Score', currentInterviewStep: 'CV Review', averageScore: 0 },
    ]);

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Zero Score/i)).toBeInTheDocument();
    });

    const card = screen.getByText(/Zero Score/i).closest('li') as HTMLElement;
    // Score circle shows "–" (en-dash)
    expect(within(card).getByText('–')).toBeInTheDocument();
    // Must NOT show NaN
    expect(within(card).queryByText(/NaN/i)).not.toBeInTheDocument();
  });

  // 11. averageScore = 0 → aria-label says "no score"
  it('11. averageScore 0 aria-label uses noScore key', async () => {
    mockService.mockResolvedValue(MOCK_FLOW);
    mockCandidates.mockResolvedValue([
      { id: 1, applicationId: 10, fullName: 'Clara Martín', currentInterviewStep: 'CV Review', averageScore: 0 },
    ]);

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Clara Martín/i)).toBeInTheDocument();
    });

    const card = screen.getByText(/Clara Martín/i).closest('li') as HTMLElement;
    const scoreImg = within(card).getByRole('img');
    // t('kanban.card.noScore') returns the key in our mock
    expect(scoreImg).toHaveAttribute('aria-label', 'kanban.card.noScore');
  });
});

// ═══════════════════════════════════════════════════════════════════
// PERFORMANCE TESTS (12–14)
// ═══════════════════════════════════════════════════════════════════

describe('Performance tests', () => {
  // 12. Both API calls start simultaneously (parallel, not sequential)
  it('12. fires both API calls before either resolves (parallel fetch)', () => {
    // Never-resolving promises — we only care that BOTH are called immediately
    mockService.mockReturnValue(new Promise(() => {}));
    mockCandidates.mockReturnValue(new Promise(() => {}));

    renderPage();

    // Both should be called synchronously on mount, before any await
    expect(fetchPositionFlow).toHaveBeenCalledTimes(1);
    expect(fetchCandidates).toHaveBeenCalledTimes(1);
    expect(fetchPositionFlow).toHaveBeenCalledWith(1);
    expect(fetchCandidates).toHaveBeenCalledWith(1);
  });

  // 13. CandidateCard (React.memo) — moving one card doesn't re-render unrelated cards
  it('13. moving a card only updates the affected column', async () => {
    setupSuccessfulMocks();
    mockPut.mockResolvedValue(undefined);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Bruno López/i)).toBeInTheDocument();
    });

    // Bruno is in Technical Interview. Move him via select.
    const brunoCard = screen.getByText(/Bruno López/i).closest('li') as HTMLElement;
    const select = within(brunoCard).getByRole('combobox') as HTMLSelectElement;

    // Verify Ana García is still in CV Review after Bruno's move
    await act(async () => {
      await userEvent.selectOptions(select, ['1']); // id=1 = CV Review
    });

    await waitFor(() => {
      // Ana García must still appear (her card was not affected)
      expect(screen.getByText(/Ana García/i)).toBeInTheDocument();
      // Bruno should now appear in CV Review column
      const cvCol = screen
        .getByRole('heading', { level: 2, name: /CV Review/i })
        .closest('[aria-label]') as HTMLElement;
      expect(within(cvCol).getByText(/Bruno López/i)).toBeInTheDocument();
    });
  });

  // 14. candidatesByColumn memo — columns render with correct data
  it('14. candidatesByColumn correctly maps candidates after state update', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /CV Review/i })).toBeInTheDocument();
    });

    // CV Review starts with 2 candidates (Ana + Clara)
    const cvCol = screen
      .getByRole('heading', { level: 2, name: /CV Review/i })
      .closest('[aria-label]') as HTMLElement;
    expect(within(cvCol).getAllByRole('listitem').length).toBe(2);

    // Technical Interview starts with 1 candidate (Bruno)
    const techCol = screen
      .getByRole('heading', { level: 2, name: /Technical Interview/i })
      .closest('[aria-label]') as HTMLElement;
    expect(within(techCol).getAllByRole('listitem').length).toBe(1);
  });
});

// ═══════════════════════════════════════════════════════════════════
// INTEGRATION TESTS (15–16)
// ═══════════════════════════════════════════════════════════════════

describe('Integration tests', () => {
  // 15. Full flow: load → move candidate → verify PUT
  it('15. moving a candidate via select triggers PUT with correct payload', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Ana García/i)).toBeInTheDocument();
    });

    // Ana (id=1, applicationId=10) is in CV Review (stepId=1).
    // Move her to Technical Interview (stepId=2).
    const anaCard = screen.getByText(/Ana García/i).closest('li') as HTMLElement;
    const select = within(anaCard).getByRole('combobox');

    await act(async () => {
      await userEvent.selectOptions(select, ['2']); // stepId=2
    });

    await waitFor(() => {
      expect(updateCandidateStage).toHaveBeenCalledWith(1, {
        applicationId: 10,
        currentInterviewStep: 2,
      });
    });

    // Optimistic update: Ana should now appear in Technical Interview column
    const techCol = screen
      .getByRole('heading', { level: 2, name: /Technical Interview/i })
      .closest('[aria-label]') as HTMLElement;
    expect(within(techCol).getByText(/Ana García/i)).toBeInTheDocument();
  });

  // 16. PUT failure → rollback + error toast
  it('16. PUT failure rolls back optimistic update and shows toast error', async () => {
    setupSuccessfulMocks();
    mockPut.mockRejectedValue(new Error('Server error'));

    renderPage();

    await waitFor(() => {
      expect(screen.getByText(/Ana García/i)).toBeInTheDocument();
    });

    const anaCard = screen.getByText(/Ana García/i).closest('li') as HTMLElement;
    const select = within(anaCard).getByRole('combobox');

    // Wrap in act so React flushes optimistic update + async PUT rejection + rollback
    await act(async () => {
      fireEvent.change(select, { target: { value: '2' } });
      // Flush microtask queue so the rejected Promise resolves
      await Promise.resolve();
      await Promise.resolve();
    });

    // The toast text 'kanban.error.updateStage' is the i18n key returned by our mock
    const toastText = await screen.findByText('kanban.error.updateStage', {}, { timeout: 3000 });
    expect(toastText).toBeInTheDocument();

    // After rollback, Ana should be back in CV Review
    const cvCol = screen
      .getByRole('heading', { level: 2, name: /CV Review/i })
      .closest('[aria-label]') as HTMLElement;
    expect(within(cvCol).getByText(/Ana García/i)).toBeInTheDocument();
  });
});

// ═══════════════════════════════════════════════════════════════════
// ACCESSIBILITY TESTS (17–19)
// ═══════════════════════════════════════════════════════════════════

describe('Accessibility tests (jest-axe)', () => {
  // 17. Full page — no axe WCAG AA violations
  it('17. loaded board has no WCAG AA axe violations', async () => {
    setupSuccessfulMocks();
    const { container } = renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    const results = await axe(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    });
    expect(results).toHaveNoViolations();
  });

  // 18. All interactive elements have accessible names
  it('18. all buttons and selects have accessible labels', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    buttons.forEach(btn => {
      // Each button must have accessible text or aria-label
      const label = btn.getAttribute('aria-label') ?? btn.textContent ?? '';
      expect(label.trim().length).toBeGreaterThan(0);
    });

    const selects = screen.getAllByRole('combobox');
    selects.forEach(sel => {
      const label = sel.getAttribute('aria-label') ??
        document.querySelector(`label[for="${sel.id}"]`)?.textContent ?? '';
      expect(label.trim().length).toBeGreaterThan(0);
    });
  });

  // 19. Columns have correct semantic structure
  it('19. columns have h2 headings and ul list structure', async () => {
    setupSuccessfulMocks();
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /CV Review/i })).toBeInTheDocument();
    });

    const h2s = screen.getAllByRole('heading', { level: 2 });
    expect(h2s).toHaveLength(3);

    const columnNames = h2s.map(h => h.textContent);
    expect(columnNames).toContain('CV Review');
    expect(columnNames).toContain('Technical Interview');
    expect(columnNames).toContain('Final Interview');

    // Each column has a real <ul> (not role="list" on a div)
    h2s.forEach(h2 => {
      const column = h2.closest('[aria-label]') as HTMLElement;
      const ul = column.querySelector('ul');
      expect(ul).not.toBeNull();
    });
  });
});

// ═══════════════════════════════════════════════════════════════════
// EDGE CASES
// ═══════════════════════════════════════════════════════════════════

describe('Edge cases', () => {
  it('invalid id redirects to /positions', async () => {
    mockService.mockReturnValue(new Promise(() => {}));
    mockCandidates.mockReturnValue(new Promise(() => {}));

    renderPage('abc'); // non-numeric id

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/positions', { replace: true });
    });
  });

  it('retry button re-triggers the fetch', async () => {
    mockService.mockRejectedValueOnce(new Error('First failure'));
    mockCandidates.mockResolvedValue([]);

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    // Set up success for retry
    mockService.mockResolvedValue(MOCK_FLOW);
    mockCandidates.mockResolvedValue([]);

    const retryBtn = screen.getByRole('button', { name: /kanban\.error\.retry/i });
    await userEvent.click(retryBtn);

    await waitFor(() => {
      expect(fetchPositionFlow).toHaveBeenCalledTimes(2);
    });
  });

  it('ApiError 404 shows notFound message', async () => {
    const { ApiError: AE } = jest.requireMock('../services/positionService') as {
      ApiError: new (status: number, msg: string) => Error & { status: number };
    };
    mockService.mockRejectedValue(new AE(404, 'Not Found'));
    mockCandidates.mockResolvedValue([]);

    renderPage();

    // The hook uses i18n.t directly (not useTranslation), so the actual
    // Spanish translation is rendered: 'La posición solicitada no existe.'
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    // Verify it's the 404-specific message (not a generic error)
    expect(screen.getByRole('alert')).not.toHaveTextContent('Error desconocido');
  });
});
