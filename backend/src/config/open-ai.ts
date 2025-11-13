import OpenAI from "openai";
import { ApiError } from "../utils/apiError";

export const getOpenAIClient = (): OpenAI => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw ApiError.internal('OPENAI_API_KEY is not configured in environment variables');
    }
    return new OpenAI({
        apiKey: apiKey,
    });
};