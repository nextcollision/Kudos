import { supabase } from './supabase';
import { v4 as uuidv4 } from 'uuid';

const BUCKET_NAME = 'testimonials';

function extensionForMimeType(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('webm')) return 'webm';
  return 'webm';
}

export async function uploadVideo(file: Blob, spaceId: string): Promise<string> {
  // iOS Safari records video/mp4; other browsers record video/webm.
  // Derive both the content type and file extension from the actual
  // recorded blob so playback/downloads work correctly on every platform.
  const contentType = file.type || 'video/webm';
  const fileExtension = extensionForMimeType(contentType);
  const fileName = `${spaceId}/${uuidv4()}.${fileExtension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType,
    });

  if (error) {
    console.error('Upload error:', error);
    throw new Error(`Failed to upload video: ${error.message}`);
  }

  return data.path;
}

export function getPublicVideoUrl(path: string): string {
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(path);

  return data.publicUrl;
}

export async function downloadVideo(path: string): Promise<Blob> {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .download(path);

  if (error) {
    console.error('Download error:', error);
    throw new Error(`Failed to download video: ${error.message}`);
  }

  return data;
}
