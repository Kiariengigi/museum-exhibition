// api/upload.js
import { handleUpload } from '@vercel/blob/client';

export default async function handler(request, response) {
  const body = await request.json();

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => ({
        allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp'],
        maximumSizeInBytes: 50 * 1024 * 1024, // 50 MB limit
        addRandomSuffix: true,
      }),
      onUploadCompleted: async ({ blob }) => {
        // Optional: If you later add a database, you can save blob.url here.
        // The client already receives blob.url, so this is optional.
      },
    });
    return response.status(200).json(jsonResponse);
  } catch (error) {
    return response.status(400).json({ error: error.message });
  }
}