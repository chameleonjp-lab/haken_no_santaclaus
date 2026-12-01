import messages from './messages.json'
export type Lang = keyof typeof messages
export type Key = keyof typeof messages.ja
export const names: Record<Lang, string> = {
  ja: '日本語',
  en: 'English',
  es: 'Español',
  'pt-BR': 'Português',
  'zh-Hans': '简体中文',
  fr: 'Français',
  de: 'Deutsch',
  ko: '한국어',
  ru: 'Русский',
  it: 'Italiano',
  'zh-Hant': '繁體中文',
  id: 'Indonesia',
  tr: 'Türkçe',
  vi: 'Tiếng Việt',
  th: 'ไทย',
}
export function detect(saved: string, languages: readonly string[]): Lang {
  if (Object.hasOwn(names, saved)) return saved as Lang
  for (const s of languages) {
    const code = s.toLowerCase()
    if (code.startsWith('zh'))
      return /hant|tw|hk|mo/.test(code) ? 'zh-Hant' : 'zh-Hans'
    if (code.startsWith('pt')) return 'pt-BR'
    const key = code.split('-')[0]
    if (Object.hasOwn(names, key)) return key as Lang
  }
  return 'ja'
}
export function translator(lang: Lang) {
  return (key: Key): string => messages[lang][key]
}
