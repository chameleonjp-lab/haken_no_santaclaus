import { readFile, stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
const req = 'docs/santa-delivery-requirements.md',
  plan = 'docs/santa-delivery-implementation-plan.md'
const contents = await Promise.all(
  [req, plan].map((file) => readFile(file, 'utf8')),
)
for (const [index, prefix, count] of [
  [0, 'R', 37],
  [1, 'T', 38],
]) {
  for (let i = 1; i <= count; i++) {
    const id = prefix + String(i).padStart(2, '0')
    if (!contents[index].includes(id)) throw Error('Missing ' + id)
  }
}
for (const file of [
  'README.md',
  req,
  plan,
  'docs/integration-contract.md',
  'docs/validation-results.md',
]) {
  const body = await readFile(file, 'utf8')
  for (const [, href] of body.matchAll(/\[[^\]]*\]\(([^\s)]+)\)/g)) {
    if (href.startsWith('#') || /^https?:/.test(href)) continue
    const local = resolve(dirname(file), decodeURIComponent(href.split('#')[0]))
    await stat(local)
  }
}
console.log(
  'Requirements R01–R37, acceptance cases T01–T38 and local documentation links checked.',
)
