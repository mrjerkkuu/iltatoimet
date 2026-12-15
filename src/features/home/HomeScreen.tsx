import { Settings2 } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { formatToday, greeting } from '../../domain/evening';
import { routineProgress } from '../../domain/routine';
import { push } from '../../platform/navigation';
import { useAppStore } from '../../store/appStore';
import { useNow, useToday } from '../../store/hooks';
import { HoldButton } from '../../ui/HoldButton';
import { Moon } from '../../ui/Moon';
import { springs } from '../../ui/motion';
import { ChildCard } from './ChildCard';
import s from './HomeScreen.module.css';

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

export function HomeScreen() {
  const children = useAppStore((st) => st.children);
  const tasks = useAppStore((st) => st.tasks);
  const evening = useAppStore((st) => st.evening);
  const today = useToday();
  const now = useNow();

  const allDone =
    children.length > 0 && children.every((c) => routineProgress(tasks, evening, c.id, today).complete);

  return (
    <div className={s.home}>
      <header className={s.top}>
        <div>
          <p className={s.greeting}>{greeting(now)}</p>
          <p className={s.date}>{formatToday(now)}</p>
        </div>
        <HoldButton label="Aikuisten asetukset" onComplete={() => push('/parent')}>
          <Settings2 size={22} />
        </HoldButton>
      </header>

      <motion.section
        className={s.hero}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springs.gentle}
      >
        <Moon size={92} />
        <h1 className={s.title}>Iltatoimet</h1>
        <p className={s.subtitle}>{allDone ? 'Kaikki valmiina – hyvää yötä! 🌙' : 'Kenen iltatoimet tehdään?'}</p>
      </motion.section>

      <motion.ul className={s.grid} data-count={children.length} variants={list} initial="hidden" animate="show">
        {children.map((child) => (
          <ChildCard key={child.id} child={child} large={children.length === 1} />
        ))}
      </motion.ul>
    </div>
  );
}
