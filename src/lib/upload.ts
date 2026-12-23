/** Uploads a public file from the admin and returns its address. Throws a message to show. */
export async function uploadPublicFile(file: File): Promise<string> {
  const body = new FormData();
  body.set('file', file);
  body.set('bucket', 'public-assets');
  const failed = 'Upload failed. Please try again.';
  const res = await fetch('/api/admin/media-upload', { method: 'POST', body }).catch(() => {
    throw new Error(failed);
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok || !result.url) throw new Error(result.error || failed);
  return result.url;
}
