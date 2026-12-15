import { Star } from 'lucide-react';
import { motion } from 'motion/react';
import { WEEKDAY_SHORT, weekOf } from '../../domain/evening';
import type { DayKey } from '../../domain/types';
import { springs } from '../../ui/motion';
import s from './WeekStars.module.css';

interface WeekStarsProps {
  stars: readonly DayKey[];
  today: DayKey;
  /** Spin tonight's star into place. */
  celebrate?: boolean;
}

/** Monday–Sunday row: a golden star for every finished evening this week. */
export function WeekStars({ stars, today, celebrate }: WeekStarsProps) {
  const earned = new Set(stars);
  return (
    <ol className={s.week} aria-label="Tämän viikon tähdet">
      {weekOf(today).map((day, i) => {
        const has = earned.has(day);
        const isToday = day === today;
        return (
          <li key={day} className={s.day} data-earned={has} data-today={isToday}>
            <motion.span
              className={s.star}
              initial={celebrate && isToday ? { scale: 0, rotate: -220 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...springs.bouncy, delay: 0.7 }}
            >
              <Star size={24} fill={has ? 'currentColor' : 'none'} strokeWidth={has ? 0 : 1.6} />
            </motion.span>
            <span className={s.label}>
              {WEEKDAY_SHORT[i]}
              <span className="visually-hidden">{has ? ': tähti' : ''}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
