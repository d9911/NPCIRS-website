import { useT } from '@/shared/i18n';
import { Button } from '@/shared/ui';

import { useInstallPrompt } from '../model/install-prompt';

export function InstallButton() {
  const t = useT();
  const install = useInstallPrompt();
  if (!install) return null;
  return <Button icon='download' aria-label={t('pref.install')} title={t('pref.install')} onClick={() => void install()} />;
}
