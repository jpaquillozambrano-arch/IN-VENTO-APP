'use server';

/**
 * @fileOverview A flow to suggest pricing for a list of materials for shop users.
 *
 * - suggestMaterialPricing - A function that handles the material pricing suggestion process.
 * - SuggestMaterialPricingInput - The input type for the suggestMaterialPricing function.
 * - SuggestMaterialPricingOutput - The return type for the suggestMaterialPricing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMaterialPricingInputSchema = z.object({
  materialList: z
    .string()
    .describe('A comma separated list of materials for which to suggest pricing.'),
});
export type SuggestMaterialPricingInput = z.infer<typeof SuggestMaterialPricingInputSchema>;

const SuggestMaterialPricingOutputSchema = z.object({
  suggestedPricing: z
    .string()
    .describe('Suggested pricing for the list of materials, including units.'),
});
export type SuggestMaterialPricingOutput = z.infer<typeof SuggestMaterialPricingOutputSchema>;

export async function suggestMaterialPricing(input: SuggestMaterialPricingInput): Promise<SuggestMaterialPricingOutput> {
  return suggestMaterialPricingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMaterialPricingPrompt',
  input: {schema: SuggestMaterialPricingInputSchema},
  output: {schema: SuggestMaterialPricingOutputSchema},
  prompt: `You are an expert pricing assistant for IN_VENTO, a company specializing in 3D printing and laser cutting services.

  Based on the list of materials provided, suggest a comprehensive price, including material costs, labor, and machine usage, in US dollars.

  Material List: {{{materialList}}}`,
});

const suggestMaterialPricingFlow = ai.defineFlow(
  {
    name: 'suggestMaterialPricingFlow',
    inputSchema: SuggestMaterialPricingInputSchema,
    outputSchema: SuggestMaterialPricingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
