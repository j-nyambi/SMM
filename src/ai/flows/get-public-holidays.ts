/**
 * @fileOverview This file defines a Genkit flow for fetching public holidays and fun facts.
 *
 * - getPublicHolidays - A function that triggers the holiday fetching process.
 * - GetPublicHolidaysInput - The input type for the getPublicHolidays function.
 * - GetPublicHolidaysOutput - The return type for the getPublicHolidays function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GetPublicHolidaysInputSchema = z.object({
  year: z.number().describe('The year to fetch holidays for.'),
  country: z
    .string()
    .describe('The country to fetch holidays for (e.g., "US").'),
});
export type GetPublicHolidaysInput = z.infer<
  typeof GetPublicHolidaysInputSchema
>;

export const HolidaySchema = z.object({
  date: z.string().describe('The date of the holiday in YYYY-MM-DD format.'),
  name: z.string().describe('The name of the holiday.'),
  funFact: z.string().describe('A fun fact about the holiday.'),
});

export const GetPublicHolidaysOutputSchema = z.object({
  holidays: z.array(HolidaySchema),
});
export type GetPublicHolidaysOutput = z.infer<
  typeof GetPublicHolidaysOutputSchema
>;

export async function getPublicHolidays(
  input: GetPublicHolidaysInput
): Promise<GetPublicHolidaysOutput> {
  return getPublicHolidaysFlow(input);
}

const getPublicHolidaysPrompt = ai.definePrompt({
  name: 'getPublicHolidaysPrompt',
  input: { schema: GetPublicHolidaysInputSchema },
  output: { schema: GetPublicHolidaysOutputSchema },
  prompt: `You are a helpful assistant that provides information about holidays and observances.

    Please provide a comprehensive list for the country {{country}} for the year {{year}}, including:
    1. National public holidays (official government holidays)
    2. International observance days (UN-recognized days, awareness days)
    3. Cultural and religious observances relevant to the country

    For South Africa specifically, include:
    - Official public holidays (New Year's Day, Human Rights Day, Freedom Day, Workers' Day, Youth Day, National Women's Day, Heritage Day, Day of Reconciliation, Christmas, etc.)
    - International days (International Women's Day, World AIDS Day, World Environment Day, etc.)
    - Cultural observances (Mandela Day, etc.)

    For each entry, provide:
    - date: in YYYY-MM-DD format
    - name: the official name of the holiday/observance
    - funFact: a short, interesting fact about its significance or history

    Return the response as a JSON object with a "holidays" array containing objects with "date", "name", and "funFact" fields.
    `,
});

export const getPublicHolidaysFlow = ai.defineFlow(
  {
    name: 'getPublicHolidaysFlow',
    inputSchema: GetPublicHolidaysInputSchema,
    outputSchema: GetPublicHolidaysOutputSchema,
  },
  async (input) => {
    const llmResponse = await getPublicHolidaysPrompt(input);
    return llmResponse.output!;
  }
);
