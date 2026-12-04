const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

export class GeminiServiceError extends Error {
    constructor(message, status = 502) {
        super(message);
        this.status = status;
    }
}

const validateInsights = (value) => {
    if (!value || typeof value.summary !== 'string' ||
        !Array.isArray(value.observations) || !Array.isArray(value.suggestions)) {
        throw new GeminiServiceError('Gemini returned an invalid insights response');
    }

    const strings = [...value.observations, ...value.suggestions];
    if (!strings.every((item) => typeof item === 'string')) {
        throw new GeminiServiceError('Gemini returned an invalid insights response');
    }

    return {
        summary: value.summary.slice(0, 500),
        observations: value.observations.slice(0, 3).map((item) => item.slice(0, 240)),
        suggestions: value.suggestions.slice(0, 3).map((item) => item.slice(0, 240)),
    };
};

export const generateGeminiInsights = async (spendingSummary) => {
    const apiKey = process.env.GEMINI_API;
    if (!apiKey) {
        throw new GeminiServiceError('AI insights are not configured on the server', 503);
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const prompt = [
        'You are a personal-finance spending summarizer. Use only the aggregated data below.',
        'Return valid JSON with exactly these properties: summary (string), observations (array of up to 3 short strings), suggestions (array of up to 3 short strings).',
        'Do not infer missing facts, claim predictions, or provide investment, tax, debt, or other professional financial advice.',
        'Suggestions should be general, practical budgeting ideas. If the data is limited, say so.',
        `Aggregated spending data:\n${JSON.stringify(spendingSummary)}`,
    ].join('\n\n');

    let response;
    try {
        response = await fetch(`${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.3,
                    maxOutputTokens: 512,
                },
            }),
            signal: AbortSignal.timeout(15000),
        });
    } catch {
        throw new GeminiServiceError('Could not reach the Gemini AI service');
    }

    if (!response.ok) {
        throw new GeminiServiceError(`Gemini AI request failed with status ${response.status}`);
    }

    let payload;
    try {
        payload = await response.json();
    } catch {
        throw new GeminiServiceError('Gemini returned an unreadable response');
    }

    const generatedText = payload.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('')
        .trim();
    if (!generatedText) {
        throw new GeminiServiceError('Gemini did not return insights');
    }

    try {
        return validateInsights(JSON.parse(generatedText));
    } catch (error) {
        if (error instanceof GeminiServiceError) throw error;
        throw new GeminiServiceError('Gemini returned an invalid insights response');
    }
};
