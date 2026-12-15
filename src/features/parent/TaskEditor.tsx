import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { Animal } from '../../animals/Animal';
import { COLORS, TASK_EMOJIS, TASK_SUGGESTIONS } from '../../domain/catalog';
import type { Child, Task, TaskId } from '../../domain/types';
import { feedback } from '../../platform/feedback';
import { useAppStore } from '../../store/appStore';
import { Button, IconButton } from '../../ui/Button';
import { springs } from '../../ui/motion';
import { Sheet } from '../../ui/Sheet';
import s from './TaskEditor.module.css';

/** Editable, reorderable list of the evening tasks. Used in onboarding and in the grown-ups' area. */
export function TaskEditor() {
  const tasks = useAppStore((st) => st.tasks);
  const children = useAppStore((st) => st.children);
  const reorderTasks = useAppStore((st) => st.reorderTasks);
  const updateTask = useAppStore((st) => st.updateTask);
  const removeTask = useAppStore((st) => st.removeTask);
  const restoreTask = useAppStore((st) => st.restoreTask);
  const addTask = useAppStore((st) => st.addTask);

  const [emojiTarget, setEmojiTarget] = useState<TaskId | 'new' | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [newEmoji, setNewEmoji] = useState('⭐');
  const [removed, setRemoved] = useState<{ task: Task; index: number } | null>(null);

  // The undo offer disappears after a while.
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), 5000);
    return () => window.clearTimeout(timer);
  }, [removed]);

  const add = (label: string, emoji: string) => {
    if (!label.trim()) return;
    addTask({ label: label.trim(), emoji });
    feedback.tap();
  };

  const suggestions = TASK_SUGGESTIONS.filter(
    (sug) => !tasks.some((t) => t.label.toLowerCase() === sug.label.toLowerCase()),
  );

  return (
    <div className={s.editor}>
      <Reorder.Group axis="y" values={tasks.map((t) => t.id)} onReorder={reorderTasks} className={s.list}>
        <AnimatePresence initial={false}>
          {tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              kids={children}
              onEmoji={() => setEmojiTarget(task.id)}
              onLabel={(label) => updateTask(task.id, { label })}
              onRemove={() => {
                removeTask(task.id);
                setRemoved({ task, index });
              }}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>

      <form
        className={s.composer}
        onSubmit={(e) => {
          e.preventDefault();
          add(newLabel, newEmoji);
          setNewLabel('');
          setNewEmoji('⭐');
        }}
      >
        <button type="button" className={s.emojiButton} aria-label="Valitse kuva" onClick={() => setEmojiTarget('new')}>
          {newEmoji}
        </button>
        <input
          className={s.input}
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Uusi tehtävä…"
          maxLength={40}
          enterKeyHint="done"
          aria-label="Uuden tehtävän nimi"
        />
        <IconButton label="Lisää tehtävä" type="submit" className={s.addButton} disabled={!newLabel.trim()}>
          <Plus size={24} />
        </IconButton>
      </form>

      {suggestions.length > 0 && (
        <div className={s.suggestions}>
          <p className={s.suggestionsTitle}>Ehdotuksia</p>
          <motion.div className={s.chips} layout>
            <AnimatePresence initial={false}>
              {suggestions.map((sug) => (
                <motion.button
                  key={sug.label}
                  type="button"
                  layout
                  className={s.chip}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  whileTap={{ scale: 0.9 }}
                  transition={springs.snappy}
                  onClick={() => add(sug.label, sug.emoji)}
                >
                  <span aria-hidden>{sug.emoji}</span> {sug.label}
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      )}

      <EmojiSheet
        open={emojiTarget !== null}
        selected={emojiTarget === 'new' ? newEmoji : tasks.find((t) => t.id === emojiTarget)?.emoji}
        onPick={(emoji) => {
          if (emojiTarget === 'new') setNewEmoji(emoji);
          else if (emojiTarget) updateTask(emojiTarget, { emoji });
          setEmojiTarget(null);
        }}
        onClose={() => setEmojiTarget(null)}
      />

      <AnimatePresence>
        {removed && (
          <motion.div
            className={s.toast}
            role="status"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={springs.snappy}
          >
            <span>
              Poistettu: <strong>{removed.task.label}</strong>
            </span>
            <Button
              variant="ghost"
              className={s.undo}
              onClick={() => {
                restoreTask(removed.task, removed.index);
                setRemoved(null);
              }}
            >
              Kumoa
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface TaskRowProps {
  task: Task;
  kids: Child[];
  onEmoji: () => void;
  onLabel: (label: string) => void;
  onRemove: () => void;
}

function TaskRow({ task, kids, onEmoji, onLabel, onRemove }: TaskRowProps) {
  const controls = useDragControls();
  const toggleAssignee = useAppStore((st) => st.toggleAssignee);
  // Local text so the field may be empty while typing; the store only gets real names.
  const [text, setText] = useState(task.label);

  return (
    <Reorder.Item
      value={task.id}
      dragListener={false}
      dragControls={controls}
      className={s.row}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
      whileDrag={{ scale: 1.04, boxShadow: '0 20px 40px -12px rgb(0 0 0 / 0.6)', zIndex: 5 }}
    >
      <div className={s.rowMain}>
        <button
          type="button"
          className={s.handle}
          aria-label={`Siirrä tehtävää ${task.label}`}
          onPointerDown={(e) => controls.start(e)}
        >
          <GripVertical size={22} />
        </button>
        <button type="button" className={s.emojiButton} aria-label={`Vaihda kuva: ${task.label}`} onClick={onEmoji}>
          {task.emoji}
        </button>
        <input
          className={s.input}
          value={text}
          maxLength={40}
          aria-label="Tehtävän nimi"
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value.trim()) onLabel(e.target.value.trim());
          }}
          onBlur={() => !text.trim() && setText(task.label)}
        />
        <IconButton label={`Poista ${task.label}`} className={s.remove} onClick={onRemove}>
          <Trash2 size={20} />
        </IconButton>
      </div>

      {kids.length > 1 && (
        <div className={s.assignees} role="group" aria-label="Ketkä tekevät tämän">
          {kids.map((child) => {
            const active = !task.hiddenFor.includes(child.id);
            return (
              <button
                key={child.id}
                type="button"
                className={s.assignee}
                style={{ '--hue': COLORS[child.color].hue } as CSSProperties}
                aria-pressed={active}
                onClick={() => {
                  feedback.tap();
                  toggleAssignee(task.id, child.id);
                }}
              >
                <Animal kind={child.animal} color={child.color} progress={active ? 1 : 0} asleep={false} size={22} />
                {child.name}
              </button>
            );
          })}
        </div>
      )}
    </Reorder.Item>
  );
}

interface EmojiSheetProps {
  open: boolean;
  selected: string | undefined;
  onPick: (emoji: string) => void;
  onClose: () => void;
}

function EmojiSheet({ open, selected, onPick, onClose }: EmojiSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Valitse kuva">
      <div className={s.emojiGrid}>
        {TASK_EMOJIS.map((emoji) => (
          <motion.button
            key={emoji}
            type="button"
            className={s.emojiOption}
            aria-pressed={emoji === selected}
            whileTap={{ scale: 0.8 }}
            onClick={() => onPick(emoji)}
          >
            {emoji}
          </motion.button>
        ))}
      </div>
    </Sheet>
  );
}
