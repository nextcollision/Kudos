'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { StarRating } from '@/components/star-rating';
import { getPublicVideoUrl } from '@/lib/storage';
import type { Testimonial } from '@/types/database';

interface TestimonialCardProps {
  testimonial: Testimonial;
  onStatusChange: (id: string, status: 'approved' | 'archived') => void;
  onGenerateImage: (testimonial: Testimonial) => void;
}

export function TestimonialCard({
  testimonial,
  onStatusChange,
  onGenerateImage,
}: TestimonialCardProps) {
  const [copied, setCopied] = useState(false);

  const videoUrl = testimonial.video_url
    ? getPublicVideoUrl(testimonial.video_url)
    : null;

  // Derive the download extension from the stored path rather than assuming
  // webm — iOS Safari recordings are stored (and uploaded) as mp4.
  const videoExtension = testimonial.video_url?.split('.').pop() || 'webm';

  const handleCopyLink = async () => {
    if (videoUrl) {
      await navigator.clipboard.writeText(videoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = async () => {
    if (!videoUrl) return;

    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `testimonial-${testimonial.id}.${videoExtension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const statusBadge = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold">{testimonial.author_name}</h3>
            <p className="text-sm text-gray-500">{testimonial.author_email}</p>
          </div>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
              statusBadge[testimonial.status]
            }`}
          >
            {testimonial.status}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <StarRating value={testimonial.rating} onChange={() => {}} disabled />
          <span className="text-sm text-gray-500">
            {formatDate(testimonial.created_at)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        {testimonial.type === 'video' && videoUrl ? (
          <Dialog>
            <DialogTrigger
              render={
                <div className="relative cursor-pointer rounded-lg overflow-hidden bg-gray-900 aspect-video group" />
              }
            >
              <video
                src={videoUrl}
                className="w-full h-full object-cover"
                preload="metadata"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                <div className="h-14 w-14 rounded-full bg-white/90 flex items-center justify-center">
                  <svg
                    className="h-6 w-6 text-gray-900 ml-1"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Video Testimonial</DialogTitle>
                <DialogDescription>
                  From {testimonial.author_name}
                </DialogDescription>
              </DialogHeader>
              <video
                src={videoUrl}
                controls
                autoPlay
                className="w-full rounded-lg"
              />
            </DialogContent>
          </Dialog>
        ) : (
          <p className="text-gray-700 line-clamp-4">{testimonial.content}</p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2 pt-4 border-t">
        {testimonial.status !== 'approved' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onStatusChange(testimonial.id, 'approved')}
          >
            Approve
          </Button>
        )}
        {testimonial.status !== 'archived' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onStatusChange(testimonial.id, 'archived')}
          >
            Archive
          </Button>
        )}

        {testimonial.type === 'video' && videoUrl && (
          <>
            <Button size="sm" variant="outline" onClick={handleDownload}>
              Download
            </Button>
            <Button size="sm" variant="outline" onClick={handleCopyLink}>
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
          </>
        )}

        {testimonial.type === 'text' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onGenerateImage(testimonial)}
          >
            Generate Image
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
