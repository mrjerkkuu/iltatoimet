import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { push } from '../../platform/navigation';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { ChildRow } from '../parent/ChildRow';
import s from '../parent/rows.module.css';

export function SetupChildrenScreen() {
  const children = useAppStore((st) => st.children);
  return (
    <Screen
      title="Lapset"
      onBack
      footer={
        <Button block disabled={children.length === 0} onClick={() => push('/setup/routine')}>
          Jatka
        </Button>
      }
    >
      <p className={s.intro}>Lisää jokainen lapsi, jonka iltatoimia seurataan. Jokainen saa oman eläimen ja värin.</p>
      <div className={s.section}>
        <ul className={s.group}>
          {children.map((child) => (
            <ChildRow key={child.id} child={child} />
          ))}
          <li>
            <button type="button" className={`${s.row} ${s.add}`} onClick={() => push('/edit-child/new')}>
              <span className={s.rowIcon}>
                <Plus size={24} />
              </span>
              <span className={s.primary}>{children.length === 0 ? 'Lisää ensimmäinen lapsi' : 'Lisää lapsi'}</span>
            </button>
          </li>
        </ul>
      </div>
    </Screen>
  );
}
