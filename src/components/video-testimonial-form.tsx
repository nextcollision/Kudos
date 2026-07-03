'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StarRating } from '@/components/star-rating';
import { VideoRecorder } from '@/components/video-recorder';

interface VideoTestimonialFormProps {
  onSubmit: (data: {
    authorName: string;
    authorEmail: string;
    rating: number;
    videoBlob: Blob;
  }) => void;
  isSubmitting?: boolean;
}

export function VideoTestimonialForm({
  onSubmit,
  isSubmitting = false,
}: VideoTestimonialFormProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showRecorder, setShowRecorder] = useState(true);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!authorName.trim()) {
      newErrors.authorName = 'Name is required';
    }

    if (!authorEmail.trim()) {
      newErrors.authorEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
      newErrors.authorEmail = 'Please enter a valid email';
    }

    if (!videoBlob) {
      newErrors.video = 'Please record a video';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRecordingComplete = (blob: Blob) => {
    setVideoBlob(blob);
    setShowRecorder(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate() || !videoBlob) return;

    onSubmit({
      authorName: authorName.trim(),
      authorEmail: authorEmail.trim(),
      rating,
      videoBlob,
    });
  };

  const handleRetake = () => {
    setVideoBlob(null);
    setShowRecorder(true);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {showRecorder ? (
        <VideoRecorder
          onRecordingComplete={handleRecordingComplete}
          maxDurationSeconds={120}
        />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="w-full max-w-md rounded-2xl bg-green-50 border border-green-200 p-4 text-center">
            <svg
              className="mx-auto h-12 w-12 text-green-500 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <p className="font-medium text-green-700">Video recorded successfully!</p>
            <p className="text-sm text-green-600 mt-1">
              Size: {(videoBlob!.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <Button type="button" variant="outline" onClick={handleRetake}>
            Record Again
          </Button>
        </div>
      )}
      {errors.video && (
        <p className="text-sm text-red-500 text-center">{errors.video}</p>
      )}

      <div className="space-y-2">
        <Label htmlFor="video-name">Your Name</Label>
        <Input
          id="video-name"
          placeholder="John Doe"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.authorName && (
          <p className="text-sm text-red-500">{errors.authorName}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="video-email">Your Email</Label>
        <Input
          id="video-email"
          type="email"
          placeholder="john@example.com"
          value={authorEmail}
          onChange={(e) => setAuthorEmail(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.authorEmail && (
          <p className="text-sm text-red-500">{errors.authorEmail}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Rating</Label>
        <StarRating value={rating} onChange={setRating} disabled={isSubmitting} />
      </div>

      <Button
        type="submit"
        className="w-full"
        size="lg"
        disabled={isSubmitting || !videoBlob}
      >
        {isSubmitting ? 'Uploading...' : 'Submit Video Testimonial'}
      </Button>
    </form>
  );
}
