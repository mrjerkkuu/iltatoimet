import { Check, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type CSSProperties } from 'react';
import { useParams } from 'wouter';
import { Animal } from '../../animals/Animal';
import { ANIMALS, COLORS, defaultLook } from '../../domain/catalog';
import type { AnimalKind, Child, ColorId } from '../../domain/types';
import { feedback } from '../../platform/feedback';
import { back } from '../../platform/navigation';
import { useAppStore } from '../../store/appStore';
import { Button } from '../../ui/Button';
import { springs } from '../../ui/motion';
import { Screen } from '../../ui/Screen';
import { ConfirmSheet } from '../../ui/Sheet';
import s from './ChildEditorScreen.module.css';

type Draft = Omit<Child, 'id'>;

export function ChildEditorScreen() {
  const { id } = useParams<{ id: string }>();
  const children = useAppStore((st) => st.children);
  const existing = children.find((c) => c.id === id);
  // Keying by id gives every child a fresh form state.
  return <ChildEditor key={id} existing={existing} siblings={children.length} />;
}

function ChildEditor({ existing, siblings }: { existing: Child | undefined; siblings: number }) {
  const addChild = useAppStore((st) => st.addChild);
  const updateChild = useAppStore((st) => st.updateChild);
  const removeChild = useAppStore((st) => st.removeChild);

  const [draft, setDraft] = useState<Draft>(() => existing ?? { name: '', ...defaultLook(siblings) });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const hue = COLORS[draft.color].hue;
  const valid = draft.name.trim().length > 0;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    feedback.tap();
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const save = () => {
    if (!valid) return;
    if (existing) updateChild(existing.id, draft);
    else addChild(draft);
    back();
  };

  return (
    <Screen
      title={existing ? 'Muokkaa' : 'Uusi lapsi'}
      onBack
      hue={hue}
      footer={
        <Button block hue={hue} disabled={!valid} icon={<Check size={22} />} onClick={save}>
          Tallenna
        </Button>
      }
    >
      <div className={s.preview}>
        <div className={s.glow} aria-hidden />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={draft.animal}
            initial={{ scale: 0.3, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.3, opacity: 0, rotate: 20 }}
            transition={springs.bouncy}
          >
            <Animal kind={draft.animal} color={draft.color} progress={0.62} size={150} seed={existing?.id} />
          </motion.div>
        </AnimatePresence>
        <motion.p key={draft.name.trim() || 'empty'} className={s.previewName} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          {draft.name.trim() || ' '}
        </motion.p>
      </div>

      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className={s.field}>
          <span className={s.label}>Nimi</span>
          <input
            className={s.input}
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            placeholder="Lapsen nimi"
            maxLength={24}
            autoComplete="off"
            enterKeyHint="done"
            autoFocus={!existing}
          />
        </label>

        <fieldset className={s.field}>
          <legend className={s.label}>Eläin</legend>
          <div className={s.animals}>
            {(Object.keys(ANIMALS) as AnimalKind[]).map((kind) => (
              <motion.button
                key={kind}
                type="button"
                className={s.option}
                aria-pressed={draft.animal === kind}
                aria-label={ANIMALS[kind].label}
                whileTap={{ scale: 0.88 }}
                transition={springs.snappy}
                onClick={() => set('animal', kind)}
              >
                <Animal kind={kind} color={draft.color} progress={draft.animal === kind ? 1 : 0.55} asleep={false} size={50} />
                <span>{ANIMALS[kind].label}</span>
              </motion.button>
            ))}
          </div>
        </fieldset>

        <fieldset className={s.field}>
          <legend className={s.label}>Väri</legend>
          <div className={s.colors}>
            {(Object.keys(COLORS) as ColorId[]).map((color) => (
              <motion.button
                key={color}
                type="button"
                className={s.swatch}
                style={{ '--swatch-hue': COLORS[color].hue, '--swatch-lift': COLORS[color].lift ?? 0 } as CSSProperties}
                aria-pressed={draft.color === color}
                aria-label={COLORS[color].label}
                whileTap={{ scale: 0.85 }}
                transition={springs.snappy}
                onClick={() => set('color', color)}
              >
                {draft.color === color && (
                  <motion.span layoutId="swatch-ring" className={s.ring} transition={springs.bouncy} />
                )}
              </motion.button>
            ))}
          </div>
        </fieldset>

        {existing && siblings > 1 && (
          <Button variant="ghost" className={s.delete} icon={<Trash2 size={20} />} onClick={() => setConfirmDelete(true)}>
            Poista {existing.name}
          </Button>
        )}
      </form>

      {existing && (
        <ConfirmSheet
          open={confirmDelete}
          title={`Poistetaanko ${existing.name}?`}
          message="Lapsen tähdet ja asetukset poistetaan pysyvästi."
          confirmLabel="Poista"
          danger
          onConfirm={() => {
            removeChild(existing.id);
            back();
          }}
          onClose={() => setConfirmDelete(false)}
        />
      )}
    </Screen>
  );
}
