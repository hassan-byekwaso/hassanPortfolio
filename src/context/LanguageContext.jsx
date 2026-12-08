import { useEffect, useMemo, useState } from 'react'
import { translations } from '../i18n/translations'
import { LanguageContext } from './LanguageContextStore.js'

const getNestedValue = (dictionary, key) => key.split('.').reduce((value, part) => value?.[part], dictionary)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('pixforge_lang')
    return saved === 'fr' ? 'fr' : 'en'
  })

  useEffect(() => {
    localStorage.setItem('pixforge_lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(() => ({
    lang,
    setLang,
    t: (key) => getNestedValue(translations[lang], key) ?? key,
  }), [lang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

