import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Loader2,
  Check,
  X,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Download,
  Upload,
} from 'lucide-react'

export const Route = createFileRoute('/')({ component: DomainSearchTool })

// Cloudflare Registrar supported TLDs (updated Jan 2026)
const TLDS = [
  // Tech/Dev (featured)
  'dev',
  'io',
  'app',
  'run',
  'codes',
  'software',
  'systems',
  'tech',
  'technology',
  'cloud',
  'host',
  'network',
  'digital',
  'tools',
  'engineer',
  'engineering',
  'ai',
  'sh',
  // Professional
  'pro',
  'expert',
  'guru',
  'ninja',
  'work',
  'works',
  'solutions',
  'services',
  'consulting',
  // Modern/Startup
  'co',
  'xyz',
  'new',
  'live',
  'online',
  'site',
  'page',
  'direct',
  'today',
  'plus',
  'zone',
  'space',
  'shop',
  // Community
  'team',
  'club',
  'community',
  'group',
  'social',
  'wiki',
  // Established
  'com',
  'net',
  'org',
  'info',
  'biz',
  'me',
  'cc',
  'tv',
  'fm',
  'us',
  'uk',
  'co.uk',
  'ac',
  'ca',
  // Business
  'agency',
  'business',
  'company',
  'enterprises',
  'holdings',
  'ventures',
  'capital',
  'fund',
  'management',
  'partners',
  'ltd',
  'gmbh',
  // Other Cloudflare supported
  'academy',
  'accountant',
  'accountants',
  'actor',
  'apartments',
  'associates',
  'attorney',
  'auction',
  'band',
  'bar',
  'bargains',
  'beer',
  'bet',
  'bid',
  'bike',
  'bingo',
  'black',
  'blog',
  'blue',
  'boo',
  'boston',
  'boutique',
  'broker',
  'builders',
  'cab',
  'cafe',
  'camera',
  'camp',
  'cards',
  'care',
  'careers',
  'casa',
  'cash',
  'casino',
  'catering',
  'center',
  'ceo',
  'chat',
  'cheap',
  'church',
  'city',
  'claims',
  'cleaning',
  'clinic',
  'clothing',
  'coach',
  'coffee',
  'college',
  'compare',
  'computer',
  'condos',
  'construction',
  'contact',
  'contractors',
  'cooking',
  'cool',
  'coupons',
  'credit',
  'creditcard',
  'cricket',
  'cruises',
  'dad',
  'dance',
  'date',
  'dating',
  'day',
  'deals',
  'degree',
  'delivery',
  'democrat',
  'dental',
  'dentist',
  'design',
  'diamonds',
  'directory',
  'discount',
  'doctor',
  'dog',
  'domains',
  'download',
  'education',
  'email',
  'energy',
  'equipment',
  'esq',
  'estate',
  'events',
  'exchange',
  'express',
  'fail',
  'faith',
  'family',
  'fans',
  'farm',
  'fashion',
  'finance',
  'financial',
  'fish',
  'fishing',
  'fit',
  'fitness',
  'flights',
  'florist',
  'foo',
  'football',
  'forex',
  'forsale',
  'foundation',
  'fun',
  'furniture',
  'futbol',
  'fyi',
  'gallery',
  'games',
  'garden',
  'gifts',
  'gives',
  'glass',
  'gold',
  'golf',
  'graphics',
  'gratis',
  'green',
  'gripe',
  'guide',
  'haus',
  'health',
  'healthcare',
  'hockey',
  'holiday',
  'horse',
  'hospital',
  'house',
  'how',
  'immo',
  'immobilien',
  'industries',
  'ink',
  'institute',
  'insure',
  'international',
  'investments',
  'irish',
  'jetzt',
  'jewelry',
  'kaufen',
  'kim',
  'kitchen',
  'land',
  'lawyer',
  'lease',
  'legal',
  'lgbt',
  'life',
  'lighting',
  'limited',
  'limo',
  'loan',
  'loans',
  'love',
  'luxe',
  'maison',
  'market',
  'marketing',
  'markets',
  'mba',
  'media',
  'memorial',
  'men',
  'miami',
  'mobi',
  'moda',
  'money',
  'mortgage',
  'mov',
  'movie',
  'news',
  'nexus',
  'observer',
  'party',
  'pet',
  'phd',
  'photography',
  'photos',
  'pictures',
  'pink',
  'pizza',
  'place',
  'plumbing',
  'press',
  'productions',
  'prof',
  'promo',
  'properties',
  'pub',
  'racing',
  'realty',
  'recipes',
  'red',
  'rehab',
  'reise',
  'reisen',
  'rent',
  'rentals',
  'repair',
  'report',
  'republican',
  'rest',
  'restaurant',
  'review',
  'reviews',
  'rip',
  'rocks',
  'rodeo',
  'run',
  'sale',
  'salon',
  'sarl',
  'school',
  'schule',
  'science',
  'select',
  'sex',
  'sexy',
  'shiksha',
  'shoes',
  'show',
  'singles',
  'ski',
  'soccer',
  'solar',
  'spa',
  'storage',
  'store',
  'stream',
  'studio',
  'style',
  'sucks',
  'supplies',
  'supply',
  'support',
  'surgery',
  'tax',
  'taxi',
  'tennis',
  'theater',
  'tienda',
  'tips',
  'tires',
  'to',
  'tours',
  'town',
  'toys',
  'trade',
  'trading',
  'training',
  'travel',
  'tube',
  'university',
  'uno',
  'vacations',
  'vegas',
  'vet',
  'video',
  'villas',
  'vin',
  'vip',
  'vision',
  'vodka',
  'voyage',
  'watch',
  'webcam',
  'website',
  'wedding',
  'wine',
  'world',
  'wtf',
  'yoga',
]

const RATE_LIMIT_MS = 600
const MAX_CONCURRENT = 2

interface DomainResult {
  status: 'queued' | 'checking' | 'available' | 'taken' | 'error'
  selected: boolean
}

function DomainSearchTool() {
  const [idea, setIdea] = useState('')
  const [rootWords, setRootWords] = useState('')
  const [affixes, setAffixes] = useState('')
  const [selectedTlds, setSelectedTlds] = useState<string[]>([])
  const [results, setResults] = useState<Record<string, DomainResult>>({})
  const [loading, setLoading] = useState({
    idea: false,
    roots: false,
    affixes: false,
    tlds: false,
  })
  const [queue, setQueue] = useState<string[]>([])
  const cache = useRef<Record<string, boolean | null>>({})
  const processing = useRef(false)
  const lastCheck = useRef(0)

  const parseLines = (text: string) =>
    text
      .split('\n')
      .map((l) => l.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))
      .filter(Boolean)

  const generateCombinations = useCallback(() => {
    const roots = parseLines(rootWords)
    const vars = parseLines(affixes)
    if (roots.length === 0) return []

    const combos = new Set<string>()

    roots.forEach((root) => {
      // Add bare root
      selectedTlds.forEach((tld) => combos.add(`${root}.${tld}`))

      // Apply each affix as both prefix and suffix
      vars.forEach((v) => {
        if (v !== root) {
          selectedTlds.forEach((tld) => {
            combos.add(`${v}${root}.${tld}`) // prefix
            combos.add(`${root}${v}.${tld}`) // suffix
          })
        }
      })
    })

    return [...combos].sort((a, b) => {
      const [aName] = a.split('.')
      const [bName] = b.split('.')
      return aName.length - bName.length || a.localeCompare(b)
    })
  }, [rootWords, affixes, selectedTlds])

  const checkDomain = async (domain: string): Promise<boolean | null> => {
    if (cache.current[domain] !== undefined) return cache.current[domain]

    const now = Date.now()
    const wait = Math.max(0, RATE_LIMIT_MS - (now - lastCheck.current))
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    lastCheck.current = Date.now()

    try {
      const [name, tld] = domain.split('.')
      const res = await fetch(
        `https://api.domainsdb.info/v1/domains/search?domain=${name}&zone=${tld}&limit=1`,
      )
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      const available =
        !data.domains ||
        data.domains.length === 0 ||
        !data.domains.some(
          (d: { domain: string }) => d.domain === domain,
        )
      cache.current[domain] = available
      return available
    } catch {
      cache.current[domain] = null
      return null
    }
  }

  const processQueue = useCallback(async () => {
    if (processing.current || queue.length === 0) return
    processing.current = true

    const batch = queue.slice(0, MAX_CONCURRENT)
    setQueue((q) => q.slice(MAX_CONCURRENT))

    await Promise.all(
      batch.map(async (domain) => {
        setResults((r) => ({
          ...r,
          [domain]: { status: 'checking', selected: false },
        }))
        const available = await checkDomain(domain)
        setResults((r) => ({
          ...r,
          [domain]: {
            status:
              available === null ? 'error' : available ? 'available' : 'taken',
            selected: available === true,
          },
        }))
      }),
    )

    processing.current = false
  }, [queue])

  useEffect(() => {
    processQueue()
  }, [queue, processQueue])

  useEffect(() => {
    const combos = generateCombinations()
    const newResults: Record<string, DomainResult> = {}
    const toQueue: string[] = []

    combos.forEach((domain) => {
      if (cache.current[domain] !== undefined) {
        const available = cache.current[domain]
        newResults[domain] = {
          status:
            available === null ? 'error' : available ? 'available' : 'taken',
          selected: available === true,
        }
      } else {
        newResults[domain] = { status: 'queued', selected: false }
        toQueue.push(domain)
      }
    })

    setResults(newResults)
    if (toQueue.length > 0) setQueue(toQueue)
  }, [generateCombinations])

  const callClaude = async (prompt: string): Promise<string> => {
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json()
      return data.content?.[0]?.text || ''
    } catch (e) {
      console.error('Claude API error:', e)
      return ''
    }
  }

  const parseIdea = async () => {
    if (!idea.trim()) return
    setLoading((l) => ({ ...l, idea: true }))

    const prompt = `Given this business/project idea: "${idea}"

Generate domain name components. Respond ONLY with valid JSON, no markdown:
{
  "roots": ["word1", "word2"],
  "affixes": ["d", "ctl", "hub", "s"],
  "tlds": ["dev", "io", "cloud"]
}

Rules:
- roots: Short, brandable base words (1 word each, no spaces)
- affixes: Unix-style suffixes (d, ctl, s, fs, rc), tech abbreviations (cli, api, db, js, go), or common modifiers (hub, lab, box, pro)
- tlds: Pick 3-6 most relevant TLDs from ONLY these Cloudflare-supported options: dev, io, app, run, codes, software, systems, tech, technology, cloud, host, network, digital, tools, engineer, engineering, ai, sh, pro, expert, guru, ninja, work, works, solutions, services, consulting, co, xyz, new, live, online, site, page, direct, today, plus, zone, space, shop, team, club, community, group, social, wiki, com, net, org, info, biz, me, cc, tv, fm, us, uk, ac, ca
- Each affix will be applied as BOTH prefix and suffix to roots
- Keep everything lowercase, no hyphens or special chars`

    const response = await callClaude(prompt)
    try {
      const clean = response.replace(/```json|```/g, '').trim()
      const data = JSON.parse(clean)
      if (data.roots) setRootWords(data.roots.join('\n'))
      if (data.affixes) setAffixes(data.affixes.join('\n'))
      if (data.tlds) setSelectedTlds(data.tlds.filter((t: string) => TLDS.includes(t)))
    } catch (e) {
      console.error('Parse error:', e)
    }

    setLoading((l) => ({ ...l, idea: false }))
  }

  const suggestMore = async (type: 'roots' | 'affixes' | 'tlds') => {
    setLoading((l) => ({ ...l, [type]: true }))
    const context = `Current roots: ${rootWords}\nCurrent affixes: ${affixes}\nIdea: ${idea}`

    const prompts = {
      roots: `${context}\n\nSuggest 5-10 MORE unique root words for domain names. Short (3-8 chars), brandable, memorable, tech-focused. Respond with ONLY a JSON array of strings, no markdown.`,
      affixes: `${context}\n\nSuggest 5-10 MORE unique affixes from these categories:
- Unix suffixes: d, ctl, s, fs, rc, bin, lib
- Tech abbrevs: cli, api, db, js, ts, go, py
- Kubernetes: k8s, svc, ns, ops
- Modifiers: hub, lab, box, pro, x, z, io
Respond with ONLY a JSON array of strings, no markdown.`,
      tlds: `${context}\n\nSuggest 5-8 relevant TLDs from: ${TLDS.join(', ')}. Consider the tech/infra nature. Respond with ONLY a JSON array of strings, no markdown.`,
    }

    const response = await callClaude(prompts[type])
    try {
      const clean = response.replace(/```json|```/g, '').trim()
      const suggestions = JSON.parse(clean)
      if (type === 'roots') setRootWords((r) => r + '\n' + suggestions.join('\n'))
      else if (type === 'affixes')
        setAffixes((v) => v + '\n' + suggestions.join('\n'))
      else if (type === 'tlds')
        setSelectedTlds((t) => [
          ...new Set([...t, ...suggestions.filter((s: string) => TLDS.includes(s))]),
        ])
    } catch (e) {
      console.error('Parse error:', e)
    }

    setLoading((l) => ({ ...l, [type]: false }))
  }

  const toggleTld = (tld: string) =>
    setSelectedTlds((t) =>
      t.includes(tld) ? t.filter((x) => x !== tld) : [...t, tld],
    )
  const toggleSelected = (domain: string) =>
    setResults((r) => ({
      ...r,
      [domain]: { ...r[domain], selected: !r[domain].selected },
    }))

  const resetCache = () => {
    cache.current = {}
    const combos = generateCombinations()
    const newResults: Record<string, DomainResult> = {}
    combos.forEach((d) => {
      newResults[d] = { status: 'queued', selected: false }
    })
    setResults(newResults)
    setQueue(combos)
  }

  const exportSession = () => {
    const available = Object.entries(results).filter(
      ([, r]) => r.status === 'available',
    )
    const selected = Object.entries(results).filter(([, r]) => r.selected)
    const taken = Object.entries(results).filter(
      ([, r]) => r.status === 'taken',
    )

    const md = `# Domain Search Session

## Idea
${idea || '_No idea entered_'}

## Root Words
${rootWords
  .split('\n')
  .filter(Boolean)
  .map((w) => `- ${w}`)
  .join('\n') || '_None_'}

## Affixes
${affixes
  .split('\n')
  .filter(Boolean)
  .map((a) => `- ${a}`)
  .join('\n') || '_None_'}

## Selected TLDs
${selectedTlds.map((t) => `.${t}`).join(', ') || '_None_'}

## Results

### Selected (${selected.length})
${selected.map(([d]) => `- [${d}](https://www.cloudflare.com/products/registrar/?domain=${d})`).join('\n') || '_None_'}

### Available (${available.length})
${available.map(([d]) => `- ${d}`).join('\n') || '_None_'}

### Taken (${taken.length})
${taken.map(([d]) => `- ~~${d}~~`).join('\n') || '_None_'}

---
_Exported ${new Date().toISOString()}_
`

    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `domain-search-${Date.now()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importSession = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.md,.txt'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      const text = await file.text()

      // Parse idea
      const ideaMatch = text.match(/## Idea\n(.+?)(?=\n##|\n---)/s)
      if (ideaMatch && !ideaMatch[1].includes('_No idea')) {
        setIdea(ideaMatch[1].trim())
      }

      // Parse root words
      const rootsMatch = text.match(/## Root Words\n([\s\S]+?)(?=\n##)/)
      if (rootsMatch) {
        const roots = rootsMatch[1].match(/^- (.+)$/gm)
        if (roots)
          setRootWords(roots.map((r) => r.replace(/^- /, '')).join('\n'))
      }

      // Parse affixes
      const affixMatch = text.match(/## Affixes\n([\s\S]+?)(?=\n##)/)
      if (affixMatch) {
        const affs = affixMatch[1].match(/^- (.+)$/gm)
        if (affs) setAffixes(affs.map((a) => a.replace(/^- /, '')).join('\n'))
      }

      // Parse TLDs
      const tldMatch = text.match(/## Selected TLDs\n(.+?)(?=\n##)/s)
      if (tldMatch && !tldMatch[1].includes('_None_')) {
        const tlds = tldMatch[1].match(/\.([a-z]+)/g)
        if (tlds)
          setSelectedTlds(
            tlds.map((t) => t.replace('.', '')).filter((t) => TLDS.includes(t)),
          )
      }
    }
    input.click()
  }

  const StatusIcon = ({
    status,
    selected,
    onClick,
  }: {
    status: DomainResult['status']
    selected: boolean
    onClick: () => void
  }) => {
    if (status === 'queued')
      return (
        <div className="w-4 h-4 rounded border border-slate-500 bg-slate-700" />
      )
    if (status === 'checking')
      return <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
    if (status === 'available')
      return (
        <button
          onClick={onClick}
          className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selected ? 'bg-emerald-500 border-emerald-400' : 'border-emerald-500 bg-transparent hover:bg-emerald-500/20'}`}
        >
          {selected && <Check className="w-2.5 h-2.5 text-white" />}
        </button>
      )
    if (status === 'taken') return <X className="w-4 h-4 text-red-500/60" />
    return (
      <div
        className="w-4 h-4 rounded border border-amber-500 bg-amber-500/20"
        title="Error"
      />
    )
  }

  const domains = Object.entries(results)
  const available = domains.filter(([, r]) => r.status === 'available')
  const selected = domains.filter(([, r]) => r.selected)
  const checking = domains.filter(
    ([, r]) => r.status === 'checking' || r.status === 'queued',
  )

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-4">
        <div className="flex flex-col items-center gap-3 w-full">
          <h1 className="text-2xl font-semibold text-slate-200">
            domains<span className="text-blue-500">.cloudx.sh</span>
          </h1>
          <div className="w-full max-w-2xl">
            <div className="relative">
              <input
                type="text"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && parseIdea()}
                placeholder="Describe your idea... e.g. 'short cloud hosting domain for systemd-vmspawn containers'"
                className="w-full px-3 py-2.5 pr-24 rounded-lg bg-slate-900 border border-slate-700 focus:border-blue-500 outline-none text-sm"
              />
              <button
                onClick={parseIdea}
                disabled={loading.idea || !idea.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 rounded text-sm flex items-center gap-1.5 transition-colors"
              >
                {loading.idea ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Parse
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 w-full">
          <div className="flex-1 min-w-0 bg-slate-900 rounded-lg p-3 border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-400">
                Root Words
              </label>
              <button
                onClick={() => suggestMore('roots')}
                disabled={loading.roots}
                className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                {loading.roots ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}{' '}
                More
              </button>
            </div>
            <textarea
              value={rootWords}
              onChange={(e) => setRootWords(e.target.value)}
              placeholder={'nspawn\nvmspawn\ncontainer'}
              className="w-full h-28 px-2.5 py-2 rounded bg-slate-950 border border-slate-800 focus:border-slate-600 outline-none resize-none text-sm font-mono text-slate-300"
            />
          </div>

          <div className="flex-1 min-w-0 bg-slate-900 rounded-lg p-3 border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-400">
                Affixes{' '}
                <span className="text-slate-600 font-normal">
                  (prefix + suffix)
                </span>
              </label>
              <button
                onClick={() => suggestMore('affixes')}
                disabled={loading.affixes}
                className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                {loading.affixes ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}{' '}
                More
              </button>
            </div>
            <textarea
              value={affixes}
              onChange={(e) => setAffixes(e.target.value)}
              placeholder={'d\nctl\nhub\ns'}
              className="w-full h-28 px-2.5 py-2 rounded bg-slate-950 border border-slate-800 focus:border-slate-600 outline-none resize-none text-sm font-mono text-slate-300"
            />
          </div>

          <div className="flex-1 min-w-0 bg-slate-900 rounded-lg p-3 border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-slate-400">TLDs</label>
              <button
                onClick={() => suggestMore('tlds')}
                disabled={loading.tlds}
                className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                {loading.tlds ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}{' '}
                More
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {TLDS.map((tld) => (
                <button
                  key={tld}
                  onClick={() => toggleTld(tld)}
                  className={`px-1.5 py-0.5 text-xs rounded transition-colors ${selectedTlds.includes(tld) ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}
                >
                  .{tld}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-400">Results</span>
              <span className="text-slate-600">{domains.length} total</span>
              <span className="text-emerald-600">
                {available.length} available
              </span>
              <span className="text-blue-500">{selected.length} selected</span>
              {checking.length > 0 && (
                <span className="text-slate-500">
                  {checking.length} checking...
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={importSession}
                className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                <Upload className="w-3 h-3" /> Import
              </button>
              <button
                onClick={exportSession}
                className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                <Download className="w-3 h-3" /> Export
              </button>
              <button
                onClick={resetCache}
                className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>
          </div>

          {domains.length === 0 ? (
            <p className="text-slate-600 text-center py-6 text-sm">
              Enter root words to generate combinations
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1.5 max-h-80 overflow-y-auto">
              {domains.map(([domain, { status, selected }]) => (
                <div
                  key={domain}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono ${status === 'available' ? 'bg-emerald-950/40' : status === 'taken' ? 'bg-slate-950/50' : 'bg-slate-950/30'}`}
                >
                  <StatusIcon
                    status={status}
                    selected={selected}
                    onClick={() => toggleSelected(domain)}
                  />
                  {status === 'available' ? (
                    <a
                      href={`https://www.cloudflare.com/products/registrar/?domain=${domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 truncate flex items-center gap-1"
                    >
                      {domain}
                      <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                    </a>
                  ) : (
                    <span
                      className={`truncate ${status === 'taken' ? 'text-slate-600 line-through' : 'text-slate-500'}`}
                    >
                      {domain}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
