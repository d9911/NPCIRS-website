import s from './Backdrop.module.scss';

/** Slow color blobs behind the glass. Purely decorative. */
export function Backdrop() {
  return (
    <div className={s.backdrop} aria-hidden>
      <div className={s.blob} />
      <div className={s.blob} />
      <div className={s.blob} />
      <div className={s.grain} />
    </div>
  );
}
