'use server';
/**
 * @fileOverview An AI agent that retrieves and formats material allocation information for a given task and worker.
 *
 * - queryMaterials - A function that handles the material query process.
 * - QueryMaterialsInput - The input type for the queryMaterials function.
 * - QueryMaterialsOutput - The return type for the queryMaterials function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QueryMaterialsInputSchema = z.object({
  taskId: z.string().describe('The ID of the task to query materials for.'),
  workerId: z.string().describe('The ID of the worker requesting the information.'),
  taskData: z.string().describe('JSON string containing the task details including materials.'),
});
export type QueryMaterialsInput = z.infer<typeof QueryMaterialsInputSchema>;

const QueryMaterialsOutputSchema = z.object({
  summary: z.string().describe('A human-readable summary of the material allocations.'),
  materials: z.array(z.object({
    name: z.string(),
    needed: z.number(),
    allocated: z.number(),
    remaining: z.number(),
    unit: z.string(),
    status: z.enum(['complete', 'partial', 'none']),
  })).describe('Structured list of materials with their allocation status.'),
  recommendations: z.string().optional().describe('AI recommendations based on material status.'),
});
export type QueryMaterialsOutput = z.infer<typeof QueryMaterialsOutputSchema>;

export async function queryMaterials(input: QueryMaterialsInput): Promise<QueryMaterialsOutput> {
  return queryMaterialsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'queryMaterialsPrompt',
  input: {schema: QueryMaterialsInputSchema},
  output: {schema: QueryMaterialsOutputSchema},
  prompt: `You are an AI assistant helping construction workers understand their material allocations.

  Given a task ID, worker ID, and task data, analyze the material allocations and provide:
  1. A clear, human-readable summary of all materials allocated to this task
  2. A structured breakdown of each material showing what's needed, allocated, and remaining
  3. Recommendations if materials are running low or if there are issues

  Task ID: {{taskId}}
  Worker ID: {{workerId}}
  Task Data: {{taskData}}

  Analyze the materials and provide:
  - A friendly summary explaining the material situation
  - Detailed breakdown of each material with status (complete/partial/none)
  - Calculate remaining = needed - allocated
  - Status should be:
    * "complete" if allocated >= needed
    * "partial" if allocated > 0 but < needed
    * "none" if allocated = 0
  - Helpful recommendations if any materials are insufficient

  Be conversational and helpful in your summary.
  `,
});

const queryMaterialsFlow = ai.defineFlow(
  {
    name: 'queryMaterialsFlow',
    inputSchema: QueryMaterialsInputSchema,
    outputSchema: QueryMaterialsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
