# ClimbConnect 🚴

A graph-powered cycling route discovery app built for the Wexa AI CognoDB take-home assignment.

> **Demo idea:** Instead of recommending routes from distance or tags alone, ClimbConnect walks the rider's social and riding graph: **you → riders you follow → routes they rode → segments those routes share → routes you have not ridden**.

## 1. Why a graph database?

The interesting question in ClimbConnect is not "which routes are under 70 km?" It is:

> **Which routes are connected to the climbs ridden by people I follow, but I haven't ridden yet?**

That requires a multi-hop traversal across several relationship types:

`Rider -FOLLOWS-> Rider -RODE-> Route -HAS_SEGMENT-> Segment <-HAS_SEGMENT- Route`

A relational database can represent the same information, but this recommendation becomes a chain of joins across rider, follow, ride, route and segment tables, plus exclusion logic for routes already ridden. Graph traversal makes the relationship itself the primary model and keeps the query close to the business question.

This is exactly the kind of relationship-focused problem the assignment asks for: a thoughtful graph model, realistic seed data, a multi-hop query and a query that would be awkward in a relational schema.

## 2. Graph model

![ClimbConnect graph model](client/public/graph-model.svg)

### Nodes

| Node | Important properties | Purpose |
|---|---|---|
| `Rider` | `id`, `name`, `city`, `level` | Person riding and following others |
| `Route` | `id`, `name`, `distanceKm`, `elevationM`, `difficulty` | Rideable route |
| `Segment` | `id`, `name`, `type`, `lengthKm`, `gradient` | Climb/sprint inside a route |
| `Region` | `id`, `name`, `state`, `country` | Geographic grouping |

### Relationships

- `(Rider)-[:FOLLOWS]->(Rider)`
- `(Rider)-[:RODE {date, durationMin, avgSpeed}]->(Route)`
- `(Route)-[:HAS_SEGMENT]->(Segment)`
- `(Route)-[:IN_REGION]->(Region)`
- `(Rider)-[:ACHIEVED {timeSeconds, date}]->(Segment)`

## 3. The key graph query

```cypher
MATCH (me:Rider {id: $riderId})
  -[:FOLLOWS]->(friend:Rider)
  -[:RODE]->(friendRoute:Route)
  -[:HAS_SEGMENT]->(segment:Segment)
  <-[:HAS_SEGMENT]-(recommended:Route)
WHERE NOT (me)-[:RODE]->(recommended)
WITH recommended,
     count(DISTINCT segment) AS sharedSegments,
     collect(DISTINCT friend.name) AS followedRiders
RETURN recommended.name,
       recommended.distanceKm,
       recommended.elevationM,
       sharedSegments,
       followedRiders[0..3]
ORDER BY sharedSegments DESC
LIMIT 6;
```

This is intentionally parameterised and is executed through the official Neo4j JavaScript driver. No user input is concatenated into Cypher.

## 4. Project structure

```text
climbconnect/
├── client/                 # React + Vite UI
│   ├── public/graph-model.svg
│   └── src/
├── server/                 # Express + Neo4j driver API
│   ├── cypher/             # documented Cypher queries
│   ├── scripts/seed.js     # realistic demo data
│   └── src/
├── .env.example
└── README.md
```

## 5. Local setup

### Prerequisites

- Node.js 20+
- A CognoDB Cloud c0 instance
- The generated CognoDB password

### Create the CognoDB instance

1. Sign up at `https://console.cognodb.com/signup`.
2. Create a free **c0** instance and choose a region.
3. Copy the generated password immediately. The assignment notes that it is shown once.
4. Copy the `bolt+s://...` connection URI.

### Configure the server

```bash
cd server
cp .env.example .env
```

Set:

```env
PORT=4000
COGNODB_URI=bolt+s://YOUR-INSTANCE.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=YOUR_PASSWORD
CLIENT_ORIGIN=http://localhost:5173
```

**Never commit `.env`.**

### Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

Or separately:

```bash
cd server && npm install
cd ../client && npm install
```

### Seed the graph

With the server environment configured:

```bash
cd server
npm run seed
```

The seed script clears the demo graph, creates constraints, loads regions/routes/segments/riders, then creates rides, follows and achievements. It is intentionally idempotent for this take-home demo because it starts from a clean graph.

### Run the application

Terminal 1:

```bash
cd server
npm run dev
```

Terminal 2:

```bash
cd client
npm run dev
```

Open the Vite URL shown by the terminal, normally `http://localhost:5173`.

## 6. What the UI demonstrates

### My graph

- Choose a demo rider.
- See routes ridden, segments covered and achievements.
- Get graph recommendations based on followed riders and shared segments.
- Inspect recent rides.

### Routes

- Search the route library.
- Filter by difficulty.
- Open a route to see its connected segments.
- Click a segment to load its leaderboard through another graph query.

### Why graph?

- Shows the graph model visually.
- Explains the multi-hop recommendation path.
- Displays the actual Cypher traversal used by the application.

## 7. API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/riders` | Rider selector + metadata |
| `GET` | `/api/riders/:id/dashboard` | Profile, recent rides, graph recommendations |
| `GET` | `/api/routes` | Route library |
| `GET` | `/api/routes/:id` | Route + connected segments + riders |
| `GET` | `/api/segments/:id/leaderboard` | Segment achievement leaderboard |
| `GET` | `/api/stats` | Graph totals |

## 8. Engineering choices

- **Express** keeps the API small and easy to walk through in an interview.
- **Official `neo4j-driver`** is used because CognoDB speaks Bolt and supports the official Neo4j JavaScript driver.
- **Parameterised Cypher** is used for all user-supplied IDs.
- **Environment variables** hold URI/password; secrets are not in source control.
- **Graceful API errors** return a clear 503-style message when graph operations fail.
- **Connection pooling** is configured on the driver for a small production-like setup.
- The same Express service can serve the built React app, making deployment straightforward.

## 9. Production build

```bash
npm run build
npm start
```

Before running `npm start`, ensure `server/.env` points at the live CognoDB instance. The Express server serves `client/dist` after the React build.

## 10. Deployment plan

A simple submission path is a single Node web service. The repository includes a `render.yaml` for Render. Render supports Node/Express web services and lets you provide build/start commands and environment variables from the service settings.

1. Push this repository to GitHub.
2. In Render, create a **Web Service** from the GitHub repository.
3. Use the repository root as the Root Directory.
4. Build command: `npm install && npm run install:all && npm run build`.
5. Start command: `npm start`.
6. Add `COGNODB_URI`, `COGNODB_USER`, `COGNODB_PASSWORD`, and `CLIENT_ORIGIN` as environment variables.
7. Set `CLIENT_ORIGIN` to the final deployed URL.
8. Deploy and check `/api/health`.
9. Run the seed command once against the live CognoDB instance before recording the demo. If your host provides a shell, run `npm run seed --prefix server`; otherwise seed locally using the same live CognoDB credentials before deployment.
10. Keep the CognoDB instance running until the employer has reviewed the submission.

The current Render documentation describes Web Services as the deployment target for Express APIs and supports configuring build/start commands and environment variables. urlRender Web Services documentationhttps://render.com/docs/web-services

## 11. Screen recording script

Keep the recording around 2–3 minutes:

1. Open **My graph** and select Ananya Rao.
2. Point out the stats and explain that the recommendation cards are generated from graph traversal.
3. Open one recommended route and click a segment to show its leaderboard.
4. Open **Why graph?** and briefly explain the 5-hop path.
5. Mention that the app uses CognoDB over Bolt through the official Neo4j driver and all Cypher parameters are passed separately.
6. Finish by showing the GitHub repository and deployed URL.

## 12. Assignment checklist

- [x] CognoDB-backed graph application
- [x] Thoughtful labeled nodes and typed relationships
- [x] Graph model diagram in README
- [x] Realistic seed data + seed script
- [x] Multi-hop Cypher traversal
- [x] Relationally awkward recommendation query
- [x] Parameterised Cypher through official Neo4j driver
- [x] Functional web UI
- [x] Loading, empty and error states
- [x] Environment-based secrets
- [x] Error handling for database failures
- [x] Full source code + Cypher files
- [ ] GitHub repository URL
- [ ] Hosted demo URL
- [ ] Short screen recording
- [ ] Final email to `hr@wexa.ai`

## 13. Submission

The assignment asks for the GitHub repository URL and a hosted demo link if available, emailed to `hr@wexa.ai` with subject:

`CognoDB Assignment 2 – <Your Name>`

Keep the CognoDB instance running until the review is complete.
