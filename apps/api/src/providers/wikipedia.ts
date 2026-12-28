import type { Candidate, Provider, SearchOptions } from '../types';

export class WikipediaProvider implements Provider {
  readonly name = 'wikipedia';

  async search(query: string, options?: SearchOptions): Promise<Candidate[]> {
    const limit = options?.limit ?? 3;
    const url = new URL('https://en.wikipedia.org/w/api.php');
    url.search = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      generator: 'search',
      gsrsearch: options?.topic ?? query,
      gsrlimit: String(limit),
      prop: 'extracts|pageimages',
      exintro: '1',
      explaintext: '1',
      exchars: '500',
      exlimit: String(limit),
      piprop: 'thumbnail',
      pithumbsize: '480',
    }).toString();

    try {
      const response = await fetch(url.toString(), {
        headers: { 'User-Agent': 'SkipTheScroll/1.0 (https://skip-the-scroll.vercel.app)' },
        signal: AbortSignal.timeout(4000),
      });

      if (!response.ok) {
        console.warn(`[WikipediaProvider] Error ${response.status}`);
        return [];
      }

      const data = (await response.json()) as {
        query?: {
          pages?: Array<{
            pageid: number;
            index: number;
            title: string;
            extract?: string;
            thumbnail?: { source: string };
          }>;
        };
      };

      return (data.query?.pages ?? [])
        .sort((a, b) => a.index - b.index)
        .map((p): Candidate => ({
          id: `wiki-${p.pageid}`,
          kind: 'doc',
          title: `${p.title} (Wikipedia)`,
          source: 'wikipedia.org',
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
          snippet: p.extract?.trim() || p.title,
          minutes: 5,
          thumbnail: p.thumbnail?.source,
          difficulty: 'beginner',
          tags: ['reference', 'wikipedia'],
        }));
    } catch (err) {
      console.warn('[WikipediaProvider] Fetch failed:', (err as Error).message);
      return [];
    }
  }
}
