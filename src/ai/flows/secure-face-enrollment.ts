'use server';
/**
 * @fileOverview This file implements the Genkit flow for secure face enrollment with liveness detection.
 * It processes a user's face image to check for liveness and generate a unique textual encoding of facial features.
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
      "A photo of the user's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SecureFaceEnrollmentInput = z.infer<typeof SecureFaceEnrollmentInputSchema>;

const SecureFaceEnrollmentOutputSchema = z.object({
  isLive: z.boolean().describe('True if the system detects a live person, false otherwise.'),
  multipleFacesDetected:
    z.boolean().optional().describe('True if multiple faces were detected in the image, false otherwise.'),
  faceEncodingDescription:
    z.string()
      .optional()
      .describe(
        'A detailed, unique textual description of the facial features suitable for encoding and comparison, if liveness is confirmed and only one face is detected.'
      ),
  enrollmentStatus: z.enum(['success', 'failure']).describe('Status of the face enrollment.'),
  message: z.string().describe('A message detailing the outcome of the enrollment process.'),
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
  model: 'googleai/gemini-1.5-flash-latest', // Using a multi-modal model for image analysis
  prompt: `You are an expert in biometric security and facial analysis. Your task is to analyze a provided image of a person's face to determine if it is from a live person or a spoofing attempt (e.g., a photo, screen image, or printed picture).

First, count the number of faces in the image. If more than one face is detected, set 'multipleFacesDetected' to true and 'isLive' to false, then provide an appropriate message.

Second, if only one face is detected, perform a liveness detection check on that single face. Look for signs that indicate a live person versus a static image or a spoof.
Consider the following:
- Natural skin texture, subtle variations in color, and natural reflections.
- Absence of unnatural patterns, pixelation, or screen glare typical of photos or digital displays.
- Presence of depth cues, even subtle ones.
- Absence of paper texture or print artifacts.
- General authenticity of the human face.

Third, if the liveness detection is successful and the image appears to be a live capture with only one face, generate a highly detailed and unique textual description of the facial features. This description should be comprehensive enough to act as a unique "encoding" for future comparison, identifying key features like:
- Eye shape, color, and specific details around them (e.g., wrinkles, distinct eyelid features).
- Nose bridge, tip, and nostril characteristics.
- Lip shape, fullness, and any unique features.
- Jawline, chin shape, and facial contours.
- Hairline, and general hair appearance if visible.
- Any distinguishing marks, moles, or scars.
- Overall face shape.
Ensure this description is distinct and comprehensive for identification purposes.

If the liveness check fails, or if multiple faces are detected, do not generate a face encoding.

Output your response as a JSON object with the following structure. Make sure the 'message' field clearly explains the outcome, e.g., "Liveness detection failed." or "Multiple faces detected." if enrollment fails.

User's Aadhaar Number: {{{aadhaarNumber}}}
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
          enrollmentStatus: 'failure',
          message: 'Failed to process face image or get a valid output from the model.',
        };
      }
      // Ensure message is provided if enrollmentStatus is 'failure' or isLive is false
      if (output.enrollmentStatus === 'failure' && !output.message) {
        output.message = 'Face enrollment failed due to an unknown reason.';
      } else if (!output.isLive && !output.message) {
        output.message = output.multipleFacesDetected ? 'Multiple faces detected.' : 'Liveness detection failed.';
      }

      return output;
    } catch (error: any) {
      console.error('Error in secureFaceEnrollmentFlow:', error);
      return {
        isLive: false,
        enrollmentStatus: 'failure',
        message: `An error occurred during face enrollment: ${error.message || 'Unknown error'} `,
      };
    }
  }
);
