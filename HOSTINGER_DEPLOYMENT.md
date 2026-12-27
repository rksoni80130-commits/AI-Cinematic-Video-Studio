# Hostinger temporary-domain deployment

This project is deployed in two parts for the first Hostinger Web Hosting rollout:

- **Frontend:** Hostinger Web App (React + Vite), connected to this private GitHub repository.
- **Rendering API:** existing Render Python/FastAPI service. Do not remove or disable it during this migration.

## Hostinger setup

1. In hPanel, open **Websites → Add website** for the existing Web Hosting plan.
2. Choose **I have a site → Deploy from Git** (or **Web app → Import your Git repository**, depending on the dashboard flow).
3. Choose **Continue with temporary domain**.
4. Connect GitHub and authorize access to this repository:
   `rksoni80130-commits/AI-Cinematic-Video-Studio`.
5. Select branch `main` and the `frontend` application directory/root.
6. Select the Vite/React framework preset and Node.js 22 if the dashboard asks for a Node version.
7. Use these build settings:
   - Build command: `npm install && npm run build`
   - Output / publish directory: `dist`
8. Add the build-time environment variable:
   - Name: `VITE_API_URL`
   - Value: `https://ai-cinematic-video-studio-api.onrender.com`
9. Deploy and wait for the Hostinger build to finish.

## Validation checklist

- Open the temporary Hostinger URL over HTTPS.
- Confirm the app loads and the API status reports the render engine as ready.
- Confirm the browser can call `/api/health` on the Render API without a CORS error.
- Create a short test project and render a small MP4.
- Download and play the MP4.
- Only after these checks pass should the temporary URL be treated as the working frontend.

## Important limitations

Hostinger Web Hosting is only the frontend host in this arrangement. The existing Python API and FFmpeg renderer stay on Render because standard Hostinger Web Hosting does not run Python services or custom background workers. The existing Render frontend can remain untouched until Hostinger is verified. Do not delete the Render Blueprint or API service as part of this first migration.

The backend CORS policy permits Hostinger-generated HTTPS subdomains under `hostingersite.com` as well as the existing Render frontend and local development origins.

## Future custom domain

After the temporary-domain deployment is verified, a custom domain can be connected later from Hostinger. No DNS changes are needed for this temporary-domain stage.
