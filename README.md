# RIET Learning Portal

A React, Vite, and Tailwind CSS landing page that reads course and user data from the RIET Moodle REST Web Services API.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `VITE_MOODLE_URL` to the Moodle site root URL and `VITE_MOODLE_TOKEN` to a web service token. For local Laragon development, use `http://moodle.test`; for Netlify, use the public HTTPS URL exposed by your Cloudflare Tunnel. Optionally set `VITE_SUPPORT_EMAIL` for the footer support link.
4. Start the development server with `npm run dev`.

The Vite development server proxies `/moodle-api` requests to `http://moodle.test` to avoid browser CORS restrictions. Production builds call the Moodle REST endpoint directly, so the public Moodle host must allow browser requests from the Netlify site origin through its CORS configuration. Vite embeds `VITE_MOODLE_TOKEN` in the public frontend bundle; use only a dedicated, minimally privileged token with the required read-only web service functions enabled.

Moodle web services must have `core_course_get_courses` and `core_user_get_users` enabled for the token's assigned user. The portal displays an honest connection error if the token, permissions, or server request fails; it does not use sample data.
