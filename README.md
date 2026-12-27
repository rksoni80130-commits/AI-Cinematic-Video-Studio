# AI Cinematic Video Studio

A local-first studio for creating 2D animated stories on an ordinary laptop. The first working milestone focuses on making vertical YouTube Shorts quickly.

## Create your first Short

**Requirements:** Python 3.10+, Node.js 18+, and FFmpeg installed and available on PATH.

1. Install FFmpeg from https://ffmpeg.org/download.html and confirm `ffmpeg -version` works.
2. Backend: `cd backend`, create a virtual environment, then run `pip install -r requirements.txt` and `uvicorn app:app --reload --port 8000`.
3. Frontend: in another terminal, `cd frontend`, run `npm install` then `npm run dev`.
4. Open the Vite URL (normally http://localhost:5173), write scenes, and click **Render Short**.
5. Download the MP4 when rendering completes.

## First milestone

- Native 9:16 vertical output at 1080×1920, H.264 MP4.
- 15–60 second Shorts, scene-by-scene narration/caption cards.
- CPU-only rendering with Pillow + FFmpeg; no GPU or paid AI service required.
- 16:9 and 5–10 minute production are planned next. This initial renderer prioritizes a usable Shorts workflow.

## Notes

This is a deterministic text-and-motion-card renderer, not an AI image/video generator yet. Voice narration/audio, character artwork, and richer animation are planned follow-up milestones. Keep generated renders local; they are excluded from Git.
