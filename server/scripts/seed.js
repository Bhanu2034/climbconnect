import 'dotenv/config';
import neo4j from 'neo4j-driver';
import { driver } from '../src/db/driver.js';

const regions = [
  { id: 'reg-vizag', name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India' },
  { id: 'reg-araku', name: 'Araku Valley', state: 'Andhra Pradesh', country: 'India' },
  { id: 'reg-lambasingi', name: 'Lambasingi', state: 'Andhra Pradesh', country: 'India' }
];

const segments = [
  { id: 'seg-ghat-1', name: 'Araku Ghat', type: 'Climb', lengthKm: 7.4, gradient: 5.8 },
  { id: 'seg-chaparai', name: 'Chaparai Bend', type: 'Climb', lengthKm: 3.2, gradient: 7.1 },
  { id: 'seg-borra', name: 'Borra Ridge', type: 'Climb', lengthKm: 4.8, gradient: 6.2 },
  { id: 'seg-anantagiri', name: 'Anantagiri Forest', type: 'Climb', lengthKm: 9.1, gradient: 4.9 },
  { id: 'seg-kothapalli', name: 'Kothapalli Sprint', type: 'Sprint', lengthKm: 1.6, gradient: 1.2 },
  { id: 'seg-lambasingi', name: 'Lambasingi Wall', type: 'Climb', lengthKm: 5.3, gradient: 8.4 },
  { id: 'seg-tajangi', name: 'Tajangi Run-in', type: 'Sprint', lengthKm: 2.3, gradient: 2.1 },
  { id: 'seg-paderu', name: 'Paderu Rise', type: 'Climb', lengthKm: 6.7, gradient: 5.5 },
  { id: 'seg-simhachalam', name: 'Simhachalam Steps', type: 'Climb', lengthKm: 3.9, gradient: 7.8 },
  { id: 'seg-beach', name: 'Beach Road Tempo', type: 'Sprint', lengthKm: 5.5, gradient: 0.8 }
];

const routes = [
  { id: 'route-araku-loop', name: 'Araku Grand Loop', distanceKm: 92, elevationM: 1640, difficulty: 'Hard', description: 'A long mountain loop linking the classic Araku climbs and forest roads.', image: 'mountain' },
  { id: 'route-borra-run', name: 'Borra Caves Run', distanceKm: 64, elevationM: 1180, difficulty: 'Moderate', description: 'A rolling route built around Borra Ridge and the Anantagiri forest section.', image: 'forest' },
  { id: 'route-chaparai', name: 'Chaparai Falls Circuit', distanceKm: 48, elevationM: 820, difficulty: 'Moderate', description: 'Shorter climbing circuit with repeated punchy bends and a fast finish.', image: 'waterfall' },
  { id: 'route-lambasingi', name: 'Lambasingi Sunrise', distanceKm: 71, elevationM: 1390, difficulty: 'Hard', description: 'Early-morning climb route through cool highland roads and coffee country.', image: 'sunrise' },
  { id: 'route-tajangi', name: 'Tajangi Tempo', distanceKm: 39, elevationM: 510, difficulty: 'Easy', description: 'A fast endurance route that uses Tajangi Run-in and the Kothapalli sprint.', image: 'road' },
  { id: 'route-paderu', name: 'Paderu Panorama', distanceKm: 83, elevationM: 1510, difficulty: 'Hard', description: 'A panoramic highland ride connecting Paderu Rise with Anantagiri Forest.', image: 'mountain' },
  { id: 'route-simhachalam', name: 'Simhachalam Tempo', distanceKm: 31, elevationM: 430, difficulty: 'Easy', description: 'A compact city-edge training route with one decisive climb.', image: 'city' },
  { id: 'route-coast', name: 'Coastal Tempo', distanceKm: 54, elevationM: 190, difficulty: 'Easy', description: 'A low-elevation speed session along the Visakhapatnam coastline.', image: 'coast' }
];

const riders = [
  { id: 'rider-ananya', name: 'Ananya Rao', city: 'Visakhapatnam', level: 'Climber', avatar: 'AR' },
  { id: 'rider-bhargav', name: 'Bhargav Kumar', city: 'Visakhapatnam', level: 'All-rounder', avatar: 'BK' },
  { id: 'rider-charan', name: 'Charan Das', city: 'Paderu', level: 'Climber', avatar: 'CD' },
  { id: 'rider-divya', name: 'Divya Singh', city: 'Araku Valley', level: 'Sprinter', avatar: 'DS' },
  { id: 'rider-eshwar', name: 'Eshwar Rao', city: 'Visakhapatnam', level: 'Endurance', avatar: 'ER' },
  { id: 'rider-farah', name: 'Farah Ali', city: 'Lambasingi', level: 'Climber', avatar: 'FA' },
  { id: 'rider-gowtham', name: 'Gowtham Reddy', city: 'Visakhapatnam', level: 'All-rounder', avatar: 'GR' },
  { id: 'rider-harsha', name: 'Harsha Teja', city: 'Araku Valley', level: 'Endurance', avatar: 'HT' }
];

const routeSegments = [
  ['route-araku-loop', 'seg-ghat-1'], ['route-araku-loop', 'seg-chaparai'], ['route-araku-loop', 'seg-borra'], ['route-araku-loop', 'seg-anantagiri'], ['route-araku-loop', 'seg-kothapalli'],
  ['route-borra-run', 'seg-borra'], ['route-borra-run', 'seg-anantagiri'], ['route-borra-run', 'seg-tajangi'],
  ['route-chaparai', 'seg-chaparai'], ['route-chaparai', 'seg-kothapalli'], ['route-chaparai', 'seg-paderu'],
  ['route-lambasingi', 'seg-lambasingi'], ['route-lambasingi', 'seg-tajangi'], ['route-lambasingi', 'seg-paderu'],
  ['route-tajangi', 'seg-tajangi'], ['route-tajangi', 'seg-kothapalli'], ['route-tajangi', 'seg-beach'],
  ['route-paderu', 'seg-paderu'], ['route-paderu', 'seg-anantagiri'], ['route-paderu', 'seg-borra'],
  ['route-simhachalam', 'seg-simhachalam'], ['route-simhachalam', 'seg-beach'],
  ['route-coast', 'seg-beach'], ['route-coast', 'seg-kothapalli']
];

const routeRegions = [
  ['route-araku-loop', 'reg-araku'], ['route-borra-run', 'reg-araku'], ['route-chaparai', 'reg-araku'],
  ['route-lambasingi', 'reg-lambasingi'], ['route-tajangi', 'reg-lambasingi'], ['route-paderu', 'reg-lambasingi'],
  ['route-simhachalam', 'reg-vizag'], ['route-coast', 'reg-vizag']
];

const rides = [
  ['rider-ananya', 'route-araku-loop', '2026-08-21', 278, 19.8],
  ['rider-ananya', 'route-chaparai', '2026-08-16', 142, 20.3],
  ['rider-bhargav', 'route-tajangi', '2026-08-22', 116, 20.2],
  ['rider-bhargav', 'route-borra-run', '2026-08-18', 194, 19.8],
  ['rider-charan', 'route-paderu', '2026-08-20', 252, 19.7],
  ['rider-charan', 'route-araku-loop', '2026-08-12', 286, 19.1],
  ['rider-divya', 'route-tajangi', '2026-08-23', 101, 23.1],
  ['rider-divya', 'route-lambasingi', '2026-08-17', 185, 22.0],
  ['rider-eshwar', 'route-coast', '2026-08-23', 138, 23.5],
  ['rider-eshwar', 'route-borra-run', '2026-08-15', 188, 20.4],
  ['rider-farah', 'route-lambasingi', '2026-08-22', 196, 21.7],
  ['rider-farah', 'route-paderu', '2026-08-14', 264, 18.9],
  ['rider-gowtham', 'route-chaparai', '2026-08-22', 139, 20.7],
  ['rider-gowtham', 'route-coast', '2026-08-19', 132, 24.5],
  ['rider-harsha', 'route-araku-loop', '2026-08-19', 301, 18.4],
  ['rider-harsha', 'route-paderu', '2026-08-11', 271, 18.3]
];

const follows = [
  ['rider-ananya', 'rider-bhargav'], ['rider-ananya', 'rider-charan'], ['rider-ananya', 'rider-divya'],
  ['rider-bhargav', 'rider-ananya'], ['rider-bhargav', 'rider-eshwar'], ['rider-charan', 'rider-farah'],
  ['rider-divya', 'rider-bhargav'], ['rider-eshwar', 'rider-gowtham'], ['rider-farah', 'rider-charan'],
  ['rider-gowtham', 'rider-divya'], ['rider-harsha', 'rider-ananya']
];

const achievements = [
  ['rider-ananya', 'seg-ghat-1', 1324, '2026-08-21'], ['rider-charan', 'seg-ghat-1', 1287, '2026-08-12'], ['rider-harsha', 'seg-ghat-1', 1410, '2026-08-19'],
  ['rider-ananya', 'seg-chaparai', 552, '2026-08-16'], ['rider-gowtham', 'seg-chaparai', 601, '2026-08-22'],
  ['rider-charan', 'seg-borra', 840, '2026-08-12'], ['rider-eshwar', 'seg-borra', 912, '2026-08-15'], ['rider-harsha', 'seg-borra', 881, '2026-08-19'],
  ['rider-divya', 'seg-tajangi', 341, '2026-08-23'], ['rider-bhargav', 'seg-tajangi', 372, '2026-08-22'], ['rider-eshwar', 'seg-beach', 466, '2026-08-23'],
  ['rider-farah', 'seg-lambasingi', 1031, '2026-08-22'], ['rider-divya', 'seg-lambasingi', 1088, '2026-08-17'],
  ['rider-charan', 'seg-paderu', 1210, '2026-08-20'], ['rider-farah', 'seg-paderu', 1255, '2026-08-14'],
  ['rider-gowtham', 'seg-simhachalam', 472, '2026-08-22']
];

async function seed() {
  const session = driver.session();
  try {
    await session.run('MATCH (n) DETACH DELETE n');

    await session.run(`
      CREATE CONSTRAINT rider_id IF NOT EXISTS FOR (n:Rider) REQUIRE n.id IS UNIQUE
    `);
    await session.run(`
      CREATE CONSTRAINT route_id IF NOT EXISTS FOR (n:Route) REQUIRE n.id IS UNIQUE
    `);
    await session.run(`
      CREATE CONSTRAINT segment_id IF NOT EXISTS FOR (n:Segment) REQUIRE n.id IS UNIQUE
    `);
    await session.run(`
      CREATE CONSTRAINT region_id IF NOT EXISTS FOR (n:Region) REQUIRE n.id IS UNIQUE
    `);

    await session.run(`
      UNWIND $regions AS row
      CREATE (:Region {id: row.id, name: row.name, state: row.state, country: row.country})
    `, { regions });

    await session.run(`
      UNWIND $segments AS row
      CREATE (:Segment {id: row.id, name: row.name, type: row.type, lengthKm: row.lengthKm, gradient: row.gradient})
    `, { segments });

    await session.run(`
      UNWIND $routes AS row
      CREATE (:Route {id: row.id, name: row.name, distanceKm: row.distanceKm, elevationM: row.elevationM,
        difficulty: row.difficulty, description: row.description, image: row.image})
    `, { routes });

    await session.run(`
      UNWIND $riders AS row
      CREATE (:Rider {id: row.id, name: row.name, city: row.city, level: row.level, avatar: row.avatar})
    `, { riders });

    await session.run(`
      UNWIND $pairs AS pair
      MATCH (route:Route {id: pair[0]}), (segment:Segment {id: pair[1]})
      CREATE (route)-[:HAS_SEGMENT]->(segment)
    `, { pairs: routeSegments });

    await session.run(`
      UNWIND $pairs AS pair
      MATCH (route:Route {id: pair[0]}), (region:Region {id: pair[1]})
      CREATE (route)-[:IN_REGION]->(region)
    `, { pairs: routeRegions });

    await session.run(`
      UNWIND $rows AS row
      MATCH (r:Rider {id: row[0]}), (route:Route {id: row[1]})
      CREATE (r)-[:RODE {date: row[2], durationMin: row[3], avgSpeed: row[4]}]->(route)
    `, { rows: rides });

    await session.run(`
      UNWIND $pairs AS pair
      MATCH (a:Rider {id: pair[0]}), (b:Rider {id: pair[1]})
      CREATE (a)-[:FOLLOWS]->(b)
    `, { pairs: follows });

    await session.run(`
      UNWIND $rows AS row
      MATCH (r:Rider {id: row[0]}), (s:Segment {id: row[1]})
      CREATE (r)-[:ACHIEVED {timeSeconds: row[2], date: row[3]}]->(s)
    `, { rows: achievements });

    const counts = await session.run(`
      MATCH (n) WITH count(n) AS nodes
      MATCH ()-[r]->() RETURN nodes, count(r) AS relationships
    `);
    console.log(counts.records[0].toObject());
    console.log('Seed complete.');
  } finally {
    await session.close();
    await driver.close();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
