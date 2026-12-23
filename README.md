# The Watchlist — frontend

A personal movie discovery and watchlist application by [Muhammad Qadir](https://github.com/mahdimq). The live site is [thewatchlist.netlify.app](https://thewatchlist.netlify.app).

This repair preserves the original design and React/Redux application while replacing the outdated build tooling with Vite, improving error states, using official TMDB trailers and routing movie requests through the backend rather than exposing an API key.

## Deploy to Netlify

1. Deploy the updated [backend](https://github.com/mahdimq/theWatchlist-Backend) to Render and initialize a fresh Neon database following its README.
2. In the Netlify site configuration, set the **build environment variable** `VITE_API_BASE_URL` to the new Render service URL (e.g. `https://your-service.onrender.com`). Do not put database credentials, the TMDB API key or a JWT secret in this variable or anywhere in this repository.
3. For the initial test, deploy the `fix/render-neon-restoration` branch as a branch deploy. Add that exact preview origin to the backend's `CORS_ORIGINS`. Once tested, merge both branches and deploy the production branch. The existing site URL remains unchanged.
4. Build command: `npm run build`. Publish directory: `dist`. Node version: 24. These and SPA redirect behavior are set in `netlify.toml`.
5. Verify direct movie URL refresh, search and paging, movie details and trailers, registration, login, adding/removing a movie, refreshing a signed-in watchlist, editing a profile and logging out.

If a free Render instance is sleeping, the first request may take about a minute. The UI shows a loading status and can retry failed catalogue requests.

## Development

Requires Node 24.15+.
Copy `.env.example` to `.env` for local development; start the backend separately.

```sh
npm ci
npm start
npm test
npm run build
```

Tests stub external requests; a production build alone does not prove Netlify/Render/Neon connectivity.

## Data and privacy

Movie information and images are supplied by TMDB. Your API credentials belong exclusively in the backend environment. The frontend sends user JWTs as bearer headers instead of query strings. No user passwords are stored in browser storage.

This product uses the TMDB API but is not endorsed or certified by TMDB.
