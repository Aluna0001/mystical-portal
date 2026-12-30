const API_URL = "https://api.mistral.ai/v1/chat/completions";

// Used when no API key is set, so the app can be tried without Mistral.
const sampleFortunes = {
  Aries: "Today brings new opportunities for leadership. Channel your natural energy into meaningful projects.",
  Taurus: "Stability and patience are your strengths today. Trust in your steady progress.",
  Gemini: "Communication flourishes today. Share your ideas and connect with others.",
  Cancer: "Nurture your emotional well-being today. Home and family bring comfort.",
  Leo: "Your creative energy shines brightly. Let your authentic self be seen.",
  Virgo: "Attention to detail serves you well today. Organize and refine your plans.",
  Libra: "Balance and harmony are within reach. Trust your instincts about relationships.",
  Scorpio: "Transformation is in the air. Embrace change with confidence.",
  Sagittarius: "Adventure calls to you today. Explore new possibilities.",
  Capricorn: "Ambition meets opportunity. Focus on your long-term goals.",
  Aquarius: "Innovation and vision guide you today. Think outside the box.",
  Pisces: "Intuition is your compass today. Trust your inner wisdom.",
};

const sampleAi = {
  async interpretTarotCard(card) {
    return `${card.name} emerges, carrying the essence of: ${card.baseMeaning}. This card suggests introspection and deeper understanding. Trust your intuition as you navigate this path forward.`;
  },
  async generateCosmicFortune(sign) {
    return sampleFortunes[sign];
  },
};

export function createAiService(apiKey) {
  if (!apiKey) return sampleAi;

  // Errors hold only the status code, never the visitor's question.
  async function ask(prompt) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "mistral-small-latest",
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`Mistral answered ${response.status}`);

    const text = (await response.json()).choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text) throw new Error("Mistral sent no text");
    return text;
  }

  return {
    interpretTarotCard: (card, question) =>
      ask(`You are a mystical tarot reader with deep spiritual insight.

Card drawn: ${card.name}
Card's essence: ${card.baseMeaning}
Reader's question: ${question}

Provide a concise, meaningful interpretation in 2 SHORT paragraphs (max 100 words total). Be direct and insightful. Use plain text without Markdown.`),

    generateCosmicFortune: (sign) => {
      const date = new Date().toLocaleDateString("en-GB", {
        timeZone: "Europe/Copenhagen",
        dateStyle: "full",
      });
      return ask(`You are a seasoned astrological expert who provides competent, insightful guidance on zodiac signs, thoughtfully interpreting their well-known stereotypes through informed and symbolic understanding.

Today is ${date}.
Zodiac sign: ${sign}

Write 2 sentences for today's cosmic fortune for this zodiac sign. Be true to the characteristics and stereotypes of the sign. Do not start with the zodiac sign name. Use plain text without Markdown.`);
    },
  };
}
