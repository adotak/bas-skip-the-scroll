import { ContentPipeline } from '../pipeline';
import { synthesizeCuratedCandidates } from '../providers/curatedKnowledge';
import type { Provider, Candidate } from '../types';
import type { LLMClient } from '../llm/client';
import type { Card } from '@skip-the-scroll/shared';
import { clearMemoryCache } from '../cache/mongo';

describe('ContentPipeline', () => {
  beforeEach(() => {
    clearMemoryCache();
  });

  const mockProvider: Provider = {
    name: 'mock',
    search: async (query: string): Promise<Candidate[]> => [
      {
        id: 'mock-1',
        kind: 'article',
        title: `Guide to ${query}`,
        source: 'example.com',
        url: 'https://example.com/guide',
        snippet: 'Comprehensive introduction and step by step walkthrough.',
        minutes: 5,
      },
      {
        id: 'mock-2',
        kind: 'video',
        title: `Video on ${query}`,
        source: 'YoutubeChannel',
        url: 'https://youtube.com/watch?v=123',
        embedId: '123',
        snippet: 'Visual breakdown and examples.',
        minutes: 8,
      },
    ],
  };

  const mockLLM: LLMClient = {
    normalise: async (intent: string) => [intent.toLowerCase()],
    rankAndSummarise: async (intent, _mode, _timebox, candidates): Promise<Card[]> =>
      candidates.map((c) => ({
        id: c.id,
        kind: c.kind,
        title: c.title,
        source: c.source,
        url: c.url,
        embedId: c.embedId,
        minutes: c.minutes ?? 5,
        tldr: ['First bullet point', 'Second bullet point', 'Third bullet point'],
        why: `Matches ${intent}`,
      })),
  };

  test('runs pipeline and returns valid Session with cards', async () => {
    const pipeline = new ContentPipeline({
      providers: [mockProvider],
      llmClient: mockLLM,
    });

    const session = await pipeline.run('learn rust', 'learn', 20);

    expect(session.id).toBeDefined();
    expect(session.intent).toBe('learn rust');
    expect(session.cards.length).toBe(2);
    expect(session.cards[0].tldr).toHaveLength(3);
  });

  test('returns cached session on identical subsequent call', async () => {
    let callCount = 0;
    const trackingProvider: Provider = {
      name: 'tracking',
      search: async (): Promise<Candidate[]> => {
        callCount++;
        return mockProvider.search('cached');
      },
    };

    const pipeline = new ContentPipeline({
      providers: [trackingProvider],
      llmClient: mockLLM,
    });

    await pipeline.run('learn rust', 'learn', 10);
    expect(callCount).toBe(1);

    // Second call should hit cache
    const second = await pipeline.run('learn rust', 'learn', 10);
    expect(callCount).toBe(1); // Provider was not called again!
    expect(second.intent).toBe('learn rust');
  });

  test('degrades gracefully if provider throws', async () => {
    const failingProvider: Provider = {
      name: 'failing',
      search: async () => {
        throw new Error('Network error');
      },
    };

    const pipeline = new ContentPipeline({
      providers: [failingProvider, mockProvider],
      llmClient: mockLLM,
    });

    const session = await pipeline.run('learn rust', 'learn', 10);
    expect(session.cards.length).toBeGreaterThan(0);
  });

  const candidate = (id: string, title: string): Candidate => ({
    id, title, kind: 'article', source: 'example.com', url: `https://example.com/${id}`, minutes: 2,
  });

  test('keeps every result with an Urdu title', async () => {
    const pipeline = new ContentPipeline({
      providers: [{ name: 'ur', search: async () => [candidate('a', 'ری ایکٹ ہکس'), candidate('b', 'سسٹم ڈیزائن')] }],
      llmClient: mockLLM,
    });
    expect((await pipeline.run('ری ایکٹ', 'learn', 10)).cards).toHaveLength(2);
  });

  test('drops links the model made up', async () => {
    const pipeline = new ContentPipeline({
      providers: [{ name: 'p', search: async () => [candidate('real', 'Real')] }],
      llmClient: {
        ...mockLLM,
        rankAndSummarise: async (intent, mode, box, found) => {
          const [card] = await mockLLM.rankAndSummarise(intent, mode, box, found);
          return [card, { ...card, id: 'fake', url: 'https://example.com/invented' }];
        },
      },
    });
    expect((await pipeline.run('x', 'learn', 10)).cards.map((c) => c.id)).toEqual(['real']);
  });

  test('offers searches when the AI finds nothing on topic', async () => {
    const pipeline = new ContentPipeline({
      providers: [{ name: 'p', search: async () => [candidate('tv', 'Samsung TV brightness')] }],
      llmClient: { ...mockLLM, rankAndSummarise: async () => [] },
      enableKnowledgeFallback: true,
    });
    const session = await pipeline.run('types of clouds', 'learn', 20);
    expect(session.meta?.isFallback).toBe(true);
    expect(session.cards.length).toBeGreaterThan(0);
    expect(session.cards.every((c) => c.title.startsWith('Search '))).toBe(true);
  });

  test('shows only on-topic results when the AI is busy, and tries again next time', async () => {
    let busy = true;
    const pipeline = new ContentPipeline({
      providers: [{
        name: 'p',
        search: async () => [candidate('war', 'Israeli–Palestinian conflict'), candidate('git', 'Resolve a git merge conflict')],
      }],
      llmClient: {
        ...mockLLM,
        rankAndSummarise: async (...args) => {
          if (busy) throw new Error('503');
          return mockLLM.rankAndSummarise(...args);
        },
      },
    });
    const first = await pipeline.run('git merge conflict', 'learn', 20);
    expect(first.cards.map((c) => c.id)).toEqual(['git']);
    expect(first.cards[0].qualityScore).toBeUndefined();
    busy = false;
    expect((await pipeline.run('git merge conflict', 'learn', 20)).meta?.isFallback).toBe(false);
  });

  test('gives a cached deck a new session id', async () => {
    const pipeline = new ContentPipeline({ providers: [mockProvider], llmClient: mockLLM });
    const first = await pipeline.run('ids', 'learn', 20);
    const second = await pipeline.run('ids', 'learn', 20);
    expect(second.meta?.isCached).toBe(true);
    expect(second.id).not.toBe(first.id);
  });

  test('does not keep a deck for a day when a provider was down', async () => {
    let up = false;
    const flaky: Provider = {
      name: 'flaky',
      search: async () => {
        if (!up) throw new Error('down');
        return [candidate('late', 'Late')];
      },
    };
    const pipeline = new ContentPipeline({ providers: [mockProvider, flaky], llmClient: mockLLM });
    await pipeline.run('flaky', 'learn', 20);
    up = true;
    expect((await pipeline.run('flaky', 'learn', 20)).cards.map((c) => c.id)).toContain('late');
  });
});

describe('fallback without any search results', () => {
  test('only uses a curated deck for its own topic', () => {
    expect(synthesizeCuratedCandidates('fix CORS error in Express', 'fix')[0].id).not.toMatch(/^search-/);
    for (const topic of ['fix my bike', 'digital art design', 'types of clouds']) {
      const found = synthesizeCuratedCandidates(topic, 'learn');
      expect(found.every((c) => c.title.startsWith('Search ') && !c.embedId)).toBe(true);
    }
  });
});
