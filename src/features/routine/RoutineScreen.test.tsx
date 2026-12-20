import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';
import { initialState } from '../../domain/defaults';
import { eveningOf } from '../../domain/evening';
import { useAppStore } from '../../store/appStore';
import { RoutineScreen } from './RoutineScreen';

// Sounds, haptics and the canvas confetti need browser APIs jsdom lacks.
vi.mock('../../platform/feedback', () => ({
  feedback: { check: vi.fn(), uncheck: vi.fn(), complete: vi.fn(), tap: vi.fn() },
}));
vi.mock('../../ui/Confetti', () => ({ Confetti: () => null }));

function renderRoutine() {
  const store = useAppStore.getState();
  useAppStore.setState({ ...initialState(eveningOf(new Date())), tasks: [] });
  const childId = store.addChild({ name: 'Aino', animal: 'fox', color: 'sky' });
  store.addTask({ label: 'Pese hampaat', emoji: '🪥' });
  store.addTask({ label: 'Pue pyjama', emoji: '👕' });

  const { hook } = memoryLocation({ path: `/child/${childId}` });
  render(
    <Router hook={hook}>
      <Route path="/child/:id" component={RoutineScreen} />
    </Router>,
  );
  return childId;
}

const taskButton = (label: RegExp) => screen.getByRole('button', { name: label });

describe('RoutineScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('checks tasks off, updates the progress and celebrates the finished evening', async () => {
    const user = userEvent.setup();
    const childId = renderRoutine();

    expect(screen.getByRole('heading', { name: 'Aino' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

    await user.click(taskButton(/Pese hampaat/));
    expect(taskButton(/Pese hampaat/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');

    await user.click(taskButton(/Pue pyjama/));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');

    // The celebration waits a moment so the last checkmark can land first.
    const dialog = await screen.findByRole('dialog', {}, { timeout: 2000 });
    expect(within(dialog).getByText(/Hienoa, Aino!/)).toBeInTheDocument();
    expect(useAppStore.getState().stars[childId]).toHaveLength(1);
  });

  it('lets a task be unchecked again, which takes the star back', async () => {
    const user = userEvent.setup();
    const childId = renderRoutine();

    await user.click(taskButton(/Pese hampaat/));
    await user.click(taskButton(/Pue pyjama/));
    await user.click(taskButton(/Pue pyjama/));

    expect(taskButton(/Pue pyjama/)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(useAppStore.getState().stars[childId] ?? []).toHaveLength(0);
  });
});
