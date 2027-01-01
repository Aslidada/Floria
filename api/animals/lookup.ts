import { lookupWildAnimal, sanitizeAnimalQuery } from '../../src/utils/wildAnimalLookup';

interface ServerlessRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status(code: number): ServerlessResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ status: 'error', query: '', message: 'Method not allowed.' });
  }

  const rawQ = Array.isArray(req.query?.q) ? req.query?.q[0] : req.query?.q;
  const cleaned = sanitizeAnimalQuery(rawQ);
  if (!cleaned) {
    return res.status(400).json({
      status: 'error',
      query: rawQ ?? '',
      message: 'Please provide at least 2 letters of an animal name.',
    });
  }

  const result = await lookupWildAnimal(cleaned);

  // Cache only lightweight normalized metadata on the edge (never self-host third-party images)
  if (result.status === 'found') {
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  } else {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');

  return res.status(200).json(result);
}
