import { Screen } from '../../ui/Screen';
import { TaskEditor } from './TaskEditor';
import s from './rows.module.css';

export function TasksScreen() {
  return (
    <Screen title="Iltatoimet" onBack>
      <p className={s.intro}>Muutokset tallentuvat heti. Järjestä tehtäviä raahaamalla kahvasta.</p>
      <TaskEditor />
    </Screen>
  );
}
