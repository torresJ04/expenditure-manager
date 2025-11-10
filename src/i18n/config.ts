import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enTranslations from './locales/en.json'
import ptBRTranslations from './locales/pt-BR.json'

// Get saved language or default to system language
const savedLanguage = localStorage.getItem('language')
const defaultLanguage = savedLanguage || (navigator.language.startsWith('pt') ? 'pt-BR' : 'en')

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: enTranslations
      },
      'pt-BR': {
        translation: ptBRTranslations
      }
    },
    lng: defaultLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

export default i18n

