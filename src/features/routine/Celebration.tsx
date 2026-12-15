import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type CSSProperties } from 'react';
import { Animal } from '../../animals/Animal';
import { COLORS } from '../../domain/catalog';
import { streakOf } from '../../domain/evening';
import type { Child, DayKey } from '../../domain/types';
import { pushLayer } from '../../platform/layers';
import { back } from '../../platform/navigation';
import { Button } from '../../ui/Button';
import { springs } from '../../ui/motion';
import s from './Celebration.module.css';
import { WeekStars } from './WeekStars';

interface CelebrationProps {
  open: boolean;
  onClose: () => void;
  child: Child;
  stars: readonly DayKey[];
  today: DayKey;
}

/** The reward: the animal falls asleep, tonight's star lands in the week row. */
export function Celebration({ open, onClose, child, stars, today }: CelebrationProps) {
  useEffect(() => (open ? pushLayer(onClose) : undefined), [open, onClose]);
  const streak = streakOf(stars, today);
  const hue = COLORS[child.color].hue;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={s.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={s.card}
            style={{ '--hue': hue } as CSSProperties}
            initial={{ y: 120, scale: 0.7, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 60, scale: 0.9, opacity: 0 }}
            transition={springs.bouncy}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              className={s.animal}
              initial={{ scale: 0.3, rotate: -18, y: 30 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              transition={{ ...springs.bouncy, delay: 0.12 }}
            >
              <Animal kind={child.animal} color={child.color} progress={1} seed={child.id} size={190} />
            </motion.div>

            <motion.h2
              id="celebration-title"
              className={s.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...springs.gentle, delay: 0.25 }}
            >
              Hienoa, {child.name}!
            </motion.h2>
            <motion.p
              className={s.text}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...springs.gentle, delay: 0.35 }}
            >
              Kaikki iltatoimet on tehty. Sait tähden!
            </motion.p>

            <WeekStars stars={stars} today={today} celebrate />

            {streak >= 2 && (
              <motion.p
                className={s.streak}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...springs.bouncy, delay: 1.2 }}
              >
                {streak} iltaa putkeen! ⭐
              </motion.p>
            )}

            <Button
              block
              hue={hue}
              onClick={() => {
                onClose();
                back();
              }}
            >
              Hyvää yötä! 🌙
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
