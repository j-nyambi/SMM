/**
 * @fileOverview AI flow for generating content ideas and concepts
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateContentIdeasInputSchema = z.object({
  industry: z.string().describe('The industry or niche'),
  goals: z.string().describe('Marketing goals or objectives'),
  platforms: z.array(z.string()).describe('Target platforms'),
  trend: z.string().optional().describe('Optional current trend or event to leverage'),
});

export type GenerateContentIdeasInput = z.infer<typeof GenerateContentIdeasInputSchema>;

export const ContentIdeaSchema = z.object({
  title: z.string().describe('Content idea title'),
  description: z.string().describe('Brief description of the concept'),
  contentType: z.string().describe('Type of content (image post, video, carousel, story, reel, etc.)'),
  platforms: z.array(z.string()).describe('Recommended platforms for this idea'),
  conceptDetails: z.string().describe('Detailed execution concept'),
  visualSuggestions: z.string().describe('Visual content suggestions'),
  engagementTips: z.string().describe('Tips to maximize engagement'),
});

export const GenerateContentIdeasOutputSchema = z.object({
  ideas: z.array(ContentIdeaSchema).describe('Array of 5-8 content ideas'),
});

export type GenerateContentIdeasOutput = z.infer<typeof GenerateContentIdeasOutputSchema>;

const generateContentIdeasPrompt = ai.definePrompt({
  name: 'generateContentIdeasPrompt',
  input: { schema: GenerateContentIdeasInputSchema },
  output: { schema: GenerateContentIdeasOutputSchema },
  prompt: `You are a creative social media strategist with expertise in content planning.

    Generate 5-8 diverse and actionable content ideas for the following:

    Industry/Niche: {{industry}}
    Marketing Goals: {{goals}}
    Target Platforms: {{platforms}}
    {{#if trend}}Current Trend/Event: {{trend}}{{/if}}

    For each content idea, provide:
    1. A catchy, descriptive title
    2. A brief overview of the concept
    3. The content type (e.g., static image, video, carousel, story, reel, infographic)
    4. Which platforms it's best suited for
    5. Detailed execution concept (what to show, how to present it)
    6. Visual content suggestions (imagery, colors, style)
    7. Engagement tips (how to encourage interaction)

    Make ideas:
    - Diverse in content type and approach
    - Practical and executable
    - Aligned with the goals and industry
    - Optimized for the target platforms
    - Creative and attention-grabbing
    `,
});

export const generateContentIdeasFlow = ai.defineFlow(
  {
    name: 'generateContentIdeasFlow',
    inputSchema: GenerateContentIdeasInputSchema,
    outputSchema: GenerateContentIdeasOutputSchema,
  },
  async (input) => {
    const llmResponse = await generateContentIdeasPrompt(input);
    return llmResponse.output!;
  }
);

export async function generateContentIdeas(input: GenerateContentIdeasInput): Promise<GenerateContentIdeasOutput> {
  return generateContentIdeasFlow(input);
}
