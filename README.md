# Project Setup Guide

## Prerequisites

Before running the project, make sure you have installed the following:

- **Node.js (LTS):** [Download here](https://nodejs.org/)
- **Git:** [Download here](https://git-scm.com/)
- **Code Editor:** Visual Studio Code (recommended)
- **Supabase Account:** [Create an account](https://supabase.com/)

## 1. Clone the Repository

Clone the project repository to your local computer:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd YOUR_PROJECT_NAME
```

## 2. Install Dependencies

Install the required packages using npm:

```bash
npm install
```

## 3. Configure Environment Variables

Create a new file named `.env.local` in the root directory of the project.

Copy the required environment variables from `.env.example` and provide your own Supabase project credentials.

Example:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

**Note:**
- Get your Supabase Project URL and API key from your Supabase Dashboard.
- Never share your environment variables publicly.
- Do not commit `.env.local` to GitHub.
- Make sure `.env.local` is included in your `.gitignore` file.

## 4. Configure Supabase

1. Open your Supabase Dashboard.
2. Select your project.
3. Navigate to Project Settings → API.
4. Copy your Project URL and publishable API key.
5. Paste them into your `.env.local` file.

Make sure your Supabase database is configured with the required tables, authentication settings, and policies for the application.

## 5. Run the Development Server

Start the Next.js development server:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

The application should now be running locally.

## 6. Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint checks (if configured) |

## Troubleshooting

**Missing Environment Variables**

- Make sure `.env.local` exists in the root directory.
- Check that the variable names match those used in the application.
- Restart the development server after modifying environment variables.

**Dependency Issues**

Try reinstalling dependencies:

```bash
npm install
```

**Port Already in Use**

If port 3000 is occupied, Next.js may automatically use another available port. Check the terminal for the correct local URL.

---

The project is now ready for local development.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


