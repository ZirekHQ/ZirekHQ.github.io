'use strict'

const API = 'https://api.github.com'
const RELEASES_FETCHED = 30
const RELEASES_KEPT = 5
const REQUEST_TIMEOUT_MS = 15000

const headersFor = (token) => ({
  accept: 'application/vnd.github+json',
  'user-agent': 'zirekhq-site-build',
  ...(token ? { authorization: `Bearer ${token}` } : {}),
})

const requestInit = (token) => ({
  signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  headers: headersFor(token),
})

const getJson = async (fetchFn, url, token) => {
  const res = await fetchFn(url, requestInit(token))
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.json()
}

const HIGHLIGHT = /^- \*\*(.+?):\*\* (.+)$/

/** The list under "## Highlights of X.Y" in release notes, when X.Y is the series of `tag`. */
const highlightsIn = (notes, tag) => {
  const lines = (notes ?? '').split(/\r?\n/)
  const start = lines.findIndex((line) => line.startsWith('## Highlights of ') && tag.startsWith(`v${line.slice('## Highlights of '.length).trim()}.`))
  if (start === -1) return undefined
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => line.startsWith('#'))
  const items = (end === -1 ? rest : rest.slice(0, end)).map((line) => HIGHLIGHT.exec(line)).filter(Boolean)
  return items.length === 0 ? undefined : items.map(([, title, text]) => ({ title, text }))
}

const toRelease = (r) => {
  const highlights = highlightsIn(r.body, r.tag_name)
  return { tag: r.tag_name, date: r.published_at, url: r.html_url, ...(highlights ? { highlights } : {}) }
}

const STABLE_TAG = /^v\d+\.\d+\.\d+$/

const isPublished = (r) => !r.draft && !r.prerelease && STABLE_TAG.test(r.tag_name)

const getOptional = async (fetchFn, url, token) => {
  const res = await fetchFn(url, requestInit(token))
  if (res.status === 404) return undefined
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.json()
}

const withLatestFirst = (latest, list) =>
  latest ? [latest, ...list.filter((r) => r.tag_name !== latest.tag_name)] : list

const repoFields = (repo) => ({
  description: repo.description ?? undefined,
  language: repo.language ?? undefined,
  license: repo.license?.spdx_id ?? undefined,
  stars: repo.stargazers_count,
  openIssues: repo.open_issues_count,
  topics: repo.topics ?? [],
  defaultBranch: repo.default_branch,
  archived: repo.archived ?? false,
})

const fetchRepo = async (fetchFn, slug, token) => {
  const base = `${API}/repos/ZirekHQ/${slug}`
  const [repo, list, latest] = await Promise.all([
    getJson(fetchFn, base, token),
    getJson(fetchFn, `${base}/releases?per_page=${RELEASES_FETCHED}`, token),
    getOptional(fetchFn, `${base}/releases/latest`, token),
  ])
  const stableLatest = latest && isPublished(latest) ? latest : undefined
  return {
    ...repoFields(repo),
    hasReleasePage: list.some((r) => !r.draft),
    releases: withLatestFirst(stableLatest, list.filter(isPublished)).slice(0, RELEASES_KEPT).map(toRelease),
  }
}

module.exports = { fetchRepo, highlightsIn }
