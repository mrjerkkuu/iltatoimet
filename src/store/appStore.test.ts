import { beforeEach, describe, expect, it } from 'vitest';
import { routineProgress } from '../domain/routine';
import { initialState } from '../domain/defaults';
import { useAppStore } from './appStore';

const today = '2026-12-15';
const store = () => useAppStore.getState();

function setup() {
  useAppStore.setState(initialState(today));
  const aino = store().addChild({ name: 'Aino', animal: 'cat', color: 'rose' });
  const eetu = store().addChild({ name: 'Eetu', animal: 'bear', color: 'sky' });
  useAppStore.setState({ tasks: [] });
  const teeth = store().addTask({ label: 'Pese hampaat', emoji: '🪥' });
  const pajamas = store().addTask({ label: 'Pue pyjama', emoji: '👕' });
  return { aino, eetu, teeth, pajamas };
}

const progress = (childId: string, day = today) => {
  const s = store();
  return routineProgress(s.tasks, s.evening, childId, day);
};

describe('app store', () => {
  let ids: ReturnType<typeof setup>;
  beforeEach(() => {
    ids = setup();
  });

  it('awards a star exactly when the last task is checked', () => {
    expect(store().toggleDone(ids.aino, ids.teeth, today)).toEqual({ checked: true, earnedStar: false });
    expect(store().toggleDone(ids.aino, ids.pajamas, today)).toEqual({ checked: true, earnedStar: true });
    expect(store().stars[ids.aino]).toEqual([today]);
    expect(progress(ids.aino).complete).toBe(true);
  });

  it('takes the star back when a task is unchecked', () => {
    store().toggleDone(ids.aino, ids.teeth, today);
    store().toggleDone(ids.aino, ids.pajamas, today);
    expect(store().toggleDone(ids.aino, ids.pajamas, today)).toEqual({ checked: false, earnedStar: false });
    expect(store().stars[ids.aino]).toEqual([]);
  });

  it('keeps children’s progress separate', () => {
    store().toggleDone(ids.aino, ids.teeth, today);
    expect(progress(ids.aino).doneCount).toBe(1);
    expect(progress(ids.eetu).doneCount).toBe(0);
  });

  it('starts every evening from scratch automatically', () => {
    store().toggleDone(ids.aino, ids.teeth, today);
    const tomorrow = '2026-12-16';
    expect(progress(ids.aino, tomorrow).doneCount).toBe(0);

    store().toggleDone(ids.aino, ids.pajamas, tomorrow);
    expect(store().evening).toEqual({ day: tomorrow, done: { [ids.aino]: [ids.pajamas] } });
  });

  it('lets a task be skipped by one child only', () => {
    store().toggleAssignee(ids.pajamas, ids.eetu);
    expect(progress(ids.eetu).tasks.map((t) => t.label)).toEqual(['Pese hampaat']);
    expect(progress(ids.aino).total).toBe(2);

    expect(store().toggleDone(ids.eetu, ids.teeth, today).earnedStar).toBe(true);
  });

  it('cleans up everything that refers to a removed child', () => {
    store().toggleAssignee(ids.pajamas, ids.eetu);
    store().toggleDone(ids.eetu, ids.teeth, today);
    store().removeChild(ids.eetu);

    const s = store();
    expect(s.children.map((c) => c.name)).toEqual(['Aino']);
    expect(s.tasks.every((t) => t.hiddenFor.length === 0)).toBe(true);
    expect(s.evening.done).not.toHaveProperty(ids.eetu);
    expect(s.stars).not.toHaveProperty(ids.eetu);
  });

  it('reorders tasks without losing any', () => {
    const extra = store().addTask({ label: 'Juo vettä', emoji: '💧' });
    store().reorderTasks([ids.pajamas, ids.teeth]);
    expect(store().tasks.map((t) => t.id)).toEqual([ids.pajamas, ids.teeth, extra]);
  });

  it('restores a removed task to its old position', () => {
    const [first] = store().tasks;
    store().removeTask(first!.id);
    store().restoreTask(first!, 0);
    expect(store().tasks.map((t) => t.id)).toEqual([ids.teeth, ids.pajamas]);
    store().restoreTask(first!, 0); // a second undo is a no-op
    expect(store().tasks).toHaveLength(2);
  });

  it('resets tonight, including tonight’s stars', () => {
    store().toggleDone(ids.aino, ids.teeth, today);
    store().toggleDone(ids.aino, ids.pajamas, today);
    store().resetEvening(today);
    expect(progress(ids.aino).doneCount).toBe(0);
    expect(store().stars[ids.aino]).toEqual([]);
  });

  it('trims names', () => {
    store().updateChild(ids.aino, { name: '  Aino Maria ' });
    expect(store().children[0]?.name).toBe('Aino Maria');
  });
});
