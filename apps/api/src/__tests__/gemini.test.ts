import { GeminiLLMClient } from '../llm/gemini';

const generateContent = jest.fn();
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn(() => ({ models: { generateContent: (...args: unknown[]) => generateContent(...args) } })),
}));

describe('GeminiLLMClient', () => {
  const candidates = [{ id: 'a', kind: 'doc' as const, title: 'A', source: 's', url: 'https://example.com/a' }];
  const busy = () => Promise.reject(new Error('503'));

  beforeEach(() => {
    process.env.GEMINI_API_KEY = 'test';
    generateContent.mockReset();
  });
  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  test('asks again when Google is busy, then uses the backup model', async () => {
    generateContent.mockImplementationOnce(busy).mockImplementationOnce(busy).mockImplementationOnce(busy)
      .mockResolvedValueOnce({ text: '{"cards": []}' });
    await expect(new GeminiLLMClient().rankAndSummarise('x', 'learn', 10, candidates)).resolves.toEqual([]);
    const models = generateContent.mock.calls.map(([request]) => request.model);
    expect(models).toHaveLength(4);
    expect(models[3]).not.toBe(models[0]);
  });

  test('says so when every try fails', async () => {
    generateContent.mockImplementation(busy);
    await expect(new GeminiLLMClient().rankAndSummarise('x', 'learn', 10, candidates)).rejects.toThrow('503');
    await expect(new GeminiLLMClient().normalise('how to bake bread', 'learn')).resolves.toEqual(['bake bread']);
  });
});
