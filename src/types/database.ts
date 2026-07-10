export type TestimonialType = 'text' | 'video';
export type TestimonialStatus = 'pending' | 'approved' | 'archived';

export interface Space {
  id: string;
  created_at: string;
  name: string;
  public_slug: string;
  prompt_text: string;
}

export interface Testimonial {
  id: string;
  created_at: string;
  space_id: string;
  type: TestimonialType;
  author_name: string;
  author_email: string;
  rating: number;
  content: string | null;
  video_url: string | null;
  status: TestimonialStatus;
}

export interface TestimonialWithSpace extends Testimonial {
  space: Space;
}

export interface CreateTestimonialInput {
  space_id: string;
  type: TestimonialType;
  author_name: string;
  author_email: string;
  rating: number;
  content?: string;
  video_url?: string;
}
