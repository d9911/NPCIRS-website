import s from './Button.module.scss';
import { Icon, type IconName } from './Icon';

import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'glass';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  icon?: IconName;
};

/** Button look for links and file-input labels that act like buttons. */
export const buttonClass = (variant: Variant = 'glass', iconOnly = false) => [s.button, s[variant], iconOnly && s.iconOnly].filter(Boolean).join(' ');

export function Button({ variant = 'glass', icon, className, children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={[buttonClass(variant, !children), className].filter(Boolean).join(' ')} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
