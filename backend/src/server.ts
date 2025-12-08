import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import OpenAI from 'openai';

import { DemoStop, StopPriority } from './types/demoTypes';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const priorityRank: Record<StopPriority, number> = {
  Critical: 0,
  High: 1,
  Normal: 2,
};

const sortStops = (stops: DemoStop[]): DemoStop[] => {
  return [...stops].sort((a, b) => {
    const priorityComparison = priorityRank[a.priority] - priorityRank[b.priority];
    if (priorityComparison !== 0) {
      return priorityComparison;
    }
    return a.tankLevelPercent - b.tankLevelPercent;
  });
};

const isDemoStop = (value: unknown): value is DemoStop => {
  if (typeof value !== 'object' || value === null) return false;
  const stop = value as DemoStop;
  const hasPriority =
    stop.priority === 'Critical' || stop.priority === 'High' || stop.priority === 'Normal';
  return (
    typeof stop.id === 'number' &&
    typeof stop.customerName === 'string' &&
    typeof stop.addressLine === 'string' &&
    typeof stop.city === 'string' &&
    typeof stop.state === 'string' &&
    typeof stop.tankLevelPercent === 'number' &&
    hasPriority
  );
};

app.post('/optimize-route', (req: Request, res: Response) => {
  const { stops } = req.body || {};

  if (!Array.isArray(stops) || !stops.every(isDemoStop)) {
    return res.status(400).json({ error: 'Invalid stops payload' });
  }

  const getFallbackResult = () => ({
    stops: sortStops(stops),
    explanation: 'Fallback optimization: critical and low-tank stops moved earlier in the route.',
  });

  const run = async () => {
    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are an assistant that reorders propane delivery stops. You MUST respond with JSON only.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              instructions: [
                'Prioritize Critical first, then High, then Normal.',
                'Within the same priority, lower tankLevelPercent comes first.',
                'Return JSON with shape { "stops": [...], "explanation": "short text" }',
              ],
              stops,
            }),
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty completion content');
      }

      const parsed = JSON.parse(content) as { stops?: DemoStop[]; explanation?: string };
      if (!parsed.stops || !Array.isArray(parsed.stops) || !parsed.stops.every(isDemoStop)) {
        throw new Error('Malformed stops in completion');
      }

      return {
        stops: parsed.stops,
        explanation:
          parsed.explanation ??
          'AI optimization: critical and low-tank stops moved earlier in the route.',
      };
    } catch (error) {
      console.warn('OpenAI optimize-route failed, using fallback', error);
      return getFallbackResult();
    }
  };

  run()
    .then((result) => res.json(result))
    .catch((error) => {
      console.warn('Optimize route unexpected error', error);
      res.json(getFallbackResult());
    });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`Propane backend listening on port ${port}`);
});
