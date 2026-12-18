import { Button } from './Button';
import s from './ErrorState.module.scss';

type Props = { title: string; hint?: string; retryLabel: string; onRetry?: () => void };

export function ErrorState({ title, hint, retryLabel, onRetry }: Props) {
  return (
    <div role='alert' className={s.error}>
      <strong>{title}</strong>
      {hint && <p>{hint}</p>}
      {onRetry && <Button onClick={onRetry}>{retryLabel}</Button>}
    </div>
  );
}
