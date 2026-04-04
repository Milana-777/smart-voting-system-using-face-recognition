'use server';
/**
 * @fileOverview This file implements the Genkit flow for secure face enrollment with liveness detection
 * and biometric uniqueness checking.
 *
 * - secureFaceEnrollment - A function that handles the secure face enrollment process.
 * - SecureFaceEnrollmentInput - The input type for the secureFaceEnrollment function.
 * - SecureFaceEnrollmentOutput - The return type for the secureFaceEnrollment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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
  multipleFacesDetected:
    z.boolean().optional().describe('True if multiple faces were detected in the image.'),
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

export async function secureFaceEnrollment(
  input: SecureFaceEnrollmentInput
): Promise<SecureFaceEnrollmentOutput> {
  return secureFaceEnrollmentFlow(input);
}

const secureFaceEnrollmentPrompt = ai.definePrompt({
  name: 'secureFaceEnrollmentPrompt',
  input: { schema: SecureFaceEnrollmentInputSchema },
  output: { schema: SecureFaceEnrollmentOutputSchema },
  model: 'googleai/gemini-1.5-flash', 
  prompt: `You are an expert in biometric security. Analyze the provided image.

1. **Liveness Check**: Ensure the image is a live person (not a photo of a photo/screen).
2. **Face Count**: Ensure exactly one face is present.
3. **Face Encoding**: Generate a highly detailed textual description of facial features (eye distance, nose shape, jawline, specific markers).
4. **Uniqueness Check**: Compare the person in the current image with the provided list of "Existing Encodings". 
   - If the person in the image matches any description in the list, set 'isDuplicate' to true.
   - Be precise; small changes in lighting or expression should still be recognized as the same person.

Existing Encodings:
{{#each existingEncodings}}
- Profile {{@index}}: {{{this}}}
{{/each}}

User's Aadhaar: {{{aadhaarNumber}}}
Face Image: {{media url=faceImageDataUri}}`,
});

const secureFaceEnrollmentFlow = ai.defineFlow(
  {
    name: 'secureFaceEnrollmentFlow',
    inputSchema: SecureFaceEnrollmentInputSchema,
    outputSchema: SecureFaceEnrollmentOutputSchema,
  },
  async (input) => {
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
          message: 'Duplicate biometric detected. This face is already registered under a different ID.',
        };
      }

      if (!output.isLive) {
        return {
          ...output,
          enrollmentStatus: 'failure',
          message: output.message || 'Liveness check failed.',
        };
      }

      return {
        ...output,
        enrollmentStatus: output.faceEncodingDescription ? 'success' : 'failure',
        message: output.faceEncodingDescription ? 'Enrollment successful.' : 'Could not generate biometric profile.',
      };
    } catch (error: any) {
      console.error('Enrollment Flow Error:', error);

      // Handle Quota Exhaustion (429) specifically
      if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
        return {
          isLive: false,
          isDuplicate: false,
          enrollmentStatus: 'failure',
          message: "Biometric servers are currently busy. Please wait a few seconds and try again.",
        };
      }

      return {
        isLive: false,
        isDuplicate: false,
        enrollmentStatus: 'failure',
        message: `System Error: ${error.message || 'Unknown error'}`,
      };
    }
  }
);
