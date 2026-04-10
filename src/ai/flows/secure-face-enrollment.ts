'use server';
/**
 * @fileOverview This file implements the Genkit flow for secure face enrollment with liveness detection
 * and biometric uniqueness checking.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const SecureFaceEnrollmentInputSchema = z.object({
  aadhaarNumber: z.string().describe('The unique Aadhaar number of the user.'),
  faceImageDataUri:
    z.string().describe(
      "A photo of the user's face, as a data URI that must include a MIME type and use Base64 encoding."
    ),
  existingEncodings: z.array(z.string()).optional().describe('List of textual descriptions of already registered faces to check for duplicates.'),
});
export type SecureFaceEnrollmentInput = z.infer<typeof SecureFaceEnrollmentInputSchema>;

const SecureFaceEnrollmentOutputSchema = z.object({
  isLive: z.boolean().describe('True if the system detects a live person, false otherwise.'),
  isDuplicate: z.boolean().describe('True if this face matches an existing record in the system.'),
  faceEncodingDescription:
    z.string()
      .optional()
      .describe(
        'A detailed, unique textual description of the facial features for future comparison.'
      ),
  enrollmentStatus: z.enum(['success', 'failure']).describe('Status of the face enrollment.'),
  message: z.string().describe('A message detailing the outcome.'),
});
export type SecureFaceEnrollmentOutput = z.infer<typeof SecureFaceEnrollmentOutputSchema>;

const secureFaceEnrollmentPrompt = ai.definePrompt({
  name: 'secureFaceEnrollmentPrompt',
  input: { schema: SecureFaceEnrollmentInputSchema },
  output: { schema: SecureFaceEnrollmentOutputSchema },
  model: googleAI.model('gemini-2.5-flash'), 
  prompt: `You are an expert in biometric security. Analyze the provided image.

1. **Liveness Check**: Ensure the image is a live person (not a photo of a photo/screen).
2. **Face Count**: Ensure exactly one face is present.
3. **Face Encoding**: Generate a highly detailed textual description of facial features (eye distance, nose shape, jawline, specific markers).
4. **Uniqueness Check**: Compare the person in the current image with the provided list of "Existing Encodings". 
   - If the person in the image matches any description in the list, set 'isDuplicate' to true.
   - Be extremely precise; if it's the same person, you MUST flag it as a duplicate.

Existing Encodings:
{{#each existingEncodings}}
- Profile {{@index}}: {{{this}}}
{{/each}}

User's Aadhaar: {{{aadhaarNumber}}}
Face Image: {{media url=faceImageDataUri}}`,
});

export async function secureFaceEnrollment(
  input: SecureFaceEnrollmentInput
): Promise<SecureFaceEnrollmentOutput> {
  try {
    const { output } = await secureFaceEnrollmentPrompt(input);
    if (!output) {
      return {
        isLive: false,
        isDuplicate: false,
        enrollmentStatus: 'failure',
        message: 'Biometric engine returned no data.',
      };
    }
    
    if (output.isDuplicate) {
      return {
        ...output,
        enrollmentStatus: 'failure',
        message: 'Duplicate biometric detected. This face is already registered under a different identity.',
      };
    }

    if (!output.isLive) {
      return {
        ...output,
        enrollmentStatus: 'failure',
        message: 'Liveness check failed. Please use a live camera and ensure proper lighting.',
      };
    }

    return {
      ...output,
      enrollmentStatus: output.faceEncodingDescription ? 'success' : 'failure',
      message: output.faceEncodingDescription ? 'Biometric identity enrolled successfully.' : 'Could not generate biometric profile.',
    };
  } catch (error: any) {
    const errorMsg = error.message || '';
    if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
      return {
        isLive: false, isDuplicate: false, enrollmentStatus: 'failure',
        message: "Biometric servers are at capacity. Please wait 15 seconds and try again.",
      };
    }
    if (errorMsg.includes('503') || errorMsg.includes('UNAVAILABLE')) {
      return {
        isLive: false, isDuplicate: false, enrollmentStatus: 'failure',
        message: "Biometric service is temporarily unavailable. High demand detected. Please try again in 10 seconds.",
      };
    }
    return {
      isLive: false, isDuplicate: false, enrollmentStatus: 'failure',
      message: `Identity verification error. Please ensure your camera is positioned correctly and lighting is adequate.`,
    };
  }
}
