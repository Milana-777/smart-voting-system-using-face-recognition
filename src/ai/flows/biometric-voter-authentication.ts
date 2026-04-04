'use server';
/**
 * @fileOverview This file defines the Genkit flow for biometric voter authentication.
 * It handles Aadhaar number and real-time face recognition, including AI-driven anti-spoofing.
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
});
export type BiometricVoterAuthenticationInput = z.infer<typeof BiometricVoterAuthenticationInputSchema>;

// Define Output Schema
const BiometricVoterAuthenticationOutputSchema = z.object({
  isAuthenticated: z.boolean().describe("True if the user is successfully authenticated, false otherwise."),
  message: z.string().describe("A message indicating the authentication result or reason for failure."),
  userName: z.string().optional().describe("The name of the authenticated user, if successful."),
});
export type BiometricVoterAuthenticationOutput = z.infer<typeof BiometricVoterAuthenticationOutputSchema>;

// --- Genkit Tools ---

// Tool to simulate fetching registered user data from a database
const getRegisteredUserData = ai.defineTool(
  {
    name: 'getRegisteredUserData',
    description: 'Retrieves registered user data including their stored face encoding, name, and verification status for a given Aadhaar number. This simulates a database lookup.',
    inputSchema: z.object({
      aadhaarNumber: z.string().describe('The Aadhaar number to look up.'),
    }),
    outputSchema: z.object({
      userName: z.string().describe('The registered name of the user.'),
      registeredFaceEncoding: z.string().describe('The stored Base64 encoded facial features of the user.'),
      isVerified: z.boolean().describe('Whether the user account is verified.'),
    }).nullable(), // Returns null if user not found
  },
  async (input) => {
    // --- MOCK IMPLEMENTATION ---
    // In a real application, this would query your database (e.g., MySQL/PostgreSQL)
    // and retrieve the face_encoding, name, and is_verified status for the given Aadhaar.
    // For demonstration, we use a hardcoded mock data.
    const mockUsers = {
      '123456789012': {
        userName: 'Alice Smith',
        // This is a dummy encoding. In reality, it would be a long string from a face recognition library.
        registeredFaceEncoding: 'encoded_face_data_for_alice_123456789012',
        isVerified: true,
      },
      '987654321098': {
        userName: 'Bob Johnson',
        registeredFaceEncoding: 'encoded_face_data_for_bob_987654321098',
        isVerified: true,
      },
      '111222333444': {
        userName: 'Charlie Brown',
        registeredFaceEncoding: 'encoded_face_data_for_charlie_111222333444',
        isVerified: false, // Unverified user
      },
    };

    return (mockUsers as any)[input.aadhaarNumber] || null;
    // --- END MOCK IMPLEMENTATION ---
  }
);

// Tool to simulate face encoding extraction and comparison
const extractAndCompareFaceEncoding = ai.defineTool(
  {
    name: 'extractAndCompareFaceEncoding',
    description: 'Extracts the facial encoding from a provided live face image and compares it against a known registered face encoding. Returns true if they match, false otherwise. This simulates a face recognition library call.',
    inputSchema: z.object({
      liveFaceDataUri: z.string().describe('The data URI of the live captured face image.'),
      registeredFaceEncoding: z.string().describe('The stored Base64 encoded facial features of the registered user.'),
    }),
    outputSchema: z.object({
      isMatch: z.boolean().describe('True if the live face matches the registered encoding, false otherwise.'),
    }),
  },
  async (input) => {
    // --- MOCK IMPLEMENTATION ---
    // In a real application, this would involve:
    // 1. Decoding input.liveFaceDataUri to an image.
    // 2. Using a face recognition library (e.g., OpenCV + face_recognition)
    //    to extract the encoding from the live image.
    // 3. Comparing the extracted live encoding with input.registeredFaceEncoding.
    // For demonstration, we'll use a simplified comparison.
    // We'll consider a match if the liveFaceDataUri contains a placeholder string
    // that conceptually matches the registered encoding.
    const expectedEncodingFragment = input.registeredFaceEncoding.replace('encoded_face_data_for_', '').replace(/_[0-9]+$/, ''); // e.g., 'alice' or 'bob'

    const isMatch = input.liveFaceDataUri.includes(expectedEncodingFragment);

    return { isMatch };
    // --- END MOCK IMPLEMENTATION ---
  }
);


// --- Genkit Prompt for AI-driven Liveness Detection ---

const livenessDetectionPrompt = ai.definePrompt({
  name: 'livenessDetectionPrompt',
  input: {
    schema: z.object({
      liveFaceDataUri: z.string().describe("A photo of a user's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'.")
    }),
  },
  output: {
    schema: z.object({
      isLive: z.boolean().describe("True if the captured face appears to be from a live person, false if it appears to be a spoof (e.g., photo of a photo, screen capture)."),
      reason: z.string().describe("Explanation if liveness detection failed."),
    }),
  },
  // We use a multimodal model (Gemini-2.5-Flash configured in genkit.ts) to analyze the image
  prompt: `Analyze the provided image of a user's face. Determine if it appears to be a live person or a spoof attempt (e.g., a photo of a photo, a screen displaying a face, or a printed picture). Look for signs like reflections, flatness, lack of depth, unnatural lighting, or image artifacts that suggest it's not a live capture. If it's a live person, set isLive to true. If it's a spoof, set isLive to false and provide a brief reason.\n\nPhoto: {{media url=liveFaceDataUri}}`,
});

// --- Genkit Flow ---

const biometricVoterAuthenticationFlow = ai.defineFlow(
  {
    name: 'biometricVoterAuthenticationFlow',
    inputSchema: BiometricVoterAuthenticationInputSchema,
    outputSchema: BiometricVoterAuthenticationOutputSchema,
  },
  async (input) => {
    // 1. Perform AI-driven liveness detection
    const livenessResult = await livenessDetectionPrompt({ liveFaceDataUri: input.liveFaceDataUri });

    if (!livenessResult.output?.isLive) {
      return {
        isAuthenticated: false,
        message: livenessResult.output?.reason || "Liveness detection failed. Please ensure you are a live person.",
      };
    }

    // 2. Retrieve registered user data and face encoding using the tool
    const userData = await getRegisteredUserData({ aadhaarNumber: input.aadhaarNumber });

    if (!userData) {
      return {
        isAuthenticated: false,
        message: "User not found with the provided Aadhaar number.",
      };
    }

    if (!userData.isVerified) {
      return {
        isAuthenticated: false,
        message: "Your account is not verified. Please complete verification first.",
      };
    }

    // 3. Compare live face encoding with registered face encoding using the tool
    const faceComparisonResult = await extractAndCompareFaceEncoding({
      liveFaceDataUri: input.liveFaceDataUri,
      registeredFaceEncoding: userData.registeredFaceEncoding,
    });

    if (!faceComparisonResult.isMatch) {
      return {
        isAuthenticated: false,
        message: "Face does not match the registered user for this Aadhaar number.",
      };
    }

    // 4. Authentication successful
    return {
      isAuthenticated: true,
      message: "Biometric authentication successful.",
      userName: userData.userName,
    };
  }
);

/**
 * Performs biometric voter authentication using Aadhaar number and real-time face recognition.
 * Includes AI-driven anti-spoofing and face matching against registered data.
 *
 * @param input - The authentication input containing Aadhaar number and live face data URI.
 * @returns The authentication output indicating success or failure.
 */
export async function biometricVoterAuthentication(
  input: BiometricVoterAuthenticationInput
): Promise<BiometricVoterAuthenticationOutput> {
  return biometricVoterAuthenticationFlow(input);
}
