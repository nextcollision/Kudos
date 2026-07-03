'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TextTestimonialForm } from '@/components/text-testimonial-form';
import { VideoTestimonialForm } from '@/components/video-testimonial-form';
import { getSpaceBySlug, createTestimonial } from '@/lib/api';
import { uploadVideo } from '@/lib/storage';
import type { Space } from '@/types/database';

export default function TestimonialPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [space, setSpace] = useState<Space | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function loadSpace() {
      try {
        const spaceData = await getSpaceBySlug(slug);
        if (!spaceData) {
          setError('Space not found');
        } else {
          setSpace(spaceData);
        }
      } catch (err) {
        console.error('Error loading space:', err);
        setError('Failed to load space');
      } finally {
        setLoading(false);
      }
    }

    loadSpace();
  }, [slug]);

  const handleTextSubmit = async (data: {
    authorName: string;
    authorEmail: string;
    rating: number;
    content: string;
  }) => {
    if (!space) return;

    setIsSubmitting(true);
    try {
      await createTestimonial({
        space_id: space.id,
        type: 'text',
        author_name: data.authorName,
        author_email: data.authorEmail,
        rating: data.rating,
        content: data.content,
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting testimonial:', err);
      setError('Failed to submit testimonial. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVideoSubmit = async (data: {
    authorName: string;
    authorEmail: string;
    rating: number;
    videoBlob: Blob;
  }) => {
    if (!space) return;

    setIsSubmitting(true);
    try {
      const videoPath = await uploadVideo(data.videoBlob, space.id);

      await createTestimonial({
        space_id: space.id,
        type: 'video',
        author_name: data.authorName,
        author_email: data.authorEmail,
        rating: data.rating,
        video_url: videoPath,
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting video testimonial:', err);
      setError('Failed to upload video. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-900 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error && !space) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-red-500">Oops!</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <svg
                className="h-8 w-8 text-green-500"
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
            </div>
            <CardTitle>Thank You!</CardTitle>
            <CardDescription>
              Your testimonial has been submitted successfully. We appreciate your feedback!
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-lg mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{space?.name}</CardTitle>
            <CardDescription className="text-base mt-2">
              {space?.prompt_text}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <Tabs defaultValue="text" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="text">Write Text</TabsTrigger>
                <TabsTrigger value="video">Record Video</TabsTrigger>
              </TabsList>

              <TabsContent value="text">
                <TextTestimonialForm
                  onSubmit={handleTextSubmit}
                  isSubmitting={isSubmitting}
                />
              </TabsContent>

              <TabsContent value="video">
                <VideoTestimonialForm
                  onSubmit={handleVideoSubmit}
                  isSubmitting={isSubmitting}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          Powered by Kudos
        </p>
      </div>
    </div>
  );
}
