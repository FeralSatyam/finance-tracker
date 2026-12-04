import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { generateGeminiInsights, GeminiServiceError } from '../src/services/geminiService.js';

const originalApiKey = process.env.GEMINI_API;
const originalFetch = globalThis.fetch;

afterEach(() => {
    if (originalApiKey === undefined) delete process.env.GEMINI_API;
    else process.env.GEMINI_API = originalApiKey;
    globalThis.fetch = originalFetch;
});

test('sends the API key in a header and returns validated insights', async () => {
    process.env.GEMINI_API = 'test-key';
    globalThis.fetch = async (url, options) => {
        assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent');
        assert.equal(options.headers['x-goog-api-key'], 'test-key');
        assert.equal(url.includes('test-key'), false);

        return new Response(JSON.stringify({
            candidates: [{
                content: {
                    parts: [{
                        text: JSON.stringify({
                            summary: 'Expenses are higher this month.',
                            observations: ['Transport spending is the largest category.'],
                            suggestions: ['Review recurring transport costs.'],
                        }),
                    }],
                },
            }],
        }), { status: 200 });
    };

    const result = await generateGeminiInsights({ transactionCount: 2 });
    assert.deepEqual(result, {
        summary: 'Expenses are higher this month.',
        observations: ['Transport spending is the largest category.'],
        suggestions: ['Review recurring transport costs.'],
    });
});

test('reports missing API key without making a request', async () => {
    delete process.env.GEMINI_API;
    globalThis.fetch = async () => {
        assert.fail('fetch should not be called without an API key');
    };

    await assert.rejects(
        generateGeminiInsights({ transactionCount: 1 }),
        (error) => error instanceof GeminiServiceError &&
            error.status === 503 &&
            error.message === 'AI insights are not configured on the server'
    );
});

test('rejects malformed Gemini output instead of returning a fallback', async () => {
    process.env.GEMINI_API = 'test-key';
    globalThis.fetch = async () => new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: '{"summary": "missing arrays"}' }] } }],
    }), { status: 200 });

    await assert.rejects(
        generateGeminiInsights({ transactionCount: 1 }),
        (error) => error instanceof GeminiServiceError &&
            error.message === 'Gemini returned an invalid insights response'
    );
});
