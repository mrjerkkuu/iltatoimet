import { ListChecks, Plus, RotateCcw, Vibrate, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { push } from '../../platform/navigation';
import { useAppStore } from '../../store/appStore';
import { useToday } from '../../store/hooks';
import { Screen } from '../../ui/Screen';
import { ConfirmSheet } from '../../ui/Sheet';
import { Toggle } from '../../ui/Toggle';
import { ChildRow } from './ChildRow';
import s from './rows.module.css';

export function ParentScreen() {
  const children = useAppStore((st) => st.children);
  const taskCount = useAppStore((st) => st.tasks.length);
  const settings = useAppStore((st) => st.settings);
  const setSetting = useAppStore((st) => st.setSetting);
  const resetEvening = useAppStore((st) => st.resetEvening);
  const today = useToday();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Screen title="Aikuisille" onBack>
      <section className={s.section}>
        <h2 className={s.heading}>Lapset</h2>
        <ul className={s.group}>
          {children.map((child) => (
            <ChildRow key={child.id} child={child} />
          ))}
          <li>
            <button type="button" className={`${s.row} ${s.add}`} onClick={() => push('/edit-child/new')}>
              <span className={s.rowIcon}>
                <Plus size={24} />
              </span>
              <span className={s.primary}>Lisää lapsi</span>
            </button>
          </li>
        </ul>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Iltatoimet</h2>
        <ul className={s.group}>
          <li>
            <button type="button" className={s.row} onClick={() => push('/parent/tasks')}>
              <span className={s.rowIcon}>
                <ListChecks size={22} />
              </span>
              <span className={s.text}>
                <span className={s.primary}>Muokkaa tehtäviä</span>
                <span className={s.secondary}>{taskCount} tehtävää</span>
              </span>
            </button>
          </li>
          <li className={s.danger}>
            <button type="button" className={s.row} onClick={() => setConfirmReset(true)}>
              <span className={s.rowIcon}>
                <RotateCcw size={22} />
              </span>
              <span className={s.text}>
                <span className={s.primary}>Aloita ilta alusta</span>
                <span className={s.secondary}>Tyhjentää tämän illan rastit kaikilta</span>
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section className={s.section}>
        <h2 className={s.heading}>Asetukset</h2>
        <ul className={s.group}>
          <li className={s.row}>
            <span className={s.rowIcon}>
              <Volume2 size={22} />
            </span>
            <span className={`${s.text} ${s.primary}`}>Äänet</span>
            <Toggle label="Äänet" checked={settings.sound} onChange={(on) => setSetting('sound', on)} />
          </li>
          <li className={s.row}>
            <span className={s.rowIcon}>
              <Vibrate size={22} />
            </span>
            <span className={`${s.text} ${s.primary}`}>Värinä</span>
            <Toggle label="Värinä" checked={settings.haptics} onChange={(on) => setSetting('haptics', on)} />
          </li>
        </ul>
      </section>

      <p className={s.note}>
        Uusi ilta alkaa automaattisesti klo 4.00.
        <br />
        Kaikki tiedot tallennetaan vain tähän laitteeseen.
      </p>

      <ConfirmSheet
        open={confirmReset}
        title="Aloitetaanko ilta alusta?"
        message="Kaikkien lasten tämän illan rastit ja tämän illan tähdet poistetaan."
        confirmLabel="Aloita alusta"
        danger
        onConfirm={() => resetEvening(today)}
        onClose={() => setConfirmReset(false)}
      />
    </Screen>
  );
}
