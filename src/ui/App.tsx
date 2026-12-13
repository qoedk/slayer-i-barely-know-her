import { t } from '../i18n/en';
import { tick } from '../app/store';

export function App() {
  return (
    <div class="hud">
      <h1>{t('title')}</h1>
      <p>{t('tagline')}</p>
      <p class="meta">
        {t('tick')} <span data-testid="tick">{tick.value}</span> · {t('version')} {__APP_VERSION__}
      </p>
    </div>
  );
}
