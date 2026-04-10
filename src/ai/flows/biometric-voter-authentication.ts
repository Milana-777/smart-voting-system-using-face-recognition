'use server';
/**
 * @fileOverview This file defines the Genkit flow for biometric voter authentication.
 * It strictly enforces liveness detection to prevent spoofing with mobile screens or printouts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const BiometricVoterAuthenticationInputSchema = z.object({
  aadhaarNumber: z.string().describe("The 12-digit Aadhaar number."),
  liveFaceDataUri: z.string().describe("A real-time captured photo of the person attempting to vote."),
  storedFaceDescription: z.string().describe("Stored biometric signature from enrollment."),
});
export type BiometricVoterAuthenticationInput = z.infer<typeof BiometricVoterAuthenticationInputSchema>;

const BiometricVoterAuthenticationOutputSchema = z.object({
  isAuthenticated: z.boolean().describe("True if successfully authenticated and verified as a live person."),
  message: z.string().describe("User-facing message explaining the result."),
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
      isLive: z.boolean().describe("Whether the image is a real, three-dimensional person. False if it's a photo, screen, or print."),
      isMatch: z.boolean().describe("Whether the live face matches the biometric description provided."),
      reason: z.string().describe("Internal reasoning for the decision."),
    }),
  },
  model: googleAI.model('gemini-2.5-flash'),
  prompt: `You are a high-security biometric agent. 

CRITICAL SECURITY RULES:
1. **Liveness Detection**: Analyze the image for patterns suggesting it's a photo of a screen, a mobile device, or a printed photograph. Look for screen glare, moiré patterns, or lack of depth. Set 'isLive' to false if spoofing is suspected.
2. **Identity Match**: Compare the current person to this biometric profile: "{{storedFaceDescription}}". Set 'isMatch' to true only if they are clearly the same person.

Live Image: {{media url=liveFaceDataUri}}`,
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
      return { isAuthenticated: false, message: "Biometric processing error. Please try again." };
    }

    if (!output.isLive) {
      return { 
        isAuthenticated: false, 
        message: "Spoofing detected. Please use a live camera. Digital photos of faces are not permitted." 
      };
    }

    if (!output.isMatch) {
      return { 
        isAuthenticated: false, 
        message: "Identity mismatch. The face provided does not match the registered Aadhaar profile." 
      };
    }

    return { isAuthenticated: true, message: "Biometric verification successful. Access granted." };
  } catch (error: any) {
    console.error("Biometric Flow Error:", error);
    const errorMsg = error.message || '';
    if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
      return { isAuthenticated: false, message: "System at capacity. Please retry in 10 seconds." };
    }
    return { isAuthenticated: false, message: "Verification failed. Ensure your face is clearly visible and well-lit." };
  }
}
