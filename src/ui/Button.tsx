import { motion, type HTMLMotionProps } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import s from './Button.module.css';
import { cx } from './cx';
import { springs } from './motion';

type Variant = 'primary' | 'soft' | 'ghost' | 'danger';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant;
  icon?: ReactNode;
  /** Stretch to the full width of the container. */
  block?: boolean;
  /** Tints a primary button with a child's colour. */
  hue?: number;
  children?: ReactNode;
}

export function Button({ variant = 'primary', icon, block, hue, className, style, children, ...rest }: ButtonProps) {
  const themed = hue === undefined ? style : ({ ...style, '--hue': hue } as CSSProperties);
  return (
    <motion.button
      type="button"
      whileTap={rest.disabled ? undefined : { scale: 0.95 }}
      transition={springs.snappy}
      className={cx(s.button, s[variant], hue !== undefined && s.themed, block && s.block, className)}
      style={themed}
      {...rest}
    >
      {icon}
      {children}
    </motion.button>
  );
}

interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Accessible name – icon-only buttons need one. */
  label: string;
  children: ReactNode;
}

export function IconButton({ label, className, children, ...rest }: IconButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      transition={springs.snappy}
      className={cx(s.icon, className)}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
