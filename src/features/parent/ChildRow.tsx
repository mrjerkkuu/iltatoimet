import { ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Animal } from '../../animals/Animal';
import { ANIMALS } from '../../domain/catalog';
import type { Child } from '../../domain/types';
import { push } from '../../platform/navigation';
import s from './rows.module.css';

/** A child in a settings list; opens the editor. */
export function ChildRow({ child }: { child: Child }) {
  return (
    <motion.li layout>
      <button type="button" className={s.row} onClick={() => push(`/edit-child/${child.id}`)}>
        <Animal kind={child.animal} color={child.color} progress={0.7} seed={child.id} size={46} />
        <span className={s.text}>
          <span className={s.primary}>{child.name}</span>
          <span className={s.secondary}>{ANIMALS[child.animal].label}</span>
        </span>
        <ChevronRight className={s.chevron} size={22} />
      </button>
    </motion.li>
  );
}
