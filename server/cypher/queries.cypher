// 1) Multi-hop recommendation: me -> followed rider -> ridden route -> segment -> candidate route
MATCH (me:Rider {id: $riderId})-[:FOLLOWS]->(friend:Rider)-[:RODE]->(friendRoute:Route)-[:HAS_SEGMENT]->(segment:Segment)<-[:HAS_SEGMENT]-(recommended:Route)
WHERE NOT (me)-[:RODE]->(recommended)
WITH recommended, count(DISTINCT segment) AS sharedSegments, collect(DISTINCT friend.name) AS followedRiders
RETURN recommended.name, sharedSegments, followedRiders[0..3]
ORDER BY sharedSegments DESC
LIMIT 6;

// 2) Segment leaderboard: one segment connected to many riders through ACHIEVED
MATCH (segment:Segment {id: $segmentId})<-[achievement:ACHIEVED]-(rider:Rider)
RETURN rider.name, achievement.timeSeconds, achievement.date
ORDER BY achievement.timeSeconds ASC
LIMIT 10;

// 3) Route overlap: find routes sharing at least two segments.
MATCH (a:Route)-[:HAS_SEGMENT]->(segment:Segment)<-[:HAS_SEGMENT]-(b:Route)
WHERE a.id < b.id
WITH a, b, count(DISTINCT segment) AS sharedSegments
WHERE sharedSegments >= 2
RETURN a.name, b.name, sharedSegments
ORDER BY sharedSegments DESC;
