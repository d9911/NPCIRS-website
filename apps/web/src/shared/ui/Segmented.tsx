import s from './Segmented.module.scss';

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div role='group' aria-label={label} className={s.group}>
      {options.map((o) => (
        <button key={o.value} type='button' aria-pressed={o.value === value} className={s.segment} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
