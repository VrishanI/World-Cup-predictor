# World Cup Forecast Lab

World Cup Forecast Lab is a polished full-stack analytics platform for FIFA World Cup forecasting. It highlights full-stack engineering, probability modeling, Monte Carlo simulation, explainable AI, and interactive data visualization in a recruiter-friendly portfolio project.

## Project purpose

- Forecast upcoming World Cup matches with win, draw, and loss probabilities.
- Estimate expected scorelines with a Poisson-based scoring model.
- Simulate an expanded World Cup tournament bracket with at least 10,000 Monte Carlo runs.
- Explain model outputs using human-readable feature contributions.
- Compare model probabilities with optional market-implied probabilities from user-entered odds.
- Provide a clean codebase that can later swap seed data for live APIs and a richer ML model.

## Tech stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Recharts
- Framer Motion ready dependency
- JSON seed datasets with a future path to Supabase or PostgreSQL

## Core features

- Live-style World Cup match center with upcoming, live, and completed fixtures
- Match win, draw, and loss probabilities
- Expected goals and likely scorelines
- Model right / wrong tracking on completed matches
- Explainability panel for each prediction
- 10,000-run Monte Carlo tournament simulator
- Team advancement probability table
- Market-implied probability comparison page

## How predictions work

The current prediction engine is a modular Elo + Poisson hybrid:

1. Team strength inputs
   - Elo rating
   - FIFA ranking
   - recent form
   - attack rating
   - defense rating
   - xG placeholder
   - rest days
   - tournament stage
   - regional familiarity advantage

2. Expected goals
   - The engine converts the feature set into home and away expected goals.
   - Attack, defense, form, and Elo differences move the scoring baseline up or down.
   - Tournament stage and rest days slightly adjust the goal expectation.

3. Match probabilities
   - A Poisson distribution estimates scoreline likelihoods for both teams.
   - Summed scoreline probabilities become win, draw, and loss probabilities.
   - The most likely scoreline and a confidence band are surfaced in the UI.

4. Tournament simulation
   - The simulator plays every group-stage match.
   - It advances top teams plus best third-place finishers into a Round of 32 style knockout tree.
   - It runs 10,000 tournament trials and aggregates progression probabilities for each team.

## Model implementation details

The core modeling logic lives in:

- `lib/model.ts`
- `lib/simulator.ts`
- `lib/match-center.ts`
- `lib/live-fixtures.ts`

### Inputs used by the model

- Elo rating difference
- FIFA ranking gap
- recent form score
- attacking strength
- defensive strength
- placeholder xG signal
- rest-day difference
- tournament stage weighting
- regional familiarity / location advantage

### Prediction pipeline

1. Feature assembly
   - The app loads team seed data and fixture metadata from JSON files.
   - For each fixture, it builds a relative strength comparison between the two teams.

2. Expected goals model
   - The model translates the strength comparison into home and away expected goals.
   - Stronger attack, better form, and higher Elo push expected goals upward.
   - Better opposing defense reduces expected goals.

3. Poisson score matrix
   - The app evaluates a Poisson distribution over likely goal counts for both teams.
   - It computes a score grid and sums the cells into:
     - home win probability
     - draw probability
     - away win probability

4. Match explanation
   - The app ranks the biggest feature contributions and converts them into readable text.
   - This produces explanations like stronger Elo, better form, or stronger attack.

5. Tournament simulation
   - Match probabilities feed the simulator.
   - The simulator repeatedly samples outcomes across the full tournament.
   - After 10,000 runs, it estimates each team’s chance of advancing to every stage.

### Why this approach

- It is realistic enough to demonstrate applied sports modeling.
- It is lightweight enough to run directly inside a Next.js app.
- It is modular, so the prediction engine can later be replaced with:
  - XGBoost
  - LightGBM
  - a Python FastAPI microservice
  - richer xG and player-availability features

## Project structure

- `app/`: pages and API routes
- `components/`: cards, charts, tables, and bracket views
- `data/`: seed datasets for teams, groups, fixtures, results, and sample odds
- `lib/`: model, simulator, market comparison, data access, and shared types

## Data sources and updating

- The project currently uses curated seed files for teams, ratings, fixtures, and odds.
- The app is structured so live APIs can replace or augment the local JSON feeds later.
- The current match center also supports a live-refresh path with fallback behavior when external fetches are unavailable.

## Running locally

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open the app:

```bash
http://localhost:3000
```

## API endpoints

- `GET /api/predictions`
- `GET /api/simulation?iterations=10000`
- `GET /api/market?fixtureId=m1&homeOdds=2.1&drawOdds=3.2&awayOdds=3.6`

## Future improvements

- Replace seed files with live fixture, ranking, and xG APIs
- Swap the current model for XGBoost or LightGBM via a Python or FastAPI service
- Store historical features and results in PostgreSQL or Supabase
- Add calibration tracking, backtesting, and model monitoring
- Support club football, basketball, tennis, and other tournament formats
- Add authentication, saved forecasts, and shareable dashboards

## Deployment on Vercel

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Use the default Next.js framework detection.
4. Add any future API keys as environment variables.
5. Deploy.

## Disclaimer

This project is for sports analytics, software engineering demonstration, and educational purposes only. It is not financial advice, betting advice, or a recommendation to place wagers.
