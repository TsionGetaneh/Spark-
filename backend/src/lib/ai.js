const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const getCompatibilityScore = async (userAInterests, userBInterests) => {
    try {
        const response = await client.messages.create({
            model: 'claude-3-haiku-20240307',
            max_tokens: 256,
            messages: [
                {
                    role: 'user',
                    content: `Given user A interests: ${JSON.stringify(userAInterests)} and user B interests: ${JSON.stringify(userBInterests)}, return a JSON object with exactly this shape: { "score": number between 0-100, "reason": "1 sentence warm tone explanation" }. Return only valid JSON, no extra text.`,
                },
            ],
        });

        const text = response.content[0].text.trim();
        // Extract JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return { score: 50, reason: "You two seem like a great match!" };
    } catch (err) {
        console.error('AI compatibility error:', err);
        return { score: 50, reason: "You two seem like a great match!" };
    }
};

const generatePhotoCaption = async (date) => {
    try {
        const response = await client.messages.create({
            model: 'claude-3-haiku-20240307',
            max_tokens: 64,
            messages: [
                {
                    role: 'user',
                    content: `Write a short, romantic, fun caption (max 12 words) for a couple's photo taken on ${date}. Tone: warm, playful, personal. Return only the caption text.`,
                },
            ],
        });
        return response.content[0].text.trim();
    } catch (err) {
        console.error('AI caption error:', err);
        return "A beautiful moment together 💕";
    }
};

const generateDaySummary = async (summary) => {
    try {
        const response = await client.messages.create({
            model: 'claude-3-haiku-20240307',
            max_tokens: 128,
            messages: [
                {
                    role: 'user',
                    content: `The user described their day as: '${summary}'. Write a warm, 1-sentence reflection they could share with their partner. Return only the reflection text.`,
                },
            ],
        });
        return response.content[0].text.trim();
    } catch (err) {
        console.error('AI day summary error:', err);
        return summary;
    }
};

module.exports = { getCompatibilityScore, generatePhotoCaption, generateDaySummary };
