import { CalendarHeart, Lock, Sparkles } from 'lucide-react';
import { motion, type Variants } from 'motion/react';
import { useEffect, useState } from 'react';
import { Animal } from '../../animals/Animal';
import { ANIMALS, COLORS } from '../../domain/catalog';
import type { AnimalKind, ColorId } from '../../domain/types';
import { push } from '../../platform/navigation';
import { Button } from '../../ui/Button';
import { springs } from '../../ui/motion';
import s from './WelcomeScreen.module.css';

const DEMO_STEPS = [0, 0.34, 0.67, 1, 1];
const kinds = Object.keys(ANIMALS) as AnimalKind[];
const colors = Object.keys(COLORS) as ColorId[];

const stagger: Variants = { show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: springs.gentle },
};

export function WelcomeScreen() {
  // A small demo loop: the animal fills up, falls asleep, and a new friend appears.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((t) => t + 1), 1300);
    return () => window.clearInterval(timer);
  }, []);
  const round = Math.floor(tick / DEMO_STEPS.length);
  const progress = DEMO_STEPS[tick % DEMO_STEPS.length]!;

  return (
    <motion.div className={s.welcome} variants={stagger} initial="hidden" animate="show">
      <motion.div className={s.demo} variants={rise}>
        <motion.div
          key={round}
          initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={springs.bouncy}
        >
          <Animal
            kind={kinds[(round + 3) % kinds.length]!}
            color={colors[round % colors.length]!}
            progress={progress}
            size={190}
          />
        </motion.div>
      </motion.div>

      <motion.h1 className={s.title} variants={rise}>
        Iltatoimet
      </motion.h1>
      <motion.p className={s.lead} variants={rise}>
        Jokainen tehty iltatoimi täyttää lapsen oman eläimen väreillä. Kun kaikki on tehty, eläin nukahtaa.
      </motion.p>

      <motion.ul className={s.features} variants={stagger}>
        <motion.li variants={rise}>
          <Sparkles size={22} />
          Oma eläin ja väri jokaiselle lapselle
        </motion.li>
        <motion.li variants={rise}>
          <CalendarHeart size={22} />
          Uusi ilta alkaa itsestään, ja tähdet kertyvät
        </motion.li>
        <motion.li variants={rise}>
          <Lock size={22} />
          Tiedot pysyvät vain tällä laitteella
        </motion.li>
      </motion.ul>

      <motion.div className={s.action} variants={rise}>
        <Button block onClick={() => push('/setup/children')}>
          Aloitetaan
        </Button>
      </motion.div>
    </motion.div>
  );
}
