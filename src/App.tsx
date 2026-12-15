import { AnimatePresence, MotionConfig, motion, type Variants } from 'motion/react';
import { useEffect } from 'react';
import { Route, Router, Switch, useLocation } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import s from './App.module.css';
import { WelcomeScreen } from './features/onboarding/WelcomeScreen';
import { SetupChildrenScreen } from './features/onboarding/SetupChildrenScreen';
import { SetupRoutineScreen } from './features/onboarding/SetupRoutineScreen';
import { HomeScreen } from './features/home/HomeScreen';
import { RoutineScreen } from './features/routine/RoutineScreen';
import { ParentScreen } from './features/parent/ParentScreen';
import { ChildEditorScreen } from './features/parent/ChildEditorScreen';
import { TasksScreen } from './features/parent/TasksScreen';
import { replace, useNavDirection, type Direction } from './platform/navigation';
import { useAppStore } from './store/appStore';
import { useHydrated } from './store/hooks';
import { Moon } from './ui/Moon';
import { NightSky } from './ui/NightSky';

export function App() {
  const hydrated = useHydrated();
  return (
    // Every motion animation follows the system “reduce motion” setting.
    <MotionConfig reducedMotion="user">
      <NightSky />
      <Router hook={useHashLocation}>
        {hydrated ? (
          <AnimatedRoutes />
        ) : (
          <div className={s.splash}>
            <Moon size={110} />
          </div>
        )}
      </Router>
    </MotionConfig>
  );
}

/** Screens slide in the direction of travel: forward from the right, back from the left. */
const page: Variants = {
  enter: (d: Direction) => ({ x: d === 0 ? 0 : `${d * 30}%`, opacity: 0, scale: d === 0 ? 0.96 : 1 }),
  center: { x: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 280, damping: 32 } },
  exit: (d: Direction) => ({
    x: d === 0 ? 0 : `${d * -18}%`,
    opacity: 0,
    scale: d === 0 ? 1.03 : 0.98,
    transition: { duration: 0.22, ease: 'easeIn' },
  }),
};

function AnimatedRoutes() {
  const [location] = useLocation();
  const direction = useNavDirection();
  const onboarded = useAppStore((st) => st.onboarded);
  const redirect = redirectFor(location, onboarded);

  useEffect(() => {
    if (redirect) replace(redirect);
  }, [redirect]);
  if (redirect) return null;

  return (
    <div className={s.stage}>
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={location}
          className={s.page}
          custom={direction}
          variants={page}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {/* Each page renders its own location, so an exiting page keeps its content. */}
          <Switch location={location}>
            <Route path="/" component={HomeScreen} />
            <Route path="/child/:id" component={RoutineScreen} />
            <Route path="/parent" component={ParentScreen} />
            <Route path="/parent/tasks" component={TasksScreen} />
            <Route path="/edit-child/:id" component={ChildEditorScreen} />
            <Route path="/welcome" component={WelcomeScreen} />
            <Route path="/setup/children" component={SetupChildrenScreen} />
            <Route path="/setup/routine" component={SetupRoutineScreen} />
            <Route>
              <RedirectHome />
            </Route>
          </Switch>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** First-time users go through onboarding; finished users never see the welcome screen again. */
function redirectFor(path: string, onboarded: boolean): string | null {
  const isSetup = /^\/(welcome|setup|edit-child)\b/.test(path);
  if (!onboarded && !isSetup) return '/welcome';
  if (onboarded && path === '/welcome') return '/';
  return null;
}

function RedirectHome() {
  useEffect(() => replace('/'), []);
  return null;
}
