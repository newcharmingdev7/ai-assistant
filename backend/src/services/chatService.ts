import { ApiError } from '../utils/apiError';
import { getOpenAIClient } from '../config/open-ai';
import { ChatRefinementResult } from '../types';
import { chatRefinementPrompt, chatRefinementSystemPrompt } from '../data/prompt';

const parseAiResponse = (content: string): ChatRefinementResult => {
  const cleaned = content
    .replace(/```json\s*/gi, '')
    .replace(/```\s*$/g, '')
    .trim();

  let parsed: any;

  try {
    parsed = JSON.parse(cleaned);
  } catch (error) {
    throw ApiError.internal('Failed to parse AI response. Please try again.');
  }

  if (!parsed || typeof parsed.polishedChat !== 'string') {
    throw ApiError.internal('AI response is missing a polished chat message.');
  }

  const toArray = (value: any): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value
        .map((item) => String(item).trim())
        .filter((item) => item.length > 0);
    }
    if (typeof value === 'string') {
      return value
        .split(/\n|;/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
    return [];
  };

  const matchScoreRaw = parsed.matchScore ?? parsed.score ?? parsed.match;
  const matchScoreNumber = Number(matchScoreRaw);
  const matchScore = Number.isFinite(matchScoreNumber)
    ? Math.min(100, Math.max(0, Math.round(matchScoreNumber)))
    : 0;

  return {
    polishedChat: parsed.polishedChat.trim(),
    issues: toArray(parsed.issues || parsed.problems || parsed.concerns),
    tips: toArray(parsed.tips || parsed.recommendations || parsed.improvements),
    matchScore,
  };
};

export const refineChat = async (draft: string): Promise<ChatRefinementResult> => {
  if (!draft || draft.trim().length === 0) {
    throw ApiError.badRequest('Draft chat message is required');
  }

  const openai = getOpenAIClient();
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    temperature: 0.4,
    max_tokens: 600,
    messages: [
      {
        role: 'system',
        content: chatRefinementSystemPrompt,
      },
      {
        role: 'user',
        content: chatRefinementPrompt(draft),
      },
    ],
  });

  const aiMessage = completion.choices[0]?.message?.content;

  if (!aiMessage) {
    throw ApiError.internal('OpenAI returned an empty response. Please try again.');
  }

  return parseAiResponse(aiMessage);
};


