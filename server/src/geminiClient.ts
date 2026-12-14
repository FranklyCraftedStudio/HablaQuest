import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

export interface GeminiClientConfigInfo {
  authMode: 'vertex-enterprise' | 'gemini-api-key';
  model: string;
  project?: string;
  location?: string;
}

const useEnterprise =
  process.env.GOOGLE_GENAI_USE_ENTERPRISE?.toLowerCase() === 'true' ||
  process.env.GOOGLE_GENAI_USE_VERTEXAI?.toLowerCase() === 'true';

const defaultModel = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

let aiInstance: GoogleGenAI | null = null;

export function getGeminiConfigInfo(): GeminiClientConfigInfo {
  const apiKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

  if (useEnterprise) {
    return {
      authMode: 'vertex-enterprise',
      model: defaultModel,
      ...(apiKey
        ? {}
        : {
            project: process.env.GOOGLE_CLOUD_PROJECT,
            location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
          }),
    };
  }

  return {
    authMode: 'gemini-api-key',
    model: defaultModel,
  };
}

export function getGenAIClient(): GoogleGenAI {
  if (aiInstance) {
    return aiInstance;
  }

  const apiKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

  if (useEnterprise) {
    // Vertex AI / Agent Platform Express Mode using an AQ. API key
    if (apiKey) {
      aiInstance = new GoogleGenAI({
        vertexai: true,
        apiKey,
      });
      return aiInstance;
    }

    // Standard Vertex AI using Application Default Credentials (gcloud)
    const project = process.env.GOOGLE_CLOUD_PROJECT?.trim();
    const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || 'us-central1';

    if (!project) {
      throw new Error(
        'GOOGLE_GENAI_USE_ENTERPRISE is true, but neither GEMINI_API_KEY nor GOOGLE_CLOUD_PROJECT is set in .env.'
      );
    }

    aiInstance = new GoogleGenAI({
      vertexai: true,
      project,
      location,
    });
    return aiInstance;
  }

  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY in .env (or set GOOGLE_GENAI_USE_ENTERPRISE=true with GOOGLE_CLOUD_PROJECT).'
    );
  }

  aiInstance = new GoogleGenAI({
    vertexai: false,
    apiKey,
  });

  return aiInstance;
}

export function getModelName(): string {
  return defaultModel;
}