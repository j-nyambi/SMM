/**
 * @fileOverview AI flow for generating social media captions
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateCaptionInputSchema = z.object({
  topic: z.string().describe('The topic or theme for the caption'),
  platform: z.string().describe('The social media platform (instagram, facebook, twitter, linkedin)'),
  tone: z.string().describe('The tone of the caption (professional, casual, friendly, humorous, inspirational)'),
  keywords: z.array(z.string()).optional().describe('Optional keywords to include'),
  targetAudience: z.string().optional().describe('Target audience description'),
});

export type GenerateCaptionInput = z.infer<typeof GenerateCaptionInputSchema>;

export const GenerateCaptionOutputSchema = z.object({
  captions: z.array(z.object({
    text: z.string().describe('The caption text'),
    hashtags: z.array(z.string()).describe('Suggested hashtags'),
    callToAction: z.string().optional().describe('Optional call-to-action'),
  })).describe('Array of 3-5 caption variations'),
});

export type GenerateCaptionOutput = z.infer<typeof GenerateCaptionOutputSchema>;

const generateCaptionPrompt = ai.definePrompt({
  name: 'generateCaptionPrompt',
  input: { schema: GenerateCaptionInputSchema },
  output: { schema: GenerateCaptionOutputSchema },
  prompt: `You are an expert social media content creator specializing in engaging captions.

    Generate 3-5 creative and engaging caption variations for {{platform}} based on the following:

    Topic: {{topic}}
    Tone: {{tone}}
    {{#if keywords}}Keywords to include: {{keywords}}{{/if}}
    {{#if targetAudience}}Target Audience: {{targetAudience}}{{/if}}

    For each caption:
    1. Write compelling, platform-appropriate text (consider character limits for Twitter)
    2. Include relevant hashtags (3-10 hashtags for Instagram/Facebook, 2-5 for Twitter/LinkedIn)
    3. Add an optional call-to-action where appropriate

    Make captions engaging, authentic, and optimized for the platform.
    Vary the style and approach across the different caption options.
    `,
});

export const generateCaptionFlow = ai.defineFlow(
  {
    name: 'generateCaptionFlow',
    inputSchema: GenerateCaptionInputSchema,
    outputSchema: GenerateCaptionOutputSchema,
  },
  async (input) => {
    const llmResponse = await generateCaptionPrompt(input);
    return llmResponse.output!;
  }
);

export async function generateCaption(input: GenerateCaptionInput): Promise<GenerateCaptionOutput> {
  return generateCaptionFlow(input);
}
