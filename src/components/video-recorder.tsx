'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface VideoRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  maxDurationSeconds?: number;
}

type RecordingState = 'idle' | 'requesting' | 'ready' | 'recording' | 'recorded';

function pickMimeType(): string {
  // iOS Safari doesn't support webm at all, so it must come last.
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

export function VideoRecorder({
  onRecordingComplete,
  maxDurationSeconds = 120,
}: VideoRecorderProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [state, setState] = useState<RecordingState>('idle');
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(maxDurationSeconds);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
  }, []);

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestPermissions = async () => {
    setState('requesting');
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: true,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }

      setState('ready');
    } catch (err) {
      console.error('Permission error:', err);
      setError(
        'Could not access camera/microphone. Please grant permissions and try again.'
      );
      setState('idle');
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    chunksRef.current = [];

    const mimeType = pickMimeType();

    const mediaRecorder = new MediaRecorder(
      streamRef.current,
      mimeType ? { mimeType } : undefined
    );

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      // Use the recorder's actual mimeType (varies by browser/OS — e.g. iOS
      // Safari produces mp4, not webm) so the Blob is correctly labeled for
      // both local preview and upload.
      const blobType = mediaRecorder.mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: blobType });
      setRecordedBlob(blob);
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      setState('recorded');

      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.muted = false;
        videoRef.current.controls = true;
      }
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(1000);
    setState('recording');

    // Track remaining time with a plain counter (not a setState updater) so
    // the auto-stop side effect only ever fires once, even under React
    // StrictMode's double-invocation of updater functions in development.
    let remaining = maxDurationSeconds;
    setTimeRemaining(remaining);

    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeRemaining(Math.max(remaining, 0));
      if (remaining <= 0) {
        stopRecording();
      }
    }, 1000);
  };

  const retake = async () => {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
    }
    setRecordedUrl(null);
    setRecordedBlob(null);
    setTimeRemaining(maxDurationSeconds);

    if (videoRef.current) {
      videoRef.current.src = '';
      videoRef.current.controls = false;
    }

    await requestPermissions();
  };

  const handleSubmit = () => {
    if (recordedBlob) {
      onRecordingComplete(recordedBlob);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-black aspect-[9/16] md:aspect-video">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          playsInline
        />

        {state === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <svg
                className="mx-auto h-16 w-16 mb-4 opacity-50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z"
                />
              </svg>
              <p className="text-sm opacity-75">Camera preview will appear here</p>
            </div>
          </div>
        )}

        {state === 'requesting' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent mb-4" />
              <p className="text-sm">Requesting camera access...</p>
            </div>
          </div>
        )}

        {state === 'recording' && (
          <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-red-500 px-3 py-1.5 text-white text-sm font-medium">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            {formatTime(timeRemaining)}
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-500 text-center">{error}</p>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        {state === 'idle' && (
          <Button onClick={requestPermissions} size="lg">
            Enable Camera
          </Button>
        )}

        {state === 'ready' && (
          <Button onClick={startRecording} size="lg" className="bg-red-500 hover:bg-red-600">
            Start Recording
          </Button>
        )}

        {state === 'recording' && (
          <Button onClick={stopRecording} size="lg" variant="destructive">
            Stop Recording
          </Button>
        )}

        {state === 'recorded' && (
          <>
            <Button onClick={retake} size="lg" variant="outline">
              Retake
            </Button>
            <Button onClick={handleSubmit} size="lg">
              Submit
            </Button>
          </>
        )}
      </div>

      {state === 'ready' && (
        <p className="text-sm text-gray-500 text-center">
          Maximum recording time: {formatTime(maxDurationSeconds)}
        </p>
      )}
    </div>
  );
}
