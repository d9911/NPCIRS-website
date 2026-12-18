import s from './Skeleton.module.scss';

import type { CSSProperties } from 'react';

type Props = { height?: CSSProperties['height']; className?: string; style?: CSSProperties };

export function Skeleton({ height, className, style }: Props) {
  return <div className={[s.skeleton, className].filter(Boolean).join(' ')} style={{ height, ...style }} aria-hidden />;
}
