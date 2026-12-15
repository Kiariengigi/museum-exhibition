import { handleUpload } from '@vercel/blob/client';

// Vercel's Node runtime pre-parses application/json into req.body.
// Fall back to reading the raw stream if for any reason it didn't.
async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch { return null; }
    }
    if (Buffer.isBuffer(req.body)) {
      try { return JSON.parse(req.body.toString('utf8')); } catch { return null; }
    }
    return req.body; // already a parsed object
  }

  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    if (!chunks.length) return null;
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

export default async function handler(request, response) {
  try {
    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object' || !body.type) {
      return response.status(400).json({ error: 'Expected JSON body with a "type" field' });
    }

    // handleUpload works with a Node IncomingMessage (what we have here)
    // or a Web Request. It only reads request.headers, so pass `request` as-is.
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => ({
        allowedContentTypes: [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/heic',
          'image/heif',
        ],
        maximumSizeInBytes: 50 * 1024 * 1024,
        addRandomSuffix: true,
      }),
      onUploadCompleted: async ({ blob }) => {
        console.log('[blob] upload completed:', blob.url);
      },
    });

    return response.status(200).json(jsonResponse);
  } catch (error) {
    console.error('[Blob upload error]', error);
    return response.status(500).json({ error: error?.message || String(error) });
  }
}
