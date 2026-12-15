import { motion } from 'motion/react';
import { useState } from 'react';
import type { Task } from '../../domain/types';
import { springs } from '../../ui/motion';
import s from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  done: boolean;
  /** The next task to do – highlighted so the child knows where to look. */
  current: boolean;
  onToggle: () => void;
}

const SPARKS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

export function TaskCard({ task, done, current, onToggle }: TaskCardProps) {
  // Each check gets its own spark burst; the key restarts the animation.
  const [bursts, setBursts] = useState(0);

  return (
    <motion.li layout transition={springs.gentle} className={s.item}>
      <motion.button
        type="button"
        className={s.card}
        data-done={done}
        data-current={current}
        aria-pressed={done}
        whileTap={{ scale: 0.95 }}
        transition={springs.snappy}
        onClick={() => {
          if (!done) setBursts((b) => b + 1);
          onToggle();
        }}
      >
        <span className={s.check}>
          <motion.span
            className={s.checkFill}
            initial={false}
            animate={{ scale: done ? 1 : 0 }}
            transition={springs.bouncy}
          />
          <svg viewBox="0 0 24 24" className={s.checkMark} aria-hidden>
            <motion.path
              d="M6 12.5 L10.5 17 L18.5 7.5"
              initial={false}
              animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
              transition={{ duration: 0.35, delay: done ? 0.08 : 0, ease: 'easeOut' }}
            />
          </svg>
          {bursts > 0 && (
            <span key={bursts} className={s.sparks} aria-hidden>
              {SPARKS.map((angle) => (
                <motion.i
                  key={angle}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: Math.cos(angle) * 34, y: Math.sin(angle) * 34, scale: 0.2, opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              ))}
            </span>
          )}
        </span>

        <motion.span
          key={done ? 'done' : 'open'}
          className={s.emoji}
          initial={done ? { scale: 0.6, rotate: -25 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={springs.bouncy}
          aria-hidden
        >
          {task.emoji}
        </motion.span>
        <span className={s.label}>{task.label}</span>
        {current && (
          <motion.span className={s.now} layoutId="now-badge" transition={springs.gentle}>
            Nyt
          </motion.span>
        )}
      </motion.button>
    </motion.li>
  );
}
