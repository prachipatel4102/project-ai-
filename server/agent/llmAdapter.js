const { GoogleGenAI } = require('@google/genai');
const { GEMINI_API_KEY, GEMINI_MODEL } = require('../src/config/env');

/**
 * Swappable LLM Adapter Interface.
 * Any provider implementing `generateTurn({ systemPrompt, contents, toolDeclarations })`
 * can replace Gemini without changing the agent orchestrator.
 */
class GeminiAdapter {
  constructor() {
    this.apiKey = GEMINI_API_KEY;
    this.model = GEMINI_MODEL || 'gemini-3.5-flash-lite';
    this.client =
      this.apiKey && !this.apiKey.includes('your_')
        ? new GoogleGenAI({ apiKey: this.apiKey })
        : null;
  }

  isConfigured() {
    return Boolean(this.client);
  }

  async generateTurn({ systemPrompt, contents, toolDeclarations }) {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }

    const response = await this.client.models.generateContent({
      model: this.model,
      contents,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 900,
        temperature: 0.4,
        tools: toolDeclarations?.length ? [{ functionDeclarations: toolDeclarations }] : undefined,
      },
    });

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const functionCalls = parts.filter((p) => p.functionCall).map((p) => p.functionCall);
    const text = parts
      .filter((p) => typeof p.text === 'string')
      .map((p) => p.text)
      .join('')
      .trim();

    const tokenUsage =
      (response.usageMetadata?.promptTokenCount || 0) +
      (response.usageMetadata?.candidatesTokenCount || 0);

    return {
      text,
      functionCalls,
      rawContent: candidate?.content || null,
      tokenUsage,
    };
  }
}

module.exports = { GeminiAdapter };
