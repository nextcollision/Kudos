import { supabase } from './supabase';
import type { Space, Testimonial, CreateTestimonialInput, TestimonialStatus } from '@/types/database';

export async function getSpaceBySlug(slug: string): Promise<Space | null> {
  const { data, error } = await supabase
    .from('spaces')
    .select('*')
    .eq('public_slug', slug)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching space:', error);
    throw error;
  }

  return data;
}

export async function getAllSpaces(): Promise<Space[]> {
  const { data, error } = await supabase
    .from('spaces')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching spaces:', error);
    throw error;
  }

  return data || [];
}

export async function createSpace(name: string, slug: string, promptText: string): Promise<Space> {
  const { data, error } = await supabase
    .from('spaces')
    .insert({
      name,
      public_slug: slug,
      prompt_text: promptText,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating space:', error);
    throw error;
  }

  return data;
}

export async function createTestimonial(input: CreateTestimonialInput): Promise<Testimonial> {
  const { data, error } = await supabase
    .from('testimonials')
    .insert({
      space_id: input.space_id,
      type: input.type,
      author_name: input.author_name,
      author_email: input.author_email,
      rating: input.rating,
      content: input.content || null,
      video_url: input.video_url || null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating testimonial:', error);
    throw error;
  }

  return data;
}

export async function getTestimonialsBySpace(spaceId: string): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('space_id', spaceId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching testimonials:', error);
    throw error;
  }

  return data || [];
}

export async function getAllTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching testimonials:', error);
    throw error;
  }

  return data || [];
}

export async function updateTestimonialStatus(
  id: string,
  status: TestimonialStatus
): Promise<Testimonial> {
  const { data, error } = await supabase
    .from('testimonials')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating testimonial status:', error);
    throw error;
  }

  return data;
}

export async function deleteTestimonial(id: string): Promise<void> {
  const { error } = await supabase
    .from('testimonials')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting testimonial:', error);
    throw error;
  }
}
