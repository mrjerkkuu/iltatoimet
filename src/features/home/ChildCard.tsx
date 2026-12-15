import { Star } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import type { CSSProperties } from 'react';
import { Animal } from '../../animals/Animal';
import { COLORS } from '../../domain/catalog';
import type { Child } from '../../domain/types';
import { push } from '../../platform/navigation';
import { useRoutine, useStars } from '../../store/hooks';
import { springs } from '../../ui/motion';
import { ProgressSegments } from '../../ui/ProgressSegments';
import s from './ChildCard.module.css';

const pop: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.85 },
  show: { opacity: 1, y: 0, scale: 1, transition: springs.bouncy },
};

export function ChildCard({ child, large }: { child: Child; large: boolean }) {
  const routine = useRoutine(child.id);
  const stars = useStars(child.id).length;
  const hue = COLORS[child.color].hue;
  const status = routine.complete
    ? 'Valmis! 🌙'
    : routine.total === 0
      ? 'Ei tehtäviä'
      : `${routine.doneCount}/${routine.total} tehty`;

  return (
    <motion.li variants={pop}>
      <motion.button
        type="button"
        className={s.card}
        data-complete={routine.complete}
        data-large={large}
        style={{ '--hue': hue } as CSSProperties}
        whileTap={{ scale: 0.95 }}
        whileHover={{ y: -4 }}
        transition={springs.snappy}
        onClick={() => push(`/child/${child.id}`)}
        aria-label={`${child.name}: ${status}`}
      >
        <Animal kind={child.animal} color={child.color} progress={routine.ratio} seed={child.id} size={large ? 180 : 124} />
        <span className={s.nameRow}>
          <span className={s.name}>{child.name}</span>
          {stars > 0 && (
            <span className={s.stars} aria-label={`${stars} tähteä`}>
              <Star size={13} fill="currentColor" strokeWidth={0} />
              {stars}
            </span>
          )}
        </span>
        <ProgressSegments done={routine.doneCount} total={routine.total} hue={hue} />
        <span className={s.status}>{status}</span>
      </motion.button>
    </motion.li>
  );
}
