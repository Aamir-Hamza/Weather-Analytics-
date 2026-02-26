# Weather Analytics Dashboard

A production-ready React Weather Analytics Dashboard with Redux, Recharts, Tailwind CSS, and optional Google Sign-In.

## Tech Stack

- **React 18** (functional components, hooks)
- **Redux Toolkit** (state management)
- **React Router v6**
- **Recharts** (temperature, forecast, precipitation, wind charts)
- **Axios** (API calls)
- **Tailwind CSS** (styling, dark mode)
- **LocalStorage** (favorites, settings, auth persistence)
- **Firebase Auth** (optional Google Sign-In)
- **OpenWeatherMap API** (weather & forecast)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example file and add your keys:

```bash
cp .env.example .env
```

Edit `.env`:

- **Required:** `VITE_OPENWEATHER_API_KEY` – get a free key at [OpenWeatherMap](https://openweathermap.org/api).
- **Optional:** Firebase `VITE_FIREBASE_*` – for Google Sign-In. If omitted, the app works without authentication.

### 3. Run the app

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 4. Build for production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── app/
│   └── store.js              # Redux store
├── features/
│   ├── weather/
│   │   ├── weatherSlice.js   # Weather state & async thunks
│   │   └── weatherAPI.js     # OpenWeatherMap API
│   ├── favorites/
│   │   └── favoritesSlice.js # Favorites (localStorage)
│   ├── settings/
│   │   └── settingsSlice.js  # Unit, theme, auto-refresh
│   └── auth/
│       └── authSlice.js      # User session
├── components/
│   ├── layout/               # Navbar, MainLayout
│   ├── dashboard/           # WeatherCard
│   ├── charts/               # Recharts (Temperature, Forecast, Precipitation, Wind)
│   ├── search/               # SearchBar with autocomplete
│   ├── settings/             # SettingsPanel
│   └── ui/                   # Button, Skeleton, ErrorMessage
├── pages/
│   ├── Dashboard.jsx
│   ├── CityDetails.jsx
│   └── Login.jsx
├── hooks/
├── utils/
├── services/
│   └── firebase.js           # Firebase Auth
├── App.jsx
└── main.jsx
```

## Features

- **Dashboard:** Grid of city weather cards (temperature, icon, humidity, wind, feels like, last updated). Favorites pinned at top. Auto-refresh every 60s. Loading skeletons and error handling.
- **City details:** Current weather hero, 5–7 day forecast, hourly forecast, pressure, dew point. Recharts: temperature trend, 7-day area, precipitation, wind speed.
- **Search:** Debounced autocomplete, add city to dashboard / favorites.
- **Favorites:** Toggle per card, persisted in localStorage, shown first on dashboard.
- **Settings:** °C / °F, light/dark theme, auto-refresh toggle. Stored in localStorage.
- **Auth (optional):** Google Sign-In via Firebase, protected routes, user avatar in navbar. If Firebase is not configured, all routes remain accessible.

## Error Handling

- API rate limits and network errors show a user-friendly message with “Try again”.
- Empty search and invalid city names are handled with clear feedback.

## Performance

- Memoized components (`React.memo`) for cards and charts.
- Lazy-loaded routes (can be added via `React.lazy` for code splitting).
- Debounced search to limit API calls.
- 60-second cache / auto-refresh to avoid redundant requests.

## Responsiveness

- Mobile-first layout; grid adapts for tablet and desktop.
- Charts use Recharts `ResponsiveContainer` for scaling.

## License

MIT
