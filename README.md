# ClimbConnect 🚴

A graph-powered cycling route discovery application built for the **Wexa AI CognoDB take-home assignment**.

> **Core idea:** Instead of recommending routes from distance or tags alone, ClimbConnect walks the rider's social and riding graph:
>
> **you → riders you follow → routes they rode → shared segments → routes you have not ridden**

## 🔗 Live Demo

**https://climbconnect.onrender.com**

The application is deployed as a Node/Express web service on Render and uses a managed CognoDB graph database as its data layer.

---

## 1. Why a graph database?

The interesting question in ClimbConnect is not:

> "Which routes are under 70 km?"

It is:

> **"Which routes are connected to the climbs ridden by people I follow, but I haven't ridden yet?"**

That requires a multi-hop traversal across several relationship types:

```text
Rider
  └─ FOLLOWS → Rider
                 └─ RODE → Route
                            └─ HAS_SEGMENT → Segment
                                                   ↑
                                                   │ HAS_SEGMENT
                                                   │
                                                Route
```

The main recommendation path is:

```text
Rider → FOLLOWS → Rider → RODE → Route
      → HAS_SEGMENT → Segment ← HAS_SEGMENT ← Route
```

A relational database can represent the same information, but this recommendation becomes a chain of joins across rider, follow, ride, route and segment tables, together with exclusion logic for routes already ridden. A graph traversal keeps the relationships themselves as the primary model and keeps the query close to the business question.

This is exactly where a graph database earns its place: the useful information is in the **connections between entities**, not just in the entities themselves.

---

## 2. Graph model

![ClimbConnect graph model](client/public/graph-model.svg)

### Nodes

| Node | Important properties | Purpose |
|---|---|---|
| `Rider` | `id`, `name`, `city`, `level` | Person riding and following other riders |
| `Route` | `id`, `name`, `distanceKm`, `elevationM`, `difficulty` | Rideable cycling route |
| `Segment` | `id`, `name`, `type`, `lengthKm`, `gradient` | Climb or sprint contained in routes |
| `Region` | `id`, `name`, `state`, `country` | Geographic grouping |

### Relationships

- `(Rider)-[:FOLLOWS]->(Rider)`
- `(Rider)-[:RODE {date, durationMin, avgSpeed}]->(Route)`
- `(Route)-[:HAS_SEGMENT]->(Segment)`
- `(Route)-[:IN_REGION]->(Region)`
- `(Rider)-[:ACHIEVED {timeSeconds, date}]->(Segment)`

---

## 3. Key graph query

The core recommendation query follows people I follow, the routes they rode, the segments on those routes, and other routes containing those segments. It excludes routes I have already ridden.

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

This is a **multi-hop graph traversal** and is parameterised through the official Neo4j JavaScript driver. User input is passed as query parameters rather than concatenated into Cypher.

---

## 4. Screenshots

### Dashboard — My Graph

<p align="center">
  <img src="./img/DashBoard.png" alt="ClimbConnect Dashboard" width="900">
</p>

The dashboard lets a rider select a profile and see routes ridden, segments covered, achievements, recent rides and graph-based route recommendations.

### Routes

<p align="center">
  <img src="./img/Routes.png" alt="ClimbConnect Routes" width="900">
</p>

The Routes view provides route discovery, search/filtering and access to connected route and segment information.

### Why Graph?

<p align="center">
  <img src="./img/WhyGraph.png" alt="ClimbConnect Why Graph" width="900">
</p>

The Why Graph page explains the graph model and the multi-hop traversal that powers the recommendation experience.

---

## 5. Project structure

```text
climbconnect/
├── client/                    # React + Vite UI
│   ├── public/
│   │   └── graph-model.svg
│   └── src/
├── docs/                      # Supporting documentation
├── img/                       # UI screenshots used by README
│   ├── DashBoard.png
│   ├── Routes.png
│   └── WhyGraph.png
├── server/                    # Express + Neo4j driver API
│   ├── cypher/                # Documented Cypher queries
│   ├── scripts/
│   │   └── seed.js            # Realistic demo data
│   └── src/
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

---

## 6. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Graph database | CognoDB |
| Database protocol | Bolt |
| Database driver | Official `neo4j-driver` |
| Hosting | Render |
| Data/query language | openCypher |

CognoDB supports the official Neo4j drivers over Bolt, allowing the application to use the standard JavaScript driver.

---

## 7. Local setup

### Prerequisites

- Node.js 20+
- A CognoDB Cloud c0 instance
- The generated CognoDB password

### Create the CognoDB instance

1. Sign up at `https://console.cognodb.com/signup`.
2. Create a free **c0** instance and choose a region.
3. Copy the generated password immediately because it is shown only once.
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

**Never commit `.env` or any database password.**

### Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

Or separately:

```bash
cd server
npm install

cd ../client
npm install
```

### Seed the graph

With the server environment configured:

```bash
cd server
npm run seed
```

The seed script creates the demo graph, including regions, routes, segments, riders, follows, rides and achievements.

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

Open the Vite URL shown by the terminal, normally:

```text
http://localhost:5173
```

---

## 8. What the UI demonstrates

### My Graph

- Choose a demo rider.
- View routes ridden, segments covered and achievements.
- See recent rides.
- Get route recommendations generated from graph relationships.

### Routes

- Search the route library.
- Filter by difficulty.
- Open a route to see its connected segments and riders.
- Open a segment to see its achievement leaderboard.

### Why Graph?

- Shows the graph model visually.
- Explains the multi-hop recommendation path.
- Shows the actual Cypher traversal used by the application.
- Demonstrates why the relationship structure is better represented as a graph.

---

## 9. API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/riders` | Rider selector and metadata |
| `GET` | `/api/riders/:id/dashboard` | Profile, recent rides and graph recommendations |
| `GET` | `/api/routes` | Route library |
| `GET` | `/api/routes/:id` | Route, connected segments and riders |
| `GET` | `/api/segments/:id/leaderboard` | Segment achievement leaderboard |
| `GET` | `/api/stats` | Graph totals |

### Production health check

The deployed API health endpoint is:

**https://climbconnect.onrender.com/api/health**

---

## 10. Engineering choices

- **Express** keeps the API small, readable and easy to explain in an interview.
- **Official `neo4j-driver`** is used because CognoDB exposes Bolt connectivity compatible with the official Neo4j JavaScript driver.
- **Parameterised Cypher** is used for user-supplied IDs and query parameters.
- **Environment variables** hold the CognoDB URI, username and password.
- **No secrets are committed** to source control.
- **Graceful API error handling** returns a clear response when graph operations fail.
- **Connection pooling** is configured on the Neo4j driver.
- The Express service can serve the built React application, keeping deployment simple.

### Neo4j integer normalization

The backend normalizes Neo4j integer values into regular JavaScript numbers before returning API responses. This keeps values such as route counts, segment counts, achievements and distances directly renderable by React.

---

## 11. Production build

Build the frontend:

```bash
npm run build
```

Then start the production server:

```bash
npm start
```

The Express server serves the built React application from `client/dist`.

---

## 12. Deployment

The application is currently deployed on Render:

**Live demo: https://climbconnect.onrender.com**

The repository includes `render.yaml` for the deployment configuration.

### Render configuration

**Root directory**

```text
.
```

**Build command**

```bash
npm install && npm run install:all && npm run build
```

**Start command**

```bash
npm start
```

### Environment variables

Configure these in Render:

```text
COGNODB_URI
COGNODB_USER
COGNODB_PASSWORD
CLIENT_ORIGIN
```

The CognoDB credentials are stored only as deployment environment variables and are not committed to GitHub.

After deployment, verify:

```text
https://climbconnect.onrender.com/api/health
```

---

## 13. Seed data

The demo graph contains realistic cycling data across riders, routes, regions and segments.

The seed process creates:

- Riders
- Routes
- Cycling segments
- Regions
- Rider follow relationships
- Rider route history
- Segment achievements

The application is intentionally small enough for the CognoDB free tier while still providing enough relationships to demonstrate meaningful graph traversals.

---

## 14. Screen recording script

A short **2–3 minute** recording can demonstrate the complete application:

1. Open **My Graph** and select Ananya Rao.
2. Point out the dashboard statistics and recent rides.
3. Show the graph-based recommendation cards.
4. Open a recommended route and inspect its connected segments.
5. Open a segment leaderboard.
6. Open **Why Graph?** and explain the multi-hop path:
   `Rider → FOLLOWS → Rider → RODE → Route → HAS_SEGMENT → Segment ← HAS_SEGMENT ← Route`.
7. Briefly mention that the application uses CognoDB over Bolt through the official Neo4j JavaScript driver and parameterised Cypher.
8. Finish by showing the GitHub repository and live demo.

---

## 15. Assignment checklist

- [x] CognoDB-backed graph application
- [x] Thoughtful labeled nodes and typed relationships
- [x] Graph model diagram in README
- [x] Realistic seed data and seed script
- [x] Multi-hop Cypher traversal
- [x] Relationally awkward recommendation query
- [x] Parameterised Cypher through the official Neo4j driver
- [x] Functional web UI
- [x] Loading, empty and error states
- [x] Environment-based secrets
- [x] Error handling for database failures
- [x] Full source code and Cypher files
- [x] UI screenshots
- [x] Hosted application demo
- [ ] GitHub repository URL
- [ ] Short screen recording
- [ ] Final submission email

---

## 16. Submission

### Live Demo

**https://climbconnect.onrender.com**

### GitHub Repository

Add the final GitHub repository URL here before submission:

```text
https://github.com/YOUR_USERNAME/climbconnect
```

The assignment asks for the GitHub repository URL and hosted demo link to be emailed to:

```text
hr@wexa.ai
```

with the subject:

```text
CognoDB Assignment 2 – <Your Name>
```

Keep the CognoDB instance running until the review is complete so the employer can test the live application.

---

## Built for the Wexa AI CognoDB Take-Home Assignment

**ClimbConnect — Ride the Graph.**
