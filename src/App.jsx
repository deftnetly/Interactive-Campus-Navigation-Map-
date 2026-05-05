import { useMemo, useState } from "react";

const locations = [
  {
    id: "gate1",
    name: "Gate 1",
    shortName: "Gate 1",
    type: "Entrance",
    marker: "G1",
    x: 92,
    y: 1135,
    node: "gate1",
    details: "Main entrance near the west side of Manila South Road.",
  },
  {
    id: "gate2",
    name: "Gate 2",
    shortName: "Gate 2",
    type: "Entrance",
    marker: "G2",
    x: 385,
    y: 1135,
    node: "gate2",
    details: "Central entrance with quick access to SR 1 and the south parking area.",
  },
  {
    id: "gate3",
    name: "Gate 3",
    shortName: "Gate 3",
    type: "Entrance",
    marker: "G3",
    x: 695,
    y: 1135,
    node: "gate3",
    details: "East entrance closest to the campus canteen.",
  },
  {
    id: "sr1",
    name: "SR 1",
    shortName: "SR 1",
    type: "Building 1",
    marker: "1",
    x: 330,
    y: 910,
    node: "sr1",
    details: "Building 1, located near Gate 2 and the south parking area.",
  },
  {
    id: "canteen",
    name: "Campus Canteen",
    shortName: "Canteen",
    type: "Dining",
    marker: "2",
    x: 795,
    y: 915,
    node: "canteen",
    details: "Campus dining area beside the right-side walkway.",
  },
  {
    id: "court",
    name: "Campus Covered Court",
    shortName: "Covered Court",
    type: "Activity Area",
    marker: "3",
    x: 430,
    y: 715,
    node: "court",
    details: "Covered court in the middle of campus.",
  },
  {
    id: "sr2",
    name: "SR 2",
    shortName: "SR 2",
    type: "Building 2",
    marker: "4",
    x: 690,
    y: 575,
    node: "sr2",
    details: "Building 2, connected to the middle campus walkway.",
  },
  {
    id: "sr3",
    name: "SR 3",
    shortName: "SR 3",
    type: "Building 3",
    marker: "5",
    x: 455,
    y: 405,
    node: "sr3",
    details: "Building 3, north of the covered court.",
  },
  {
    id: "sr4",
    name: "SR 4",
    shortName: "SR 4",
    type: "Building 4",
    marker: "6",
    x: 790,
    y: 135,
    node: "sr4",
    details: "Building 4, located at the northeast side of campus.",
  },
  {
    id: "parkingNorth",
    name: "North Parking Area",
    shortName: "North Parking",
    type: "Parking",
    marker: "P",
    x: 390,
    y: 190,
    node: "parkingNorth",
    details: "Large parking area near SR 3 and SR 4.",
  },
  {
    id: "parkingSouth",
    name: "South Parking Area",
    shortName: "South Parking",
    type: "Parking",
    marker: "P",
    x: 515,
    y: 1015,
    node: "parkingSouth",
    details: "Parking area near SR 1 and Gate 2.",
  },
];

const graphNodes = {
  gate1: { x: 92, y: 1135 },
  gate2: { x: 385, y: 1135 },
  gate3: { x: 695, y: 1135 },
  bottomWest: { x: 210, y: 1135 },
  bottomMid: { x: 540, y: 1135 },
  southHall: { x: 385, y: 980 },
  leftSouth: { x: 120, y: 980 },
  leftCourt: { x: 120, y: 675 },
  leftMiddle: { x: 120, y: 510 },
  leftNorth: { x: 120, y: 330 },
  leftTop: { x: 120, y: 115 },
  rightMiddle: { x: 835, y: 510 },
  rightCourt: { x: 835, y: 700 },
  rightTop: { x: 835, y: 342 },
  sr1: { x: 300, y: 975 },
  parkingSouth: { x: 535, y: 1060 },
  canteen: { x: 825, y: 1100 },
  court: { x: 430, y: 675 },
  sr2: { x: 590, y: 700 },
  sr3: { x: 585, y: 510 },
  parkingNorth: { x: 395, y: 330 },
  sr4: { x: 790, y: 342 },
};

const graphEdges = [
  ["gate1", "bottomWest"],
  ["bottomWest", "gate2"],
  ["gate2", "bottomMid"],
  ["bottomMid", "gate3"],
  ["gate2", "southHall"],
  ["gate1", "leftSouth"],
  ["leftSouth", "leftCourt"],
  ["leftCourt", "leftMiddle"],
  ["leftMiddle", "leftNorth"],
  ["leftNorth", "leftTop"],
  ["southHall", "sr1"],
  ["leftSouth", "sr1"],
  ["gate2", "parkingSouth"],
  ["bottomMid", "parkingSouth"],
  ["gate3", "canteen"],
  ["canteen", "rightCourt"],
  ["leftCourt", "court"],
  ["leftMiddle", "sr3"],
  ["sr3", "rightMiddle"],
  ["rightMiddle", "rightCourt"],
  ["rightCourt", "sr2"],
  ["rightMiddle", "rightTop"],
  ["rightTop", "sr4"],
  ["sr3", "parkingNorth"],
  ["leftNorth", "parkingNorth"],
  ["leftTop", "parkingNorth"],
];

const locationById = Object.fromEntries(locations.map((location) => [location.id, location]));
const defaultRoute = {
  startId: "",
  destinationId: "",
  selectedId: "",
};

function distanceBetween(a, b) {
  const from = graphNodes[a];
  const to = graphNodes[b];
  return Math.hypot(from.x - to.x, from.y - to.y);
}

function buildGraph() {
  return graphEdges.reduce((graph, [from, to]) => {
    const weight = distanceBetween(from, to);
    graph[from] = [...(graph[from] || []), { node: to, weight }];
    graph[to] = [...(graph[to] || []), { node: from, weight }];
    return graph;
  }, {});
}

function findRoute(startNode, endNode) {
  const graph = buildGraph();
  const distances = Object.fromEntries(Object.keys(graphNodes).map((node) => [node, Infinity]));
  const previous = {};
  const unvisited = new Set(Object.keys(graphNodes));
  distances[startNode] = 0;

  while (unvisited.size > 0) {
    const current = [...unvisited].sort((a, b) => distances[a] - distances[b])[0];
    if (current === endNode || distances[current] === Infinity) break;

    unvisited.delete(current);
    for (const edge of graph[current] || []) {
      const nextDistance = distances[current] + edge.weight;
      if (nextDistance < distances[edge.node]) {
        distances[edge.node] = nextDistance;
        previous[edge.node] = current;
      }
    }
  }

  const path = [];
  let current = endNode;
  while (current) {
    path.unshift(current);
    current = previous[current];
  }

  return path[0] === startNode ? path : [startNode, endNode];
}

function Tree({ x, y, size = 15 }) {
  return (
    <g className="tree">
      <line x1={x} y1={y + size * 0.65} x2={x} y2={y + size * 1.35} />
      <circle cx={x} cy={y} r={size} />
      <circle cx={x - size * 0.45} cy={y + size * 0.25} r={size * 0.7} />
      <circle cx={x + size * 0.45} cy={y + size * 0.2} r={size * 0.68} />
    </g>
  );
}

function ParkingLines({ x, y, count, gap, vertical = true }) {
  return (
    <g className="parking-lines">
      {Array.from({ length: count }).map((_, index) => (
        <line
          key={`${x}-${y}-${index}`}
          x1={vertical ? x + index * gap : x}
          y1={vertical ? y : y + index * gap}
          x2={vertical ? x + index * gap : x + 70}
          y2={vertical ? y + 70 : y + index * gap}
        />
      ))}
    </g>
  );
}

function CampusMap({ selectedId, routePoints, startId, destinationId, onSelect }) {
  const routeString = routePoints.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div className="map-shell" aria-label="Interactive campus map">
      <svg viewBox="0 0 1000 1250" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">OLFU campus navigation map</title>
        <desc id="map-desc">Click campus markers to see details and set a destination.</desc>

        <rect className="campus-bg" x="10" y="10" width="980" height="1215" rx="26" />
        <rect className="lawn lawn-left" x="52" y="75" width="70" height="1110" rx="26" />
        <rect className="lawn lawn-right" x="905" y="80" width="55" height="940" rx="22" />
        <rect className="lawn" x="630" y="650" width="235" height="75" rx="10" />
        <rect className="lawn" x="290" y="505" width="160" height="24" rx="8" />
        <rect className="lawn" x="640" y="505" width="130" height="24" rx="8" />

        <path
          className="road"
          d="M88 1135 L88 1005 C88 960 120 945 120 900 L120 730 L120 430 C120 375 190 380 190 330 L190 320 L680 320 L680 45"
        />
        <path className="road" d="M88 1135 L925 1135" />
        <path className="road road-right" d="M790 1125 L790 785 C790 725 835 735 835 690 L835 630" />

        <path className="lane" d="M88 1120 L88 1015 C88 980 105 965 112 940" />
        <path className="lane" d="M120 880 L120 470" />
        <path className="lane" d="M190 330 L650 330" />
        <path className="lane" d="M155 1135 L870 1135" />
        <path className="lane" d="M790 1090 L790 800 C790 760 820 760 820 710" />

        <g className="road-arrows">
          <path d="M150 870 l14 -35 l14 35 h-11 v60 h-7 v-60z" />
          <path d="M150 710 l14 -35 l14 35 h-11 v60 h-7 v-60z" />
          <path d="M150 545 l14 -35 l14 35 h-11 v60 h-7 v-60z" />
          <path d="M110 970 c-30 20 -40 48 -35 77 l-14 -18 l-10 33 l34 -8 l-17 -10 c-1 -25 13 -47 40 -61z" />
        </g>

        <g className="crosswalk">
          {Array.from({ length: 6 }).map((_, index) => (
            <rect key={index} x={110 + index * 18} y="790" width="9" height="55" rx="3" />
          ))}
        </g>

        <rect className="parking" x="195" y="55" width="485" height="265" rx="4" />
        <text className="parking-label" x="438" y="190" textAnchor="middle">
          Parking Area
        </text>
        <ParkingLines x={250} y={58} count={10} gap={52} />
        <ParkingLines x={260} y={260} count={7} gap={56} />

        <rect className="parking south-parking" x="390" y="1000" width="245" height="140" rx="4" />
        <text className="parking-label small" x="512" y="1078" textAnchor="middle">
          Parking Area
        </text>
        <ParkingLines x={425} y={1020} count={6} gap={36} />
        <ParkingLines x={425} y={1100} count={6} gap={36} />

        <rect className="building building-large" x="210" y="845" width="420" height="115" rx="3" />
        <path className="building building-large" d="M210 845 h-125 v130 h125 v-130z" />
        <rect className="building" x="745" y="55" width="175" height="275" rx="3" />
        <rect className="building" x="255" y="350" width="540" height="135" rx="3" />
        <rect className="building" x="235" y="535" width="640" height="155" rx="3" />
        <path className="building" d="M875 535 v155 h-215 v-55 h-420 v-100z" />
        <rect className="court" x="300" y="690" width="295" height="160" rx="3" />
        <rect className="canteen" x="750" y="805" width="150" height="295" rx="3" />

        <g className="steps">
          <rect x="248" y="970" width="110" height="12" />
          <rect x="252" y="982" width="102" height="9" />
          <rect x="425" y="850" width="95" height="12" />
          <rect x="430" y="862" width="85" height="9" />
          <rect x="535" y="690" width="95" height="12" />
          <rect x="540" y="702" width="85" height="9" />
          <rect x="540" y="485" width="95" height="12" />
          <rect x="545" y="497" width="85" height="9" />
          <rect x="785" y="330" width="62" height="12" />
          <rect x="790" y="342" width="52" height="9" />
          <rect x="815" y="1100" width="75" height="12" />
          <rect x="820" y="1112" width="65" height="9" />
        </g>

        <g className="shrubs">
          {[302, 342, 392, 440].map((x) => (
            <circle key={`shrub-a-${x}`} cx={x} cy="508" r="9" />
          ))}
          {[680, 718, 756].map((x) => (
            <circle key={`shrub-b-${x}`} cx={x} cy="508" r="9" />
          ))}
          {[425, 447, 505, 522, 575, 602].map((x) => (
            <circle key={`shrub-c-${x}`} cx={x} cy="1030" r="10" />
          ))}
          {[690, 820, 372, 610].map((x, index) => (
            <circle key={`shrub-d-${x}`} cx={x} cy={725 + index * 5} r="10" />
          ))}
        </g>

        <Tree x={85} y={85} />
        <Tree x={85} y={175} size={13} />
        <Tree x={80} y={275} />
        <Tree x={70} y={440} size={12} />
        <Tree x={930} y={100} />
        <Tree x={935} y={245} />
        <Tree x={928} y={335} size={14} />
        <Tree x={932} y={495} />
        <Tree x={928} y={690} size={15} />
        <Tree x={930} y={855} size={14} />
        <Tree x={930} y={945} size={14} />
        <Tree x={930} y={1035} size={14} />
        <Tree x={255} y={730} />
        <Tree x={260} y={805} size={14} />
        <Tree x={610} y={760} size={12} />
        <Tree x={710} y={830} size={14} />
        <Tree x={160} y={960} size={15} />
        <Tree x={40} y={1075} size={11} />
        <Tree x={710} y={1090} size={14} />

        <g className="gates">
          <rect x="50" y="1152" width="88" height="28" rx="3" />
          <rect x="338" y="1152" width="92" height="28" rx="3" />
          <rect x="650" y="1152" width="92" height="28" rx="3" />
          <text x="94" y="1171" textAnchor="middle">Gate 1</text>
          <text x="384" y="1171" textAnchor="middle">Gate 2</text>
          <text x="696" y="1171" textAnchor="middle">Gate 3</text>
          {[57, 66, 75, 84, 93, 102, 111, 120, 129, 345, 354, 363, 372, 381, 390, 399, 408, 417, 657, 666, 675, 684, 693, 702, 711, 720, 729].map((x) => (
            <line key={`gate-line-${x}`} x1={x} y1="1180" x2={x} y2="1205" />
          ))}
        </g>

        {routePoints.length > 1 && (
          <g className="route-layer" aria-hidden="true">
            <polyline className="route-shadow" points={routeString} />
            <polyline className="route-line" points={routeString} />
            {routePoints.map((point, index) => (
              <circle key={`${point.x}-${point.y}-${index}`} className="route-node" cx={point.x} cy={point.y} r={index === 0 || index === routePoints.length - 1 ? 9 : 6} />
            ))}
          </g>
        )}

        <text className="road-name" x="500" y="1215" textAnchor="middle">
          Manila South Road
        </text>

        {locations.map((location) => {
          const isSelected = location.id === selectedId;
          const isStart = location.id === startId;
          const isDestination = location.id === destinationId;
          return (
            <g
              key={location.id}
              className={`marker ${isSelected ? "is-selected" : ""} ${isStart ? "is-start" : ""} ${isDestination ? "is-destination" : ""}`}
              role="button"
              tabIndex="0"
              aria-label={`${location.name}, ${location.type}`}
              onClick={() => onSelect(location.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onSelect(location.id);
              }}
            >
              <circle cx={location.x} cy={location.y} r="27" />
              <text x={location.x} y={location.y + 9} textAnchor="middle">
                {location.marker}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function App() {
  const [startId, setStartId] = useState(defaultRoute.startId);
  const [destinationId, setDestinationId] = useState(defaultRoute.destinationId);
  const [selectedId, setSelectedId] = useState(defaultRoute.selectedId);
  const [isTrackingActive, setIsTrackingActive] = useState(true);

  const start = locationById[startId];
  const destination = locationById[destinationId];
  const selected = locationById[selectedId];
  const hasRouteSelection = Boolean(start && destination);

  const route = useMemo(() => {
    if (!hasRouteSelection) return [];
    return findRoute(start.node, destination.node);
  }, [hasRouteSelection, start, destination]);
  const routePoints = isTrackingActive && hasRouteSelection ? route.map((node) => graphNodes[node]) : [];

  const destinationOptions = locations;

  function selectLocation(id) {
    setSelectedId(id);
    setDestinationId(id);
    setIsTrackingActive(true);
  }

  function swapRoute() {
    if (!hasRouteSelection) return;
    setStartId(destinationId);
    setDestinationId(startId);
    setSelectedId(startId);
    setIsTrackingActive(true);
  }

  function resetRoute() {
    setStartId(defaultRoute.startId);
    setDestinationId(defaultRoute.destinationId);
    setSelectedId(defaultRoute.selectedId);
    setIsTrackingActive(false);
  }

  return (
    <main className="app">
      <section className="control-panel" aria-label="Campus navigation controls">
        <div>
          <p className="eyebrow">Campus Navigation</p>
          <h1>OLFU Basic Campus Map</h1>
          <p className="intro">Choose a start point and destination, or tap a marker on the map to update your route.</p>
        </div>

        <div className="route-form">
          <label>
            Start
            <select value={startId} onChange={(event) => {
              setStartId(event.target.value);
              setIsTrackingActive(true);
            }}>
              <option value="">Select start</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.shortName}
                </option>
              ))}
            </select>
          </label>

          <label>
            Destination
            <select value={destinationId} onChange={(event) => {
              setDestinationId(event.target.value);
              setSelectedId(event.target.value);
              setIsTrackingActive(true);
            }}>
              <option value="">Select destination</option>
              {destinationOptions.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>

          <button className="secondary-button" type="button" onClick={swapRoute} disabled={!hasRouteSelection}>
            Swap route
          </button>
        </div>

        <div className="route-summary">
          <div>
            <span>From</span>
            <strong>{start?.name || "None"}</strong>
          </div>
          <div>
            <span>To</span>
            <strong>{destination?.name || "None"}</strong>
          </div>
        </div>

        <div className="details-card">
          {selected ? (
            <>
              <div>
                <span className="details-type">{selected.type}</span>
                <h2>{selected.name}</h2>
              </div>
              <p>{selected.details}</p>
            </>
          ) : (
            <>
              <div>
                <span className="details-type">No Location</span>
                <h2>Nothing selected</h2>
              </div>
              <p>Select a start and destination, or tap a marker on the map.</p>
            </>
          )}
          <div className="details-actions">
            <button type="button" onClick={() => {
              if (!selected) return;
              setStartId(selected.id);
              setIsTrackingActive(true);
            }} disabled={!selected}>
              Set as start
            </button>
            <button type="button" onClick={() => {
              if (!selected) return;
              setDestinationId(selected.id);
              setIsTrackingActive(true);
            }} disabled={!selected}>
              Set as destination
            </button>
            <button className="reset-button" type="button" onClick={resetRoute}>
              Reset
            </button>
          </div>
        </div>
      </section>

      <CampusMap
        selectedId={selectedId}
        routePoints={routePoints}
        startId={startId}
        destinationId={destinationId}
        onSelect={selectLocation}
      />
    </main>
  );
}

export default App;
