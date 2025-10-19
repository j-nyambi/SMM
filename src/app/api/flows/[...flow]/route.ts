import { streamFlow } from '@genkit-ai/next';
import { autoTagContentFlow } from '@/ai/flows/auto-tag-content';
import { getPublicHolidaysFlow } from '@/ai/flows/get-public-holidays';
import { generateCaptionFlow } from '@/ai/flows/generate-caption';
import { generateContentIdeasFlow } from '@/ai/flows/generate-content-ideas';

const flows = {
  autoTagContentFlow,
  getPublicHolidaysFlow,
  generateCaptionFlow,
  generateContentIdeasFlow,
};

export async function POST(request: Request, { params }: { params: Promise<{ flow: string[] }> }) {
  const resolvedParams = await params;
  const flowName = resolvedParams.flow.join('/');

  const flow = flows[flowName as keyof typeof flows];

  if (!flow) {
    return new Response(JSON.stringify({ error: 'Flow not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const body = await request.json();

  try {
    const result = await flow(body.input);
    return new Response(JSON.stringify({ output: result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    console.error('Flow error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
