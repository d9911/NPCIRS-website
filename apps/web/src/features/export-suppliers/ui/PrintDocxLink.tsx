import { exportDocxUrl } from '@/entities/supplier';
import { useT } from '@/shared/i18n';
import { Button, buttonClass, Icon } from '@/shared/ui';

/** "Print to Word": the official form with the saved rows. Unsaved edits would not be in it, so it waits for a save. */
export function PrintDocxLink({ code, dirty }: { code: string; dirty: boolean }) {
  const t = useT();
  if (dirty) {
    return (
      <Button icon='printer' disabled title={t('grid.printDirty')}>
        {t('grid.print')}
      </Button>
    );
  }
  return (
    <a className={buttonClass()} href={exportDocxUrl(code)} download>
      <Icon name='printer' />
      {t('grid.print')}
    </a>
  );
}
