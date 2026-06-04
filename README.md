# Smart Voting System using Face Recognition

A Next.js voting application with biometric face recognition enrollment, voter login, and admin dashboard functionality.

## Features

- Face recognition voter authentication
- Admin portal for voter and booth management
- Registration and biometric enrollment flows
- Built with Next.js, Firebase, Tailwind CSS, and Genkit

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Open in your browser:
   ```bash
   http://localhost:9002
   ```

## Build and Production

- Build: `npm run build`
- Start: `npm start`
- Lint: `npm run lint`
- Typecheck: `npm run typecheck`

## Project Structure

- `src/app` - Next.js application routes and pages
- `src/components` - UI components and reusable controls
- `src/ai` - Genkit AI flows and development tooling
- `src/lib` - utility helpers and shared helpers

## Environment

Create a `.env.local` file for any Firebase or other environment variables required by your application.

## GitHub Actions

A CI workflow is included at `.github/workflows/nodejs.yml` to install dependencies, run lint/typecheck, and build the app.
