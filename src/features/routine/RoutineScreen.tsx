import { Star } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'wouter';
import { Animal } from '../../animals/Animal';
import { COLORS } from '../../domain/catalog';
import type { RoutineProgress } from '../../domain/routine';
import type { Child, Task, TaskId } from '../../domain/types';
import { feedback } from '../../platform/feedback';
import { useAppStore } from '../../store/appStore';
import { useChild, useRoutine, useStars, useToday } from '../../store/hooks';
import { Confetti } from '../../ui/Confetti';
import { springs } from '../../ui/motion';
import { ProgressSegments } from '../../ui/ProgressSegments';
import { Screen } from '../../ui/Screen';
import { Celebration } from './Celebration';
import s from './RoutineScreen.module.css';
import { TaskCard } from './TaskCard';

/** Pause between a checkmark landing and the list re-sorting, so children see what they did. */
const RESORT_DELAY_MS = 550;
/** Pause between the last checkmark and the celebration. */
const CELEBRATE_DELAY_MS = 700;

export function RoutineScreen() {
  const { id } = useParams<{ id: string }>();
  const child = useChild(id);
  if (!child) {
    return (
      <Screen onBack title="Hups!">
        <p className={s.missing}>Tätä lasta ei löytynyt.</p>
      </Screen>
    );
  }
  return <Routine child={child} />;
}

/** Unfinished tasks first, then finished ones – both in the parent's order. */
function sortedIds(routine: RoutineProgress): TaskId[] {
  const open = routine.tasks.filter((t) => !routine.done.has(t.id));
  const done = routine.tasks.filter((t) => routine.done.has(t.id));
  return [...open, ...done].map((t) => t.id);
}

function Routine({ child }: { child: Child }) {
  const routine = useRoutine(child.id);
  const stars = useStars(child.id);
  const today = useToday();
  const toggleDone = useAppStore((st) => st.toggleDone);
  const hue = COLORS[child.color].hue;

  const [celebrating, setCelebrating] = useState(false);
  const [burst, setBurst] = useState(0);
  const celebrateTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(celebrateTimer.current), []);

  // The displayed order trails the real one by a moment (see RESORT_DELAY_MS).
  const order = sortedIds(routine);
  const orderKey = order.join();
  const [shownKey, setShownKey] = useState(orderKey);
  useEffect(() => {
    const timer = window.setTimeout(() => setShownKey(orderKey), RESORT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [orderKey]);
  const byId = new Map(routine.tasks.map((t) => [t.id, t]));
  // Fall back to the live order whenever tasks were added or removed meanwhile.
  const shown = shownKey.split(',').filter((taskId) => byId.has(taskId));
  const visible: Task[] = (shown.length === routine.tasks.length ? shown : order).map((taskId) => byId.get(taskId)!);
  const firstOpen = visible.find((t) => !routine.done.has(t.id));

  const toggle = (task: Task) => {
    const { checked, earnedStar } = toggleDone(child.id, task.id, today);
    if (checked) feedback.check(routine.doneCount + 1);
    else feedback.uncheck();

    if (earnedStar) {
      celebrateTimer.current = window.setTimeout(() => {
        feedback.complete();
        setCelebrating(true);
        setBurst((b) => b + 1);
      }, CELEBRATE_DELAY_MS);
    }
  };

  const remaining = routine.total - routine.doneCount;
  const status =
    routine.total === 0
      ? 'Ei vielä iltatoimia. Aikuinen voi lisätä niitä asetuksista.'
      : routine.complete
        ? 'Kaikki tehty – hyvää yötä! 🌙'
        : routine.doneCount === 0
          ? 'Mistä aloitetaan?'
          : remaining === 1
            ? 'Enää yksi jäljellä!'
            : routine.ratio >= 0.5
              ? `Hienoa! Vielä ${remaining} jäljellä.`
              : `Hyvä alku! Vielä ${remaining} jäljellä.`;

  return (
    <Screen
      title={child.name}
      onBack
      hue={hue}
      actions={
        <span className={s.starChip} aria-label={`${stars.length} tähteä`}>
          <Star size={16} fill="currentColor" strokeWidth={0} />
          {stars.length}
        </span>
      }
    >
      <section className={s.hero}>
        <div className={s.spotlight} data-complete={routine.complete} aria-hidden />
        <motion.div
          animate={routine.complete ? { scale: [1, 1.14, 1], rotate: [0, -4, 0] } : { scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <Animal
            kind={child.animal}
            color={child.color}
            progress={routine.ratio}
            seed={child.id}
            size={176}
            label={`${child.name}: ${routine.doneCount} / ${routine.total} tehty`}
          />
        </motion.div>
        <p className={s.count} aria-live="polite">
          <motion.strong key={routine.doneCount} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springs.bouncy}>
            {routine.doneCount}
          </motion.strong>
          <span> / {routine.total}</span>
        </p>
        <div className={s.progress}>
          <ProgressSegments done={routine.doneCount} total={routine.total} hue={hue} label="Iltatoimien edistyminen" />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={status}
            className={s.status}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {status}
          </motion.p>
        </AnimatePresence>
      </section>

      <LayoutGroup>
        <ul className={s.list}>
          {visible.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              done={routine.done.has(task.id)}
              current={task === firstOpen}
              onToggle={() => toggle(task)}
            />
          ))}
        </ul>
      </LayoutGroup>

      <Celebration
        open={celebrating}
        onClose={() => setCelebrating(false)}
        child={child}
        stars={stars}
        today={today}
      />
      <Confetti burst={burst} hues={[hue, hue + 40]} />
    </Screen>
  );
}
