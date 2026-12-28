import { DevCommunityProvider, isOnTopic } from '../providers/devCommunity';
import { WikipediaProvider } from '../providers/wikipedia';

const json = (body: unknown) => ({ ok: true, json: async () => body }) as Response;

describe('search providers', () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  test('knows an on-topic title from an unrelated one', () => {
    expect(isOnTopic('center div css', 'How to center a div in CSS')).toBe(true);
    expect(isOnTopic('postgres index', 'Postgres Indexes for Newbies')).toBe(true);
    expect(isOnTopic('Black hole', 'List of most massive black holes')).toBe(true);
    expect(isOnTopic('Flatbread', "Why GNU Make canned recipe doesn't work?")).toBe(false);
    expect(isOnTopic('center div css', 'How to Resolve Brightness Issues on Samsung Smart TVs')).toBe(false);
    expect(isOnTopic('how to', 'How to code')).toBe(false);
  });

  test('mixes developer sources and drops unrelated or unsafe results', async () => {
    globalThis.fetch = jest.fn(async (url: string) => {
      if (url.includes('algolia')) {
        return json({
          hits: [
            { objectID: '1', title: 'How to center a div in CSS', url: 'https://www.example.com/center', points: 445 },
            { objectID: '2', title: 'Ask HN: center a div?', url: null, points: 99 },
            { objectID: '3', title: 'center div', url: 'javascript:alert(1)', points: 99 },
          ],
        });
      }
      if (url.includes('dev.to')) return json([{ id: 1, title: 'Samsung TV brightness', url: 'https://dev.to/x' }]);
      return json({
        items: [{ question_id: 5, title: 'Center a &lt;div&gt; in CSS', body: '<p>How do I?</p>', link: 'https://so.com/5', is_answered: true, score: 9 }],
      });
    }) as unknown as typeof fetch;

    const found = await new DevCommunityProvider().search('center div css', { mode: 'learn' });
    expect(found.map((c) => c.id)).toEqual(['hn-1', 'so-5']);
    expect(found[0].source).toBe('example.com');
    expect(found[1]).toMatchObject({ title: 'Center a <div> in CSS', snippet: 'How do I?' });
  });

  test('looks up the short topic on Wikipedia, best match first', async () => {
    const calls: string[] = [];
    globalThis.fetch = jest.fn(async (url: string) => {
      calls.push(url);
      return json({
        query: { pages: [{ pageid: 2, index: 2, title: 'Roti canai' }, { pageid: 1, index: 1, title: 'Roti', extract: 'A round flatbread.' }] },
      });
    }) as unknown as typeof fetch;

    const found = await new WikipediaProvider().search('make roti', { topic: 'Roti' });
    expect(new URL(calls[0]).searchParams.get('gsrsearch')).toBe('Roti');
    expect(found.map((c) => c.url)).toEqual(['https://en.wikipedia.org/wiki/Roti', 'https://en.wikipedia.org/wiki/Roti_canai']);
    expect(found[0].snippet).toBe('A round flatbread.');
  });
});
