import { handleUpload } from '@vercel/blob/client';

export default async function handler(request) {
  // Now `request` is a Web Request — has .json(), .headers, .method, .url
  try {
    const body = await request.json();

    const jsonResponse = await handleUpload({
      body,
      request, // handleUpload validates the signature using the Web Request headers
      onBeforeGenerateToken: async (pathname) => ({
        allowedContentTypes: [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/heic',
          'image/heif',
        ],
        maximumSizeInBytes: 50 * 1024 * 1024, // 50 MB — bypasses the 4.5 MB function limit
        addRandomSuffix: true,
      }),
      onUploadCompleted: async ({ blob }) => {
        // Optional: persist blob.url to a database here later.
      },
    });

    return Response.json(jsonResponse);
  } catch (error) {
    console.error('[Blob upload error]', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
