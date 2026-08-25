export default function HowItWorks() {
  return <div className="page"><section className="page-heading"><div><div className="eyebrow">The architecture</div><h1>Why a graph?</h1><p>ClimbConnect recommends routes by walking relationships across riders, rides and segments—not by matching isolated rows.</p></div></section>
    <div className="why-grid">
      <article><span>01</span><h3>Follow the rider</h3><p>Start at the selected rider and traverse <code>FOLLOWS</code> edges to people in their network.</p></article>
      <article><span>02</span><h3>Find their roads</h3><p>Walk from followed riders to <code>RODE</code> routes, then into the <code>HAS_SEGMENT</code> climbs and sprints.</p></article>
      <article><span>03</span><h3>Recommend by overlap</h3><p>Traverse back from shared segments to routes the rider has not completed and rank by overlap.</p></article>
    </div>
    <div className="diagram-card"><img src="/graph-model.svg" alt="ClimbConnect graph model diagram" /><div><div className="eyebrow">Multi-hop query</div><h2>One question, one traversal</h2><p>“Which routes are connected to climbs ridden by people I follow, but I haven't ridden yet?”</p><pre>{`MATCH (me:Rider)-[:FOLLOWS]->(friend:Rider)
  -[:RODE]->(friendRoute:Route)
  -[:HAS_SEGMENT]->(segment:Segment)
  <-[:HAS_SEGMENT]-(recommended:Route)
WHERE NOT (me)-[:RODE]->(recommended)
RETURN recommended, count(DISTINCT segment)`}</pre></div></div>
  </div>;
}
