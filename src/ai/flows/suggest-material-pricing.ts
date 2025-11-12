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
    .describe('Una lista de materiales separados por comas para los que se sugerirá un precio.'),
});
export type SuggestMaterialPricingInput = z.infer<typeof SuggestMaterialPricingInputSchema>;

const SuggestMaterialPricingOutputSchema = z.object({
  suggestedPricing: z
    .string()
    .describe('Precio sugerido para la lista de materiales, incluyendo unidades.'),
});
export type SuggestMaterialPricingOutput = z.infer<typeof SuggestMaterialPricingOutputSchema>;

export async function suggestMaterialPricing(input: SuggestMaterialPricingInput): Promise<SuggestMaterialPricingOutput> {
  return suggestMaterialPricingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMaterialPricingPrompt',
  input: {schema: SuggestMaterialPricingInputSchema},
  output: {schema: SuggestMaterialPricingOutputSchema},
  prompt: `Eres un asistente experto en precios para IN_VENTO, una empresa especializada en servicios de impresión 3D y corte láser.

  Basado en la lista de materiales proporcionada, sugiere un precio completo, incluyendo costos de material, mano de obra y uso de máquina, en dólares estadounidenses.

  Lista de Materiales: {{{materialList}}}`,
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
