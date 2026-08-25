import { runQuery } from '../db/query.js';

export const queries = {
  riders: `
    MATCH (r:Rider)
    OPTIONAL MATCH (r)-[:RODE]->(route:Route)
    RETURN r.id AS id, r.name AS name, r.city AS city, r.level AS level,
           r.avatar AS avatar, count(DISTINCT route) AS routesRidden
    ORDER BY r.name
  `,

  routes: `
    MATCH (route:Route)-[:IN_REGION]->(region:Region)
    OPTIONAL MATCH (route)-[:HAS_SEGMENT]->(segment:Segment)
    RETURN route.id AS id, route.name AS name, route.distanceKm AS distanceKm,
           route.elevationM AS elevationM, route.difficulty AS difficulty,
           route.description AS description, route.image AS image,
           region.name AS region, collect(DISTINCT segment.name) AS segments
    ORDER BY route.name
  `,

  routeById: `
    MATCH (route:Route {id: $routeId})-[:IN_REGION]->(region:Region)
    OPTIONAL MATCH (route)-[:HAS_SEGMENT]->(segment:Segment)
    OPTIONAL MATCH (rider:Rider)-[ride:RODE]->(route)
    RETURN route.id AS id, route.name AS name, route.distanceKm AS distanceKm,
           route.elevationM AS elevationM, route.difficulty AS difficulty,
           route.description AS description, route.image AS image,
           region.name AS region,
           collect(DISTINCT {id: segment.id, name: segment.name, type: segment.type,
             lengthKm: segment.lengthKm, gradient: segment.gradient}) AS segments,
           collect(DISTINCT {id: rider.id, name: rider.name, date: ride.date,
             durationMin: ride.durationMin, avgSpeed: ride.avgSpeed}) AS riders
  `,

  dashboard: `
    MATCH (me:Rider {id: $riderId})
    OPTIONAL MATCH (me)-[:RODE]->(route:Route)
    WITH me, count(DISTINCT route) AS routesRidden
    OPTIONAL MATCH (me)-[:RODE]->(ridden:Route)-[:HAS_SEGMENT]->(segment:Segment)
    WITH me, routesRidden, count(DISTINCT segment) AS segmentsCovered
    OPTIONAL MATCH (me)-[:ACHIEVED]->(achieved:Segment)
    RETURN me.id AS id, me.name AS name, me.city AS city, me.level AS level,
           me.avatar AS avatar, routesRidden, segmentsCovered,
           count(DISTINCT achieved) AS achievements
  `,

  recentRides: `
    MATCH (r:Rider {id: $riderId})-[ride:RODE]->(route:Route)-[:IN_REGION]->(region:Region)
    RETURN route.id AS routeId, route.name AS routeName, ride.date AS date,
           ride.durationMin AS durationMin, ride.avgSpeed AS avgSpeed,
           route.difficulty AS difficulty, region.name AS region
    ORDER BY ride.date DESC
    LIMIT 6
  `,

  recommendations: `
    MATCH (me:Rider {id: $riderId})-[:FOLLOWS]->(friend:Rider)-[:RODE]->(friendRoute:Route)-[:HAS_SEGMENT]->(segment:Segment)<-[:HAS_SEGMENT]-(recommended:Route)
    WHERE NOT (me)-[:RODE]->(recommended) AND recommended.id <> friendRoute.id
    WITH recommended,
         count(DISTINCT segment) AS sharedSegments,
         collect(DISTINCT friend.name) AS followedRiders
    OPTIONAL MATCH (recommended)-[:IN_REGION]->(region:Region)
    RETURN recommended.id AS id, recommended.name AS name,
           recommended.distanceKm AS distanceKm, recommended.elevationM AS elevationM,
           recommended.difficulty AS difficulty, recommended.description AS description,
           recommended.image AS image, region.name AS region,
           sharedSegments, followedRiders[0..3] AS followedRiders
    ORDER BY sharedSegments DESC, recommended.distanceKm ASC
    LIMIT 6
  `,

  segmentLeaderboard: `
    MATCH (segment:Segment {id: $segmentId})<- [achievement:ACHIEVED]-(rider:Rider)
    RETURN rider.id AS riderId, rider.name AS riderName, rider.city AS city,
           achievement.timeSeconds AS timeSeconds, achievement.date AS date
    ORDER BY achievement.timeSeconds ASC
    LIMIT 10
  `,

  routeStats: `
    MATCH (route:Route)
    OPTIONAL MATCH (route)-[:HAS_SEGMENT]->(segment:Segment)
    OPTIONAL MATCH (rider:Rider)-[:RODE]->(route)
    RETURN count(DISTINCT route) AS routes, count(DISTINCT segment) AS segments,
           count(DISTINCT rider) AS activeRiders
  `
};

export async function getRiders() {
  return runQuery(queries.riders);
}

export async function getRoutes() {
  return runQuery(queries.routes);
}

export async function getRoute(routeId) {
  const rows = await runQuery(queries.routeById, { routeId });
  return rows[0] || null;
}

export async function getDashboard(riderId) {
  const [profile, recentRides, recommendations] = await Promise.all([
    runQuery(queries.dashboard, { riderId }),
    runQuery(queries.recentRides, { riderId }),
    runQuery(queries.recommendations, { riderId })
  ]);

  if (!profile[0]) return null;
  return { profile: profile[0], recentRides, recommendations };
}

export async function getSegmentLeaderboard(segmentId) {
  return runQuery(queries.segmentLeaderboard, { segmentId });
}

export async function getRouteStats() {
  const rows = await runQuery(queries.routeStats);
  return rows[0];
}
