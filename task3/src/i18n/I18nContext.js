// React glue: gives every screen `t` and the formatters for the chosen language.
// This file is complete. Screens call:  const { t, fmt, locale } = useI18n();

import { createContext, useContext, useMemo } from 'react';
import { createTranslator, loadCatalogues } from './index';
import {
  formatDate,
  formatMoney,
  formatMoneyShort,
  formatRelativeDay,
  formatWeight,
} from '../format/index';

const catalogues = loadCatalogues();
const I18nContext = createContext(null);

export function I18nProvider({ locale, digits, children }) {
  const value = useMemo(() => {
    const t = createTranslator(catalogues, locale, { digits });
    const opts = { locale, digits, t };
    return {
      locale,
      digits,
      t,
      fmt: {
        money: (paise) => formatMoney(paise, opts),
        moneyShort: (paise) => formatMoneyShort(paise, opts),
        weight: (grams) => formatWeight(grams, opts),
        date: (iso) => formatDate(iso, opts),
        relativeDay: (iso, todayIso) => formatRelativeDay(iso, todayIso, opts),
      },
    };
  }, [locale, digits]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
