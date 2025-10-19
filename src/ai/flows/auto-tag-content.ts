/**
 * @fileOverview This file defines a Genkit flow for automatically generating tags and descriptions for uploaded content (music, videos, images).
 *
 * - autoTagContent - A function that triggers the content tagging process.
 * - AutoTagContentInput - The input type for the autoTagContent function.
 * - AutoTagContentOutput - The return type for the autoTagContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoTagContentInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "The file data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  fileType: z.enum(['music', 'video', 'image']).describe('The type of the uploaded file.'),
});
export type AutoTagContentInput = z.infer<typeof AutoTagContentInputSchema>;

const AutoTagContentOutputSchema = z.object({
  tags: z.array(z.string()).describe('An array of relevant tags for the content.'),
  description: z.string().describe('A concise description of the content.'),
});
export type AutoTagContentOutput = z.infer<typeof AutoTagContentOutputSchema>;

export async function autoTagContent(input: AutoTagContentInput): Promise<AutoTagContentOutput> {
  return autoTagContentFlow(input);
}

const autoTagContentPrompt = ai.definePrompt({
  name: 'autoTagContentPrompt',
  input: {schema: AutoTagContentInputSchema},
  output: {schema: AutoTagContentOutputSchema},
  prompt: `You are an expert in content tagging and description generation. Based on the provided image and its content type, generate 5-7 relevant tags and a concise, engaging description suitable for a social media post.

Content Type: {{{fileType}}}
{{#if fileDataUri}}Content: {{media url=fileDataUri}}{{/if}}
`,
});

export const autoTagContentFlow = ai.defineFlow(
  {
    name: 'autoTagContentFlow',
    inputSchema: AutoTagContentInputSchema,
    outputSchema: AutoTagContentOutputSchema,
  },
  async input => {
    const response = await autoTagContentPrompt(input);
    return response.output!;
  }
);
