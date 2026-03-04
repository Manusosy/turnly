# Turnly-Chama

A modern, enterprise-grade digital Chama and Savings Circle platform. Built with React (Vite), and powered directly by Supabase for a serverless, secure experience.

## Features

- **Frontend**: React 18 with Vite, Tailwind CSS, and Shadcn UI
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth
- **Styling**: Modern typography, fluid animations with Framer Motion, and premium glassmorphic UI.
- **Reporting**: Dynamic data visualization with Recharts.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20 or later)
- [Supabase](https://supabase.com/) project

## Getting Started

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=https://[YOUR_PROJECT].supabase.co
VITE_SUPABASE_ANON_KEY=[YOUR_ANON_KEY]
```

### 3. Running the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## Scripts

- `npm run dev`: Starts the Vite development server.
- `npm run build`: Builds the production bundle.
- `npm run preview`: Previews the local build.
- `npm run check`: Runs TypeScript type checking.

## Project Structure

- `client/`: React frontend application.
- `shared/`: Shared database schema definitions.
- `attached_assets/`: Branding and media assets.
