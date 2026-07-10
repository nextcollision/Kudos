import { NextRequest, NextResponse } from 'next/server';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const MAX_CONTENT_LENGTH = 280;
const LONG_CONTENT_THRESHOLD = 140;

async function loadGoogleFont(font: string, weight: number) {
  const url = `https://fonts.googleapis.com/css2?family=${font}:wght@${weight}&display=swap`;
  const css = await (await fetch(url)).text();
  const match = css.match(/src: url\(([^)]+)\)/);
  if (!match) throw new Error('Font not found');
  return fetch(match[1]).then((res) => res.arrayBuffer());
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill={filled ? '#FBBF24' : 'none'}
      stroke={filled ? '#FBBF24' : '#D1D5DB'}
      strokeWidth={1.5}
    >
      <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
    </svg>
  );
}

interface TestimonialCardProps {
  authorName: string;
  content: string;
  rating: number;
}

function TestimonialCard({ authorName, content, rating }: TestimonialCardProps) {
  const contentFontSize = content.length > LONG_CONTENT_THRESHOLD ? '28px' : '36px';

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        padding: '60px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: '900px',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '32px',
          }}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon key={star} filled={star <= rating} />
          ))}
        </div>
        <div
          style={{
            display: 'block',
            fontSize: contentFontSize,
            fontWeight: 400,
            color: '#1f2937',
            textAlign: 'center',
            lineHeight: 1.5,
            marginBottom: '40px',
          }}
        >
          {`“${content}”`}
        </div>
        <div
          style={{
            display: 'block',
            fontSize: '24px',
            fontWeight: 700,
            color: '#6b7280',
          }}
        >
          {`— ${authorName}`}
        </div>
      </div>
    </div>
  );
}

interface ValidatedInput {
  authorName: string;
  content: string;
  rating: number;
}

function validateInput(body: unknown): ValidatedInput | { error: string } {
  if (typeof body !== 'object' || body === null) {
    return { error: 'Request body must be a JSON object' };
  }

  const { authorName, content, rating } = body as Record<string, unknown>;

  if (typeof authorName !== 'string' || !authorName.trim()) {
    return { error: 'authorName is required' };
  }

  if (typeof content !== 'string' || !content.trim()) {
    return { error: 'content is required' };
  }

  if (typeof rating !== 'number' || !Number.isFinite(rating)) {
    return { error: 'rating must be a number' };
  }

  const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));
  const truncatedContent =
    content.trim().length > MAX_CONTENT_LENGTH
      ? `${content.trim().slice(0, MAX_CONTENT_LENGTH - 1).trimEnd()}…`
      : content.trim();

  return {
    authorName: authorName.trim().slice(0, 100),
    content: truncatedContent,
    rating: clampedRating,
  };
}

async function generateImage(authorName: string, content: string, rating: number) {
  const [fontRegular, fontBold] = await Promise.all([
    loadGoogleFont('Inter', 400),
    loadGoogleFont('Inter', 700),
  ]);

  const element = (
    <TestimonialCard
      authorName={authorName}
      content={content}
      rating={rating}
    />
  );

  const svg = await satori(element, {
    width: 1200,
    height: 630,
    fonts: [
      {
        name: 'Inter',
        data: fontRegular,
        weight: 400,
        style: 'normal',
      },
      {
        name: 'Inter',
        data: fontBold,
        weight: 700,
        style: 'normal',
      },
    ],
  });

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 1200,
    },
  });

  const pngData = resvg.render();
  return pngData.asPng();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = validateInput(body);

    if ('error' in validated) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const pngBuffer = await generateImage(
      validated.authorName,
      validated.content,
      validated.rating
    );

    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
