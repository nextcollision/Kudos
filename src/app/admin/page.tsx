'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TestimonialCard } from '@/components/testimonial-card';
import { getAllTestimonials, updateTestimonialStatus, getAllSpaces, createSpace } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Testimonial, TestimonialStatus, Space } from '@/types/database';

export default function AdminDashboard() {
  const router = useRouter();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | TestimonialStatus>('all');
  const [generatingImage, setGeneratingImage] = useState<Testimonial | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  const [spaceDialogOpen, setSpaceDialogOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceSlug, setNewSpaceSlug] = useState('');
  const [newSpacePrompt, setNewSpacePrompt] = useState('');
  const [creatingSpace, setCreatingSpace] = useState(false);
  const [spaceError, setSpaceError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [testimonialsData, spacesData] = await Promise.all([
          getAllTestimonials(),
          getAllSpaces(),
        ]);
        if (!ignore) {
          setTestimonials(testimonialsData);
          setSpaces(spacesData);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  const handleStatusChange = async (id: string, status: TestimonialStatus) => {
    try {
      await updateTestimonialStatus(id, status);
      setTestimonials((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleGenerateImage = async (testimonial: Testimonial) => {
    setGeneratingImage(testimonial);
    setGeneratedImageUrl(null);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: testimonial.author_name,
          content: testimonial.content,
          rating: testimonial.rating,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate image');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setGeneratedImageUrl(url);
    } catch (error) {
      console.error('Error generating image:', error);
    }
  };

  const handleDownloadImage = () => {
    if (!generatedImageUrl || !generatingImage) return;

    const a = document.createElement('a');
    a.href = generatedImageUrl;
    a.download = `testimonial-${generatingImage.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCreateSpace = async () => {
    if (!newSpaceName || !newSpaceSlug) return;

    setCreatingSpace(true);
    setSpaceError(null);
    try {
      const space = await createSpace(
        newSpaceName,
        newSpaceSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        newSpacePrompt || 'How has our product helped you?'
      );
      setSpaces((prev) => [space, ...prev]);
      setNewSpaceName('');
      setNewSpaceSlug('');
      setNewSpacePrompt('');
      setSpaceDialogOpen(false);
    } catch (error) {
      console.error('Error creating space:', error);
      setSpaceError(
        error instanceof Error ? error.message : 'Failed to create space'
      );
    } finally {
      setCreatingSpace(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin-logout', { method: 'POST' });
    router.refresh();
  };

  const filteredTestimonials =
    filter === 'all'
      ? testimonials
      : testimonials.filter((t) => t.status === filter);

  const stats = {
    total: testimonials.length,
    pending: testimonials.filter((t) => t.status === 'pending').length,
    approved: testimonials.filter((t) => t.status === 'approved').length,
    video: testimonials.filter((t) => t.type === 'video').length,
    text: testimonials.filter((t) => t.type === 'text').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-900 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Kudos Dashboard</h1>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            Log Out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Approved</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.approved}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Videos</CardDescription>
              <CardTitle className="text-3xl">{stats.video}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Text</CardDescription>
              <CardTitle className="text-3xl">{stats.text}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="testimonials" className="space-y-6">
          <TabsList>
            <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
            <TabsTrigger value="spaces">Spaces</TabsTrigger>
          </TabsList>

          <TabsContent value="testimonials">
            <div className="flex flex-wrap gap-2 mb-6">
              {(['all', 'pending', 'approved', 'archived'] as const).map((status) => (
                <Button
                  key={status}
                  variant={filter === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(status)}
                  className="capitalize"
                >
                  {status}
                </Button>
              ))}
            </div>

            {filteredTestimonials.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  No testimonials found
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredTestimonials.map((testimonial) => (
                  <TestimonialCard
                    key={testimonial.id}
                    testimonial={testimonial}
                    onStatusChange={handleStatusChange}
                    onGenerateImage={handleGenerateImage}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="spaces">
            <div className="mb-6">
              <Dialog
                open={spaceDialogOpen}
                onOpenChange={(open) => {
                  setSpaceDialogOpen(open);
                  if (!open) setSpaceError(null);
                }}
              >
                <DialogTrigger render={<Button />}>
                  Create New Space
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Space</DialogTitle>
                    <DialogDescription>
                      Create a new testimonial collection space
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="space-name">Space Name</Label>
                      <Input
                        id="space-name"
                        placeholder="My Product"
                        value={newSpaceName}
                        onChange={(e) => setNewSpaceName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="space-slug">URL Slug</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">/s/</span>
                        <Input
                          id="space-slug"
                          placeholder="my-product"
                          value={newSpaceSlug}
                          onChange={(e) => setNewSpaceSlug(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="space-prompt">Prompt Text</Label>
                      <Textarea
                        id="space-prompt"
                        placeholder="How has our product helped you?"
                        value={newSpacePrompt}
                        onChange={(e) => setNewSpacePrompt(e.target.value)}
                      />
                    </div>
                    {spaceError && (
                      <p className="text-sm text-red-500">{spaceError}</p>
                    )}
                  </div>
                  <DialogFooter>
                    <DialogClose
                      render={<Button variant="outline" disabled={creatingSpace} />}
                    >
                      Cancel
                    </DialogClose>
                    <Button
                      onClick={handleCreateSpace}
                      disabled={creatingSpace || !newSpaceName || !newSpaceSlug}
                    >
                      {creatingSpace ? 'Creating...' : 'Create Space'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {spaces.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  No spaces created yet
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {spaces.map((space) => (
                  <Card key={space.id}>
                    <CardHeader>
                      <CardTitle>{space.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          /s/{space.public_slug}
                        </span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4">{space.prompt_text}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `${window.location.origin}/s/${space.public_slug}`
                            );
                          }}
                        >
                          Copy Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            window.open(`/s/${space.public_slug}`, '_blank');
                          }}
                        >
                          Open
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Dialog
          open={!!generatingImage}
          onOpenChange={(open) => {
            if (!open) {
              setGeneratingImage(null);
              if (generatedImageUrl) {
                URL.revokeObjectURL(generatedImageUrl);
                setGeneratedImageUrl(null);
              }
            }
          }}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Generated Social Card</DialogTitle>
              <DialogDescription>
                Download this image for social media
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {generatedImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={generatedImageUrl}
                  alt="Generated testimonial card"
                  className="w-full rounded-lg border"
                />
              ) : (
                <div className="aspect-[1200/630] bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-900 border-t-transparent mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Generating image...</p>
                  </div>
                </div>
              )}
            </div>
            {generatedImageUrl && (
              <DialogFooter>
                <Button onClick={handleDownloadImage}>Download PNG</Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
