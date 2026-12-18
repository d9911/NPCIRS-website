import { Icon } from './Icon';

import s from './SearchInput.module.scss';

import type { InputHTMLAttributes, Ref } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement>; rootClassName?: string };

export function SearchInput({ rootClassName, ...input }: Props) {
  return (
    <div className={[s.root, rootClassName].filter(Boolean).join(' ')}>
      <Icon name='search' className={s.icon} />
      <input className={s.input} autoComplete='off' spellCheck={false} {...input} />
    </div>
  );
}
