import type { Card, Language, Mode, TimeBox } from '@skip-the-scroll/shared';
import type { Candidate } from '../types';

interface TopicBlueprint {
  keywords: string[];
  candidates: Candidate[];
  refinements: string[];
}

const TOPIC_BLUEPRINTS: TopicBlueprint[] = [
  {
    keywords: ['react', 'hook', 'useeffect', 'usestate', 'frontend', 'jsx', 'hooks'],
    refinements: [
      'custom React hooks patterns',
      'fix stale closures in useEffect',
      'React Server Components vs Hooks',
      'useMemo and useCallback performance',
    ],
    candidates: [
      {
        id: 'kb-react-1',
        kind: 'doc',
        title: 'Built-in React Hooks — Official Reference',
        source: 'react.dev',
        url: 'https://react.dev/reference/react/hooks',
        minutes: 6,
        difficulty: 'beginner',
        tags: ['react', 'hooks', 'official-docs'],
        snippet:
          'Hooks let you use different React features from your components. Covers State, Context, Ref, Effect, and Performance hooks with interactive examples.',
      },
      {
        id: 'kb-react-2',
        kind: 'video',
        title: 'React Hooks Explained in 12 Minutes',
        source: 'Fireship',
        url: 'https://www.youtube.com/watch?v=TNhaISOUy6Q',
        embedId: 'TNhaISOUy6Q',
        minutes: 12,
        difficulty: 'beginner',
        tags: ['react', 'video', 'overview'],
        thumbnail: 'https://img.youtube.com/vi/TNhaISOUy6Q/hqdefault.jpg',
        snippet:
          'useState and useEffect cover 90% of use cases. Custom hooks let you extract and reuse stateful logic across components cleanly.',
      },
      {
        id: 'kb-react-3',
        kind: 'article',
        title: 'A Complete Guide to useEffect & Synchronization',
        source: 'overreacted.io',
        url: 'https://overreacted.io/a-complete-guide-to-useeffect/',
        minutes: 8,
        difficulty: 'intermediate',
        tags: ['useEffect', 'mental-model', 'lifecycle'],
        snippet:
          'Every render has its own props, state, and event handlers. The dependency array tells React when to re-synchronize side effects.',
      },
      {
        id: 'kb-react-4',
        kind: 'article',
        title: 'You Might Not Need an Effect',
        source: 'react.dev',
        url: 'https://react.dev/learn/you-might-not-need-an-effect',
        minutes: 5,
        difficulty: 'intermediate',
        tags: ['best-practices', 'anti-patterns', 'clean-code'],
        snippet:
          'Avoid redundant state and unnecessary Effects when transforming data for rendering or handling user events directly.',
      },
    ],
  },
  {
    keywords: ['cors', 'express'],
    refinements: [
      'Express preflight OPTIONS & credentials',
      'Reverse proxy CORS in Nginx / Vite',
      'JWT cookie authentication across origins',
      'Debugging network errors in Chrome DevTools',
    ],
    candidates: [
      {
        id: 'kb-cors-1',
        kind: 'doc',
        title: 'Cross-Origin Resource Sharing (CORS) — MDN Guide',
        source: 'developer.mozilla.org',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS',
        minutes: 5,
        difficulty: 'intermediate',
        tags: ['http', 'security', 'mdn'],
        snippet:
          'CORS is an HTTP-header based mechanism that allows a server to indicate any origins other than its own from which a browser should permit loading resources.',
      },
      {
        id: 'kb-cors-2',
        kind: 'video',
        title: 'CORS in 100 Seconds',
        source: 'Fireship',
        url: 'https://www.youtube.com/watch?v=4KHiSt0oLJ0',
        embedId: '4KHiSt0oLJ0',
        minutes: 2,
        difficulty: 'beginner',
        tags: ['cors', 'quick-fix', 'browser'],
        thumbnail: 'https://img.youtube.com/vi/4KHiSt0oLJ0/hqdefault.jpg',
        snippet:
          'The browser enforces same-origin policy on HTTP requests. Your server must return Access-Control-Allow-Origin and handle OPTIONS preflight requests.',
      },
      {
        id: 'kb-cors-3',
        kind: 'article',
        title: 'Configuring Express CORS Middleware Safely for Production',
        source: 'expressjs.com',
        url: 'https://expressjs.com/en/resources/middleware/cors.html',
        minutes: 4,
        difficulty: 'beginner',
        tags: ['express', 'nodejs', 'middleware'],
        snippet:
          'Install the cors package, configure an explicit allowlist of origins, and register app.use(cors(options)) before your route handlers.',
      },
    ],
  },
  {
    keywords: ['system design', 'distributed system', 'distributed systems', 'scalability'],
    refinements: [
      'Rate limiter & token bucket design',
      'CAP theorem & database sharding',
      'Event-driven queues with Kafka / Redis',
      'High-availability load balancing patterns',
    ],
    candidates: [
      {
        id: 'kb-sys-1',
        kind: 'video',
        title: 'System Design Interview — Step-by-Step Framework',
        source: 'ByteByteGo',
        url: 'https://www.youtube.com/watch?v=i7twT3x5yv8',
        embedId: 'i7twT3x5yv8',
        minutes: 10,
        difficulty: 'intermediate',
        tags: ['system-design', 'architecture', 'framework'],
        thumbnail: 'https://img.youtube.com/vi/i7twT3x5yv8/hqdefault.jpg',
        snippet:
          'Structure any design in 4 steps: clarify requirements & scale, sketch high-level API & storage, dive into core components, and resolve bottlenecks.',
      },
      {
        id: 'kb-sys-2',
        kind: 'doc',
        title: 'The System Design Primer — Open Reference',
        source: 'github.com/donnemartin',
        url: 'https://github.com/donnemartin/system-design-primer',
        minutes: 7,
        difficulty: 'intermediate',
        tags: ['scalability', 'caching', 'databases'],
        snippet:
          'Covers horizontal scaling, load balancers, consistent hashing, SQL vs NoSQL trade-offs, and asynchronous message queues.',
      },
      {
        id: 'kb-sys-3',
        kind: 'article',
        title: 'Caching Strategies & Read/Write Through Patterns',
        source: 'aws.amazon.com',
        url: 'https://aws.amazon.com/caching/best-practices/',
        minutes: 5,
        difficulty: 'advanced',
        tags: ['redis', 'caching', 'latency'],
        snippet:
          'Compare lazy loading (cache-aside) with write-through caching, set effective TTLs with jitter to avoid cache stampedes, and monitor hit ratios.',
      },
    ],
  },
  {
    keywords: ['typescript', 'generics'],
    refinements: [
      'TypeScript utility types (Pick, Omit, Infer)',
      'Narrowing & discriminated unions in TS',
      'Async/Await error boundary patterns',
      'Strict tsconfig flags explained',
    ],
    candidates: [
      {
        id: 'kb-ts-1',
        kind: 'doc',
        title: 'TypeScript Handbook — Everyday Types & Generics',
        source: 'typescriptlang.org',
        url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
        minutes: 6,
        difficulty: 'beginner',
        tags: ['typescript', 'types', 'generics'],
        snippet:
          'Master union types, type aliases vs interfaces, type narrowing with guards, and generic constraints for reusable type-safe functions.',
      },
      {
        id: 'kb-ts-2',
        kind: 'video',
        title: 'TypeScript in 100 Seconds',
        source: 'Fireship',
        url: 'https://www.youtube.com/watch?v=zQnBQ4tB3ZA',
        embedId: 'zQnBQ4tB3ZA',
        minutes: 3,
        difficulty: 'beginner',
        tags: ['typescript', 'overview', 'video'],
        thumbnail: 'https://img.youtube.com/vi/zQnBQ4tB3ZA/hqdefault.jpg',
        snippet:
          'Static typing catches bugs at compile time, powers IDE autocomplete, and compiles down cleanly to standard JavaScript targets.',
      },
      {
        id: 'kb-ts-3',
        kind: 'article',
        title: 'Advanced TypeScript Patterns: Discriminated Unions & Infer',
        source: 'totaltypescript.com',
        url: 'https://www.totaltypescript.com/tutorials',
        minutes: 6,
        difficulty: 'advanced',
        tags: ['advanced-ts', 'unions', 'type-safety'],
        snippet:
          'Model state machines with discriminated unions so impossible states are unrepresentable at compile time.',
      },
    ],
  },
];

/** Whole words only, so "digital" isn't "git" and "fix my bike" isn't a CORS error. */
function findBlueprint(intent: string): TopicBlueprint | undefined {
  const words = ` ${intent.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  return TOPIC_BLUEPRINTS.find((b) => b.keywords.some((kw) => words.includes(` ${kw} `)));
}

export function getSuggestedRefinements(intent: string, mode: Mode): string[] {
  const matched = findBlueprint(intent);
  if (matched) {
    return matched.refinements;
  }

  const cleanTopic = intent
    .replace(/^(learn|fix|watch|read|how to|what is|explain)\s+/i, '')
    .trim();

  return [
    `${cleanTopic} practical examples`,
    `common mistakes in ${cleanTopic}`,
    `${cleanTopic} official documentation`,
    `advanced ${cleanTopic} patterns`,
  ];
}

export function synthesizeCuratedCandidates(
  intent: string,
  mode: Mode
): Candidate[] {
  const matched = findBlueprint(intent);

  if (matched) {
    return matched.candidates;
  }

  // Nothing curated for this topic: offer honest searches, not invented articles.
  const topic = intent.trim();
  const encoded = encodeURIComponent(topic);

  return [
    {
      id: `search-wiki-${encoded}`,
      kind: 'doc',
      title: `Search Wikipedia: ${topic}`,
      source: 'en.wikipedia.org',
      url: `https://en.wikipedia.org/w/index.php?search=${encoded}`,
      minutes: 4,
      tags: [mode, 'search'],
      snippet: 'Opens the Wikipedia results for your topic. Read the introduction of the best match first. Stop once you can explain it in one sentence.',
    },
    {
      id: `search-web-${encoded}`,
      kind: 'article',
      title: `Search the web: ${topic}`,
      source: 'duckduckgo.com',
      url: `https://duckduckgo.com/?q=${encoded}`,
      minutes: 5,
      tags: [mode, 'search'],
      snippet: 'Opens web results for your topic. Pick one page from a source you trust. Read that page to the end before opening another.',
    },
    {
      id: `search-video-${encoded}`,
      kind: 'video',
      title: `Search YouTube: ${topic}`,
      source: 'youtube.com',
      url: `https://www.youtube.com/results?search_query=${encoded}`,
      minutes: 6,
      tags: [mode, 'search'],
      snippet: 'Opens YouTube results for your topic. Choose one video that fits your time box. Close YouTube when it ends.',
    },
  ];
}

/** Card text for when the AI is off. It only says what is known: the snippet and where the link goes. */
export function localizeBullets(
  c: Candidate,
  lang: Language,
): { tldr: [string, string, string]; why: string; actionPrompt: string } {
  if (lang === 'roman-ur') {
    return {
      tldr: [c.title, `Yeh link ${c.source} par khulta hai.`, 'AI khulasa abhi dastiyab nahi, is liye asal page parhein.'],
      why: `${c.source} par is mauzu ka nateeja.`,
      actionPrompt: 'Parhne ke baad 1 line mein apna khulasa likhein.',
    };
  }

  if (lang === 'ur') {
    return {
      tldr: [c.title, `یہ لنک ${c.source} پر کھلتا ہے۔`, 'اے آئی خلاصہ ابھی دستیاب نہیں، اس لیے اصل صفحہ پڑھیں۔'],
      why: `${c.source} پر اس موضوع کا نتیجہ۔`,
      actionPrompt: 'پڑھنے کے بعد ایک جملے میں اپنا خلاصہ لکھیں۔',
    };
  }

  const sentences = (c.snippet || c.title)
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const rest = [`Opens on ${c.source}.`, 'Read the original page for the details.'];
  const [b1, b2, b3] = [...sentences.slice(0, 3), ...rest];

  return {
    tldr: [b1, b2, b3],
    why: `A result from ${c.source} for your topic.`,
    actionPrompt: 'Write one sentence about what you learned.',
  };
}

export function buildFallbackCards(
  intent: string,
  mode: Mode,
  timeboxMin: TimeBox,
  candidates: Candidate[],
  lang: Language = 'en'
): Card[] {
  const selected = candidates.slice(0, 7);

  return selected.map((c, index): Card => {
    const localized = localizeBullets(c, lang);
    const estMinutes = Math.max(1, Math.min(c.minutes || (c.kind === 'video' ? 8 : 5), timeboxMin));

    return {
      id: c.id || `card-${index + 1}`,
      kind: c.kind,
      title: c.title,
      source: c.source,
      url: c.url,
      embedId: c.embedId,
      minutes: estMinutes,
      tldr: localized.tldr,
      why: localized.why,
      thumbnail: c.thumbnail,
      difficulty: c.difficulty,
      tags: c.tags ?? [mode, c.kind],
      actionPrompt: localized.actionPrompt,
    };
  });
}
