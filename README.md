# bas-skip-the-scroll

**Live:** [skip-the-scroll.vercel.app](https://skip-the-scroll.vercel.app)

An ethical, finite-content mobile app that redirects social scrolling into intentional, time-boxed learning and action sessions.

## Structure

- `apps/mobile` - Expo/React Native mobile app
- `apps/api` - Express API for content sessions
- `packages/shared` - Shared types and constants

## Development

```sh
pnpm install
pnpm mobile:start
pnpm mobile:test
pnpm typecheck
```

The API can be run with:

```sh
pnpm --filter @skip-the-scroll/api dev
```

The API works without any keys, using public sources and simple search cards. For live videos, web results and AI summaries, copy `.env.example` to `apps/api/.env` and add your keys.

Set `EXPO_PUBLIC_API_URL` when running the mobile app against a non-emulator API.

## Production build

```sh
pnpm api:build
pnpm api:start
pnpm typecheck
pnpm mobile:test
pnpm api:test
```

## Put it online

Import this repository into Vercel with the default root folder. `vercel.json` publishes the web version of the app and the API at one address. Add `GEMINI_API_KEY` for AI summaries, and the other keys from `.env.example` for live videos and web results.
