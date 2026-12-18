import { featureEnabled } from '@/shared/config';
import { useTilt } from '@/shared/lib';

import s from './GlassCard.module.scss';

import type { HTMLAttributes, ReactNode } from 'react';

type Props = HTMLAttributes<HTMLElement> & {
  heading?: ReactNode;
  tilt?: boolean;
};

export function GlassCard({ heading, tilt, className, children, ...rest }: Props) {
  const tiltProps = useTilt<HTMLElement>();
  return (
    <section className={[s.card, className].filter(Boolean).join(' ')} {...(tilt && featureEnabled('tilt') ? tiltProps : {})} {...rest}>
      {heading && <h2 className={s.title}>{heading}</h2>}
      {children}
    </section>
  );
}
