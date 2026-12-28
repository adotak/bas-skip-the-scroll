import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import type { Card, Language, Mode, TimeBox } from '@skip-the-scroll/shared';
import type { Candidate } from '../types';
import type { LLMClient } from './client';

// Flash-Lite answers in seconds on the free tier, where larger models can take over a minute.
const MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
const BACKUP_MODEL = 'gemini-3.6-flash';
// Google often answers "busy" (503) for a moment, so ask again before using the backup model.
const ATTEMPTS: [model: string, waitMs: number][] = [[MODEL, 0], [MODEL, 400], [MODEL, 1200], [BACKUP_MODEL, 0]];
// The app gives up after 25 seconds, so stop earlier and show plain results instead.
const NORMALISE_TIMEOUT_MS = 5_000;
const SUMMARISE_TIMEOUT_MS = 14_000;

/** Fill {{placeholders}} in one pass, so user text can't be read as a pattern or placeholder. */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match);
}

export class GeminiLLMClient implements LLMClient {
  private client: GoogleGenAI | null = null;
  private normalisePromptTemplate: string;
  private rankSummarisePromptTemplate: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.client = new GoogleGenAI({ apiKey });
    }

    const promptsDir = path.join(__dirname, 'prompts');
    this.normalisePromptTemplate = fs.readFileSync(
      path.join(promptsDir, 'normalise.txt'),
      'utf-8'
    );
    this.rankSummarisePromptTemplate = fs.readFileSync(
      path.join(promptsDir, 'rankSummarise.txt'),
      'utf-8'
    );
  }

  async normalise(intent: string, mode: Mode, lang: Language = 'en'): Promise<string[]> {
    if (!this.client) {
      return this.fallbackNormalise(intent);
    }

    const prompt = fill(this.normalisePromptTemplate, { intent, mode, lang });

    try {
      const parsed = await this.generate<{ queries?: string[] }>(prompt, NORMALISE_TIMEOUT_MS);
      if (Array.isArray(parsed.queries) && parsed.queries.length > 0) {
        return parsed.queries.slice(0, 2);
      }
    } catch (err) {
      console.warn('[GeminiLLMClient] Normalise failed, using fallback:', (err as Error).message);
    }

    return this.fallbackNormalise(intent);
  }

  async rankAndSummarise(
    intent: string,
    mode: Mode,
    timeboxMin: TimeBox,
    candidates: Candidate[],
    lang: Language = 'en'
  ): Promise<Card[]> {
    if (candidates.length === 0) {
      return [];
    }

    const prompt = fill(this.rankSummarisePromptTemplate, {
      intent,
      mode,
      timeboxMin: String(timeboxMin),
      lang,
      candidatesJson: JSON.stringify(candidates, null, 2),
    });

    const parsed = await this.generate<{ cards?: Card[] }>(prompt, SUMMARISE_TIMEOUT_MS);
    if (!Array.isArray(parsed.cards)) throw new Error('Gemini sent no list of cards');
    return parsed.cards; // empty means none of the results were on topic
  }

  private async generate<T>(prompt: string, timeoutMs: number): Promise<T> {
    if (!this.client) throw new Error('GEMINI_API_KEY is not set');
    const abortSignal = AbortSignal.timeout(timeoutMs);
    let lastError: unknown;

    for (const [model, waitMs] of ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      if (abortSignal.aborted) break;
      try {
        const response = await this.client.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json', abortSignal },
        });
        return JSON.parse(response.text || '') as T;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError ?? new Error('Gemini took too long');
  }

  private fallbackNormalise(intent: string): string[] {
    const cleaned = intent
      .replace(/^(how to|how do i|please help me|i want to|can you|explain)\s+/i, '')
      .replace(/\b(kaise|kya|kyun|kahan|karna|karte|hain|hai|aur|mein|se|ko|ka|ki|ke|seekhein|samjhao|masla|theek|karein|batao)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .replace(/[?!.]+$/, '')
      .trim();

    const primary = cleaned || intent.trim();
    return [primary];
  }
}
