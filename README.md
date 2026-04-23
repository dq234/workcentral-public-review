# WorkCentral Platform

Complete Business Suite & Workspace Solutions - A comprehensive enterprise platform for workspace management, HR services, recruitment, training, and digital solutions.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: TanStack Query
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Deployment**: Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 20+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to project directory
cd workcentral-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:8080`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run build:dev` | Build with development mode |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── components/     # Reusable UI components
├── hooks/          # Custom React hooks
├── lib/            # Utility functions
├── pages/          # Page components
├── services/       # API and business logic
├── integrations/   # Third-party integrations
└── types/          # TypeScript type definitions
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Deployment

### Cloudflare Pages

The project is configured for automatic deployment to Cloudflare Pages via GitHub Actions.

1. Add the following secrets to your GitHub repository:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

2. Push to the `main` branch to trigger deployment

## Features

- **Workspace Management**: Virtual offices, meeting rooms, coworking spaces
- **HR Services**: Recruitment, talent management, employee onboarding
- **Training & Certification**: Course catalog, assessments, certifications
- **Digital Solutions**: SaaS integration, web/mobile development
- **Business Services**: Company formation, compliance, consulting

## License

Proprietary - All rights reserved.
