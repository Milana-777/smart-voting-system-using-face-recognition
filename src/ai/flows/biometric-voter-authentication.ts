'use server';
/**
 * @fileOverview This file defines the Genkit flow for biometric voter authentication.
 * It handles Aadhaar number and real-time face recognition, matching against stored biometric profiles.
 *
 * - biometricVoterAuthentication - The main function to perform biometric authentication.
 * - BiometricVoterAuthenticationInput - The input type for the authentication function.
 * - BiometricVoterAuthenticationOutput - The return type for the authentication function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define Input Schema
const BiometricVoterAuthenticationInputSchema = z.object({
  aadhaarNumber: z.string().length(12, "Aadhaar number must be 12 digits long.").describe("The 12-digit Aadhaar number for voter authentication."),
  liveFaceDataUri: z
    .string()
    .describe(
      "A real-time captured photo of the user's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  storedFaceDescription: z.string().describe("The previously stored textual description of the user's facial features to match against."),
});
export type BiometricVoterAuthenticationInput = z.infer<typeof BiometricVoterAuthenticationInputSchema>;

// Define Output Schema
const BiometricVoterAuthenticationOutputSchema = z.object({
  isAuthenticated: z.boolean().describe("True if the user is successfully authenticated, false otherwise."),
  message: z.string().describe("A message indicating the authentication result or reason for failure."),
});
export type BiometricVoterAuthenticationOutput = z.infer<typeof BiometricVoterAuthenticationOutputSchema>;

// --- Genkit Prompt for AI-driven Liveness and Comparison ---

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
      isLive: z.boolean().describe("True if the captured face appears to be from a live person, false if it appears to be a spoof."),
      isMatch: z.boolean().describe("True if the person in the image matches the provided facial feature description."),
      reason: z.string().describe("Explanation if liveness or matching fails."),
    }),
  },
  model: 'googleai/gemini-1.5-flash',
  prompt: `You are a highly advanced biometric security agent. You are provided with a live camera capture and a detailed description of a registered voter's facial features.

Task:
1. **Liveness Detection**: Analyze the image for signs of spoofing (screen reflections, paper textures, 2D photos, or unnatural lighting).
2. **Identity Verification**: Compare the person in the provided image against this stored biometric profile:
   
   Stored Profile Description: "{{storedFaceDescription}}"

Determine if the person in the photo is both a live human and a positive match for the description.

Live Photo: {{media url=liveFaceDataUri}}`,
});

// --- Genkit Flow ---

const biometricVoterAuthenticationFlow = ai.defineFlow(
  {
    name: 'biometricVoterAuthenticationFlow',
    inputSchema: BiometricVoterAuthenticationInputSchema,
    outputSchema: BiometricVoterAuthenticationOutputSchema,
  },
  async (input) => {
    try {
      const result = await biometricMatchPrompt({ 
        liveFaceDataUri: input.liveFaceDataUri,
        storedFaceDescription: input.storedFaceDescription
      });

      const output = result.output;

      if (!output) {
        return {
          isAuthenticated: false,
          message: "Failed to process the biometric verification. Please try again.",
        };
      }

      if (!output.isLive) {
        return {
          isAuthenticated: false,
          message: output.reason || "Liveness detection failed. Spoof attempt detected.",
        };
      }

      if (!output.isMatch) {
        return {
          isAuthenticated: false,
          message: "Identity verification failed. Your face does not match our records.",
        };
      }

      // Authentication successful
      return {
        isAuthenticated: true,
        message: "Biometric authentication successful.",
      };
    } catch (error: any) {
      console.error('Biometric Auth Error:', error);
      
      // Handle Quota Exhaustion (429) specifically
      if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
        return {
          isAuthenticated: false,
          message: "The verification system is currently busy. Please wait 10 seconds and try again.",
        };
      }

      return {
        isAuthenticated: false,
        message: `System Error: ${error.message || 'Verification engine failed.'}`,
      };
    }
  }
);

/**
 * Performs biometric voter authentication using Aadhaar number and real-time face recognition.
 * Includes AI-driven anti-spoofing and face matching against registered data.
 */
export async function biometricVoterAuthentication(
  input: BiometricVoterAuthenticationInput
): Promise<BiometricVoterAuthenticationOutput> {
  return biometricVoterAuthenticationFlow(input);
}
