# Puter Image Generator

A Next.js text-to-image app powered by Puter.js with real backend authentication.

## What it does

- Registers and logs in users through Next.js API routes
- Stores users, logs, and generations in MongoDB
- Hashes passwords with `bcryptjs`
- Uses JWT-based `httpOnly` cookies for sessions
- Generates images with `puter.ai.txt2img()`

## Environment setup

Create `.env.local` from `.env.example` and fill in your values:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=puter_image_generator
JWT_SECRET=replace-this-with-a-long-random-secret
```

## Run locally

```bash
npm.cmd install
npm.cmd run dev
```

## Notes

- This project uses Puter.js in a client component because it depends on browser APIs.
- Your app now owns login and session handling, but Puter may still request its own authentication for real cloud generations outside of test mode.
