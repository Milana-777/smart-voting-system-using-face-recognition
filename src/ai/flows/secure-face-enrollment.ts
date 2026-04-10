'use server';
/**
 * @fileOverview Secure face enrollment with biometric uniqueness logic.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const SecureFaceEnrollmentInputSchema = z.object({
  aadhaarNumber: z.string().describe('The Aadhaar number.'),
  faceImageDataUri: z.string().describe("Photo data URI."),
  existingEncodings: z.array(z.string()).optional().describe('Textual descriptions of registered faces.'),
});
export type SecureFaceEnrollmentInput = z.infer<typeof SecureFaceEnrollmentInputSchema>;

const SecureFaceEnrollmentOutputSchema = z.object({
  isLive: z.boolean().describe("Whether the person is live."),
  isDuplicate: z.boolean().describe("Whether this face matches another person."),
  faceEncodingDescription: z.string().optional().describe("Unique textual signature of the face."),
  enrollmentStatus: z.enum(['success', 'failure']),
  message: z.string(),
});
export type SecureFaceEnrollmentOutput = z.infer<typeof SecureFaceEnrollmentOutputSchema>;

const secureFaceEnrollmentPrompt = ai.definePrompt({
  name: 'secureFaceEnrollmentPrompt',
  input: { schema: SecureFaceEnrollmentInputSchema },
  output: { schema: SecureFaceEnrollmentOutputSchema },
  model: googleAI.model('gemini-2.5-flash'), 
  prompt: `You are a biometric security agent. 
1. **Liveness**: Ensure the person is live (not a photo/screen).
2. **Encoding**: Generate a detailed textual signature of facial features (distance between eyes, nose bridge width, jawline shape).
3. **Uniqueness**: Compare this face against the following list. If the person in the image matches any description, set 'isDuplicate' to true.

Existing Encodings:
{{#each existingEncodings}}
- Profile {{@index}}: {{{this}}}
{{/each}}

User Aadhaar: {{{aadhaarNumber}}}
Image: {{media url=faceImageDataUri}}`,
});

export async function secureFaceEnrollment(
  input: SecureFaceEnrollmentInput
): Promise<SecureFaceEnrollmentOutput> {
  try {
    const { output } = await secureFaceEnrollmentPrompt(input);
    
    if (!output) {
      return { isLive: false, isDuplicate: false, enrollmentStatus: 'failure', message: 'Biometric engine failed.' };
    }
    
    if (output.isDuplicate) {
      return { ...output, enrollmentStatus: 'failure', message: 'Biometric uniqueness violation. This face is already registered under another ID.' };
    }

    if (!output.isLive) {
      return { ...output, enrollmentStatus: 'failure', message: 'Liveness detection failed. Please look directly at the camera.' };
    }

    return {
      ...output,
      enrollmentStatus: 'success',
      message: 'Identity securely enrolled.',
    };
  } catch (error: any) {
    const errorMsg = error.message || '';
    if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
      return { isLive: false, isDuplicate: false, enrollmentStatus: 'failure', message: "System capacity exceeded. Please retry in 10 seconds." };
    }
    return { isLive: false, isDuplicate: false, enrollmentStatus: 'failure', message: "Verification error. Please ensure your face is well-lit." };
  }
}
