import { ChevronLeft } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { back } from '../platform/navigation';
import { IconButton } from './Button';
import { cx } from './cx';
import s from './Screen.module.css';

interface ScreenProps {
  title?: ReactNode;
  /** Show a back button. Pass a function to override the default `history.back()`. */
  onBack?: true | (() => void);
  actions?: ReactNode;
  /** Pinned below the scrolling content, e.g. the primary action. */
  footer?: ReactNode;
  /** Child colour that tints the screen. */
  hue?: number;
  className?: string;
  children: ReactNode;
}

/** Standard page scaffold: header, scrolling content and an optional pinned footer. */
export function Screen({ title, onBack, actions, footer, hue, className, children }: ScreenProps) {
  const hasHeader = title !== undefined || onBack !== undefined || actions !== undefined;
  return (
    <div className={cx(s.screen, className)} style={hue === undefined ? undefined : ({ '--hue': hue } as CSSProperties)}>
      {hasHeader && (
        <header className={s.header}>
          {onBack && (
            <IconButton label="Takaisin" onClick={onBack === true ? () => back() : onBack}>
              <ChevronLeft size={26} strokeWidth={2.6} />
            </IconButton>
          )}
          <h1 className={s.title}>{title}</h1>
          <div className={s.actions}>{actions}</div>
        </header>
      )}
      <main className={s.content}>{children}</main>
      {footer && <footer className={s.footer}>{footer}</footer>}
    </div>
  );
}
