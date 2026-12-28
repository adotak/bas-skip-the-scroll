import type { Candidate, Provider, SearchOptions } from '../types';

const FILLER = new Set(
  'a an and are as at be by do does for from how i in is it my of on or step that the to use using what when why with your'.split(' ')
);

function keywords(text: string): string[] {
  const words = text.toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];
  return words.filter((word) => !FILLER.has(word));
}

/** At least half of the searched words must be in the title, so "roti recipe" can't match "How to code". */
export function isOnTopic(query: string, title: string): boolean {
  const wanted = [...new Set(keywords(query))];
  const found = keywords(title);
  const matches = wanted.filter((word) =>
    // "hole" also matches "holes", and "center" matches "centering"
    found.some((other) => other === word || (Math.min(word.length, other.length) > 3 && other.slice(0, 4) === word.slice(0, 4)))
  );
  return matches.length > 0 && matches.length >= wanted.length / 2;
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'SkipTheScroll/1.0 (intentional learning app)' },
      signal: AbortSignal.timeout(2800),
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

/**
 * Developer articles and answers from sources that need no key: pages the Hacker News
 * community voted up, dev.to and Stack Overflow.
 */
export class DevCommunityProvider implements Provider {
  readonly name = 'dev_community';

  async search(query: string, options?: SearchOptions): Promise<Candidate[]> {
    const limit = options?.limit ?? 4;
    const mode = options?.mode ?? 'learn';

    const tasks = [this.fetchHackerNews(query), this.fetchDevTo(query)];
    if (mode === 'fix') tasks.unshift(this.fetchStackOverflow(query));
    if (mode === 'learn') tasks.push(this.fetchStackOverflow(query));

    const results = await Promise.all(tasks);
    // Take the best of each source in turn, so one source can't fill the deck.
    const mixed: Candidate[] = [];
    for (let i = 0; i < Math.max(...results.map((r) => r.length)); i++) {
      mixed.push(...results.flatMap((r) => r.slice(i, i + 1)));
    }
    return mixed.slice(0, limit);
  }

  private async fetchHackerNews(query: string): Promise<Candidate[]> {
    const params = new URLSearchParams({
      query,
      tags: 'story',
      numericFilters: 'points>20',
      hitsPerPage: '10',
    });
    const data = await getJson<{
      hits?: Array<{ objectID: string; title?: string; url?: string | null; points: number }>;
    }>(`https://hn.algolia.com/api/v1/search?${params}`);

    return (data?.hits ?? []).flatMap((hit): Candidate[] => {
      if (!hit.title || !hit.url?.startsWith('http') || !isOnTopic(query, hit.title)) return [];
      return [{
        id: `hn-${hit.objectID}`,
        kind: 'article',
        title: hit.title,
        source: new URL(hit.url).hostname.replace(/^www\./, ''),
        url: hit.url,
        snippet: `${hit.title}. Got ${hit.points} votes from developers on Hacker News.`,
        minutes: 6,
      }];
    });
  }

  private async fetchDevTo(query: string): Promise<Candidate[]> {
    const params = new URLSearchParams({ q: query, per_page: '10' });
    const items = await getJson<
      Array<{
        id: number;
        title: string;
        description?: string;
        url: string;
        reading_time_minutes?: number;
        cover_image?: string | null;
        tag_list?: string[];
        user?: { name?: string };
      }>
    >(`https://dev.to/api/articles/search?${params}`);
    if (!Array.isArray(items)) return [];

    return items
      .filter((item) => isOnTopic(query, item.title))
      .map((item): Candidate => ({
        id: `devto-${item.id}`,
        kind: 'article',
        title: item.title,
        source: item.user?.name ? `dev.to · ${item.user.name}` : 'dev.to',
        url: item.url,
        snippet: item.description || item.title,
        minutes: Math.max(2, item.reading_time_minutes ?? 5),
        thumbnail: item.cover_image ?? undefined,
        tags: Array.isArray(item.tag_list) ? item.tag_list.slice(0, 3) : undefined,
      }));
  }

  private async fetchStackOverflow(query: string): Promise<Candidate[]> {
    const params = new URLSearchParams({
      order: 'desc',
      sort: 'relevance',
      title: query,
      site: 'stackoverflow',
      pagesize: '15',
      filter: 'withbody',
    });
    const data = await getJson<{
      items?: Array<{
        question_id: number;
        title: string;
        body?: string;
        link: string;
        tags?: string[];
        is_answered?: boolean;
        score?: number;
      }>;
    }>(`https://api.stackexchange.com/2.3/similar?${params}`);

    return (data?.items ?? [])
      .filter((q) => q.is_answered && (q.score ?? 0) > 0 && isOnTopic(query, q.title))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .map((q): Candidate => ({
        id: `so-${q.question_id}`,
        kind: 'doc',
        title: plainText(q.title),
        source: 'stackoverflow.com',
        url: q.link,
        snippet: plainText(q.body ?? '').slice(0, 400) || plainText(q.title),
        minutes: 4,
        tags: q.tags?.slice(0, 3),
      }));
  }
}
