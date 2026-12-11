import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GEMINI_MODEL,
  generateAIWordPack,
  OPENAI_MODEL
} from '../services/aiPackGenerator';

describe('AI Word-Pack Generator', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('calls Gemini stable model with x-goog-api-key header (not URL query) and parses markdown-fenced JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: '```json\n{"name":"Hostel","description":"Test","words":[{"word":"Maggi","decoyWord":"Yippee","difficulty":"easy","vagueHint":"2-minute noodles","tabooWords":["noodle"]}]}\n```'
                }
              ]
            }
          }
        ]
      })
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await generateAIWordPack({
      theme: 'Hostel',
      provider: 'gemini',
      apiKey: 'secret-test-key-123'
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(GEMINI_MODEL);
    expect(url).not.toContain('secret-test-key-123');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-test-key-123');
    expect(result.pack.words).toHaveLength(1);
    expect(result.pack.words[0].word).toBe('Maggi');
  });

  it('calls OpenAI gpt-6.1-terra with strict json_schema Structured Outputs and filters invalid/duplicate entries', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                name: 'Bollywood',
                description: 'Movies',
                words: [
                  {
                    word: 'Sholay',
                    decoyWord: 'Deewaar',
                    difficulty: 'easy',
                    vagueHint: 'Classic action',
                    tabooWords: ['gabbar']
                  },
                  {
                    word: 'Sholay',
                    decoyWord: 'Lagaan',
                    difficulty: 'easy',
                    vagueHint: 'Duplicate',
                    tabooWords: []
                  },
                  {
                    word: 'Chai',
                    decoyWord: 'Chai',
                    difficulty: 'easy',
                    vagueHint: 'Identical decoy',
                    tabooWords: []
                  }
                ]
              })
            }
          }
        ]
      })
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await generateAIWordPack({
      theme: 'Bollywood',
      provider: 'openai',
      apiKey: 'openai-test-key'
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    const body = JSON.parse(init.body as string) as {
      model: string;
      response_format: { type: string; json_schema: { strict: boolean } };
    };
    expect(OPENAI_MODEL).toBe('gpt-6.1-terra');
    expect(body.model).toBe('gpt-6.1-terra');
    expect(body.response_format.type).toBe('json_schema');
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(result.pack.words).toHaveLength(1);
    expect(result.warnings).toHaveLength(3);
  });

  it('handles malformed JSON, rejected API keys, rate limits, timeouts, and all-invalid responses safely', async () => {
    // 1. Malformed JSON
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{not valid json' }] } }] })
    }) as unknown as typeof fetch;
    await expect(
      generateAIWordPack({ theme: 'Test', provider: 'gemini', apiKey: 'k1' })
    ).rejects.toThrow(/invalid JSON/i);

    // 2. Rejected key (401) — never echoes key
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401 }) as unknown as typeof fetch;
    await expect(
      generateAIWordPack({ theme: 'Test', provider: 'openai', apiKey: 'super-secret-k' })
    ).rejects.toThrow(/rejected the API key/i);

    // 3. Rate limit (429)
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 429 }) as unknown as typeof fetch;
    await expect(
      generateAIWordPack({ theme: 'Test', provider: 'gemini', apiKey: 'k2' })
    ).rejects.toThrow(/rate limit/i);

    // 4. Timeout (AbortError)
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    globalThis.fetch = vi.fn().mockRejectedValue(abortErr) as unknown as typeof fetch;
    await expect(
      generateAIWordPack({ theme: 'Test', provider: 'gemini', apiKey: 'k3' })
    ).rejects.toThrow(/timed out/i);

    // 5. All invalid word entries
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                name: 'Broken',
                words: [{ word: 'Same', decoyWord: 'Same', difficulty: 'easy', vagueHint: 'bad' }]
              })
            }
          }
        ]
      })
    }) as unknown as typeof fetch;
    await expect(
      generateAIWordPack({ theme: 'Broken', provider: 'openai', apiKey: 'k4' })
    ).rejects.toThrow(/No valid words remained/i);
  });
});
