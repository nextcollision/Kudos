'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { StarRating } from '@/components/star-rating';

interface TextTestimonialFormProps {
  onSubmit: (data: {
    authorName: string;
    authorEmail: string;
    rating: number;
    content: string;
  }) => void;
  isSubmitting?: boolean;
}

export function TextTestimonialForm({
  onSubmit,
  isSubmitting = false,
}: TextTestimonialFormProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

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

    if (!content.trim()) {
      newErrors.content = 'Please write your testimonial';
    } else if (content.trim().length < 10) {
      newErrors.content = 'Testimonial should be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    onSubmit({
      authorName: authorName.trim(),
      authorEmail: authorEmail.trim(),
      rating,
      content: content.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Your Name</Label>
        <Input
          id="name"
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
        <Label htmlFor="email">Your Email</Label>
        <Input
          id="email"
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

      <div className="space-y-2">
        <Label htmlFor="content">Your Testimonial</Label>
        <Textarea
          id="content"
          placeholder="Share your experience..."
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.content && (
          <p className="text-sm text-red-500">{errors.content}</p>
        )}
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit Testimonial'}
      </Button>
    </form>
  );
}
