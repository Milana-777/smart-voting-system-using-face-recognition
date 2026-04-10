'use server';
/**
 * @fileOverview This file defines the Genkit flow for biometric voter authentication.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const BiometricVoterAuthenticationInputSchema = z.object({
  aadhaarNumber: z.string().describe("The 12-digit Aadhaar number."),
  liveFaceDataUri: z.string().describe("A real-time captured photo."),
  storedFaceDescription: z.string().describe("Stored facial feature description."),
});
export type BiometricVoterAuthenticationInput = z.infer<typeof BiometricVoterAuthenticationInputSchema>;

const BiometricVoterAuthenticationOutputSchema = z.object({
  isAuthenticated: z.boolean().describe("True if successfully authenticated."),
  message: z.string().describe("Result message."),
});
export type BiometricVoterAuthenticationOutput = z.infer<typeof BiometricVoterAuthenticationOutputSchema>;

const biometricMatchPrompt = ai.definePrompt({
  name: 'biometricMatchPrompt',
  input: {
    schema: z.object({
      liveFaceDataUri: z.string(),
      storedFaceDescription: z.string(),
    }),
  },
  output: {
    schema: z.object({
      isLive: z.boolean(),
      isMatch: z.boolean(),
      reason: z.string(),
    }),
  },
  model: googleAI.model('gemini-2.5-flash'),
  prompt: `You are a biometric security agent. 
1. **Liveness**: Check if the image is a live person (not a photo of a screen or print).
2. **Match**: Compare the person in the live photo to this biometric profile: "{{storedFaceDescription}}"

Live Photo: {{media url=liveFaceDataUri}}`,
});

export async function biometricVoterAuthentication(
  input: BiometricVoterAuthenticationInput
): Promise<BiometricVoterAuthenticationOutput> {
  try {
    const { output } = await biometricMatchPrompt({ 
      liveFaceDataUri: input.liveFaceDataUri,
      storedFaceDescription: input.storedFaceDescription
    });

    if (!output) {
      return { isAuthenticated: false, message: "Verification system failure." };
    }

    if (!output.isLive) {
      return { isAuthenticated: false, message: "Liveness detection failed. Please use a live camera." };
    }

    if (!output.isMatch) {
      return { isAuthenticated: false, message: "Biometric identity mismatch." };
    }

    return { isAuthenticated: true, message: "Biometric authentication successful." };
  } catch (error: any) {
    const errorMsg = error.message || '';
    if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
      return { isAuthenticated: false, message: "Biometric quota exceeded. Please try again in 15 seconds." };
    }
    if (errorMsg.includes('503') || errorMsg.includes('UNAVAILABLE')) {
      return { isAuthenticated: false, message: "Biometric service busy. Retrying in 10 seconds is recommended." };
    }
    return { isAuthenticated: false, message: "Identity verification error. Please ensure your camera is positioned correctly." };
  }
}
