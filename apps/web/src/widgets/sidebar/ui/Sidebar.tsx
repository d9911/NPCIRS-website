import { useState } from 'react';
import { NavLink } from 'react-router';

import { InstallButton } from '@/features/install-app';
import { LanguageSelect } from '@/features/switch-language';
import { ThemeToggle } from '@/features/toggle-theme';
import { SECTIONS, SUPPLY_PATH } from '@/shared/config';
import { useT } from '@/shared/i18n';
import { Button, Icon } from '@/shared/ui';

import s from './Sidebar.module.scss';

const link = ({ isActive }: { isActive: boolean }) => [s.link, isActive && s.active].filter(Boolean).join(' ');

export function Sidebar() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <aside className={s.sidebar} data-open={open}>
      <div className={s.top}>
        <NavLink to='/' className={s.brand}>
          <img src='/favicon.svg' alt='' width={36} height={36} />
          <span>
            <strong>NPCIRS</strong>
            <small>{t('app.tagline')}</small>
          </span>
        </NavLink>
        <Button
          icon={open ? 'close' : 'menu'}
          className={s.toggle}
          aria-label={t(open ? 'nav.close' : 'nav.open')}
          aria-expanded={open}
          aria-controls='side-menu'
          onClick={() => setOpen(!open)}
        />
      </div>

      <div id='side-menu' className={s.menu}>
        {/* On phones the menu is a drawer: a click on a link closes it. */}
        <nav aria-label={t('nav.label')} onClick={() => setOpen(false)}>
          <NavLink to='/' end className={link}>
            <Icon name='dashboard' size={18} />
            {t('nav.dashboard')}
          </NavLink>

          <p className={s.group}>{t('nav.planning')}</p>
          <NavLink to={SUPPLY_PATH} className={link}>
            <Icon name='droplet' size={18} />
            {t('nav.supply')}
          </NavLink>

          <p className={s.group}>{t('nav.sections')}</p>
          <ul className={s.list}>
            {SECTIONS.filter((x) => !x.ready).map((x) => (
              <li key={x.id}>
                <NavLink to={`/${x.id}`} className={link}>
                  <Icon name='folder' size={18} />
                  {t(`section.${x.id}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.prefs}>
          <LanguageSelect />
          <ThemeToggle />
          <InstallButton />
        </div>
      </div>
    </aside>
  );
}
