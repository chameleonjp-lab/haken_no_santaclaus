// Japanese and Chinese are written without spaces, so browsers may break a line between
// any two characters ("盗まれ / る"). Split text into phrases such as "荷物を" and "盗まれる。",
// put <wbr> between them and keep each phrase together with CSS word-break: keep-all.
const HAN = /\p{Script=Han}/u
const HIRAGANA = /^[\p{Script=Hiragana}ー〜]+$/u
const KATAKANA = /^[\p{Script=Katakana}ー・]+$/u
const CLOSING = /^[、。，．,.!?！？）)」』】〕〉》・ー…‥:：;；%％]/
const OPENING = /[（(「『【〔〈《]$/
const DIGIT = /[0-9０-９]$/
const NEEDS_PHRASES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u

const segmenters = new Map<string, Intl.Segmenter | null>()
function segmenter(lang: string) {
  if (!segmenters.has(lang))
    segmenters.set(lang, typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(lang, { granularity: 'word' }) : null)
  return segmenters.get(lang)
}

export const usesPhrases = (lang: string) => lang === 'ja' || lang.startsWith('zh')

export function phrases(text: string, lang: string): string[] {
  const words = segmenter(lang)
  if (!words || !NEEDS_PHRASES.test(text)) return [text]
  const out: string[] = []
  for (const { segment } of words.segment(text)) {
    const previous = out.at(-1)
    const attach = previous !== undefined && (
      /^\s/.test(segment) || /\s$/.test(previous) ? false
        : CLOSING.test(segment) || HIRAGANA.test(segment) || OPENING.test(previous) ||
          (DIGIT.test(previous) && HAN.test(segment[0])) ||
          (KATAKANA.test(segment) && KATAKANA.test(previous.slice(-1))))
    if (attach) out[out.length - 1] += segment
    else out.push(segment)
  }
  return out
}

const SKIP = 'script,style,textarea,input,select,option,svg,title,[data-no-phrases]'
// The label written directly in a button, link or heading names it; a <wbr> would add a space to
// that name ("ルートを 描く") for screen readers. Such labels are short and keep CSS keep-all alone.
// Longer text nested inside them, such as a rental card's description, is still split.
const LABEL = 'button,a,summary,label,h1,h2,h3,[role=button]'
const made = new WeakSet<Node>()

function split(node: Text, lang: string) {
  const text = node.data
  if (made.has(node) || text.length < 4 || node.parentElement?.closest(SKIP) || node.parentElement?.matches(LABEL)) return
  const parts = phrases(text, lang)
  if (parts.length < 2) return
  const fragment = document.createDocumentFragment()
  parts.forEach((part, i) => {
    if (i) fragment.append(document.createElement('wbr'))
    const piece = document.createTextNode(part)
    made.add(piece)
    fragment.append(piece)
  })
  node.replaceWith(fragment)
}

function walk(root: Node, lang: string) {
  if (root.nodeType === Node.TEXT_NODE) return split(root as Text, lang)
  if (!(root instanceof Element) || root.closest(SKIP)) return
  const texts: Text[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text)
  for (const t of texts) split(t, lang)
}

// Watch the page and split every Japanese or Chinese text as soon as it is shown.
export function keepPhrasesTogether(root: HTMLElement, lang: () => string) {
  const run = (nodes: Iterable<Node>) => {
    const current = lang()
    if (!usesPhrases(current)) return
    for (const node of nodes) if (node.isConnected) walk(node, current)
  }
  new MutationObserver(records => run(records.flatMap(r => [...r.addedNodes])))
    .observe(root, { childList: true, subtree: true })
  run([root])
}
