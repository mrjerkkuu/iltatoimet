import { completeSetup } from './completeSetup';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { TaskEditor } from '../parent/TaskEditor';
import { useAppStore } from '../../store/appStore';
import s from '../parent/rows.module.css';

export function SetupRoutineScreen() {
  const hasTasks = useAppStore((st) => st.tasks.length > 0);
  return (
    <Screen
      title="Iltatoimet"
      onBack
      footer={
        <Button block disabled={!hasTasks} onClick={completeSetup}>
          Valmis – aloitetaan! 🌙
        </Button>
      }
    >
      <p className={s.intro}>Nämä tehdään joka ilta. Muokkaa, järjestä raahaamalla tai lisää omia.</p>
      <TaskEditor />
    </Screen>
  );
}
