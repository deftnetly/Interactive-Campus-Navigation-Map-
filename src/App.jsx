import { useMemo, useState } from "react";

const locations = [
  {
    id: "gate1",
    name: "Gate 1",
    shortName: "Gate 1",
    type: "Entrance",
    marker: "G1",
    x: 122,
    y: 1125,
    node: "gate1",
    details: "Main entrance near the west side of Manila South Road.",
  },
  {
    id: "gate2",
    name: "Gate 2",
    shortName: "Gate 2",
    type: "Entrance",
    marker: "G2",
    x: 285,
    y: 1125,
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
    y: 1125,
    node: "gate3",
    details: "East entrance closest to the campus canteen.",
  },
  {
    id: "sr1",
    name: "SR 1",
    shortName: "SR 1",
    type: "Building 1",
    marker: "1",
    x: 295,
    y: 890,
    label: "Building 1",
    labelX: 345,
    labelY: 900,
    labelClass: "white-map-label",
    node: "sr1",
    details: "Building 1, located near Gate 2 and the south parking area.",
    floors: [
      {
        name: "Ground Floor",
        places: ["Admission Office", "Dean's Office", "Student Financial Services", "Registrar's Office"],
      },
      {
        name: "4th Floor",
        places: ["College of Criminal Justice Laboratories"],
      },
      {
        name: "5th Floor",
        places: ["Kitchen Laboratories"],
      },
    ],
  },
  {
    id: "canteen",
    name: "Campus Canteen",
    shortName: "Canteen",
    type: "Dining",
    marker: "2",
    x: 826,
    y: 900,
    label: "Campus\n Canteen",
    labelX: 790,
    labelY: 955,
    labelClass: "white-map-label",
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
    y: 744,
    label: "Covered Court",
    labelX: 375,
    labelY: 792,
    labelClass: "white-map-label",
    node: "court",
    details: "Covered court in the middle of campus.",
  },
  {
    id: "sr2",
    name: "SR 2",
    shortName: "SR 2",
    type: "Building 2",
    marker: "4",
    x: 670,
    y: 625,
    label: "SR 2 (Building 2)",
    labelX: 710,
    labelY: 633,
    labelClass: "white-map-label",
    node: "sr2",
    details: "Building 2, connected to the middle campus walkway.",
    floors: [
      {
        name: "Ground Floor",
        places: ["Learning Resource Center", "Physical Therapy Laboratories"],
      },
      {
        name: "2nd and 3rd Floors",
        places: ["Nursing Laboratories"],
      },
      {
        name: "4th Floor",
        places: ["Pharmacy Laboratories"],
      },
      {
        name: "5th Floor",
        places: ["Medical Laboratory Science Laboratories"],
      },
    ],
  },
  {
    id: "sr3",
    name: "SR 3",
    shortName: "SR 3",
    type: "Building 3",
    marker: "5",
    x: 455,
    y: 405,
    label: "SR 3 (Building 3)",
    labelX: 500,
    labelY: 413,
    labelClass: "white-map-label",
    node: "sr3",
    details: "Building 3, north of the covered court.",
    floors: [
      {
        name: "Ground Floor",
        places: [
          "Auditorium Hall",
          "Office of the Co-Curricular Affairs",
          "Center for Guidance Services",
          "Student Discipline Office",
          "Health and Wellness Center",
        ],
      },
      {
        name: "2nd Floor",
        places: ["Computer Laboratories"],
      },
    ],
  },
  {
    id: "sr4",
    name: "SR 4",
    shortName: "SR 4",
    type: "Building 4",
    marker: "6",
    x: 830,
    y: 175,
    label: "SR4\n(Building 4)",
    labelX: 830,
    labelY: 232,
    labelAnchor: "middle",
    labelClass: "white-map-label compact-map-label",
    node: "sr4",
    details: "Building 4, located at the northeast side of campus.",
    floors: [
      {
        name: "Ground Floor",
        places: ["Accreditation Room", "Learning Resource Center"],
      },
    ],
  },
  {
    id: "parkingNorth",
    name: "North Parking Area",
    shortName: "North Parking",
    type: "Parking",
    marker: "P",
    x: 440,
    y: 150,
    label: "North Parking",
    labelX: 378,
    labelY: 200,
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
    y: 995,
    label: "South Parking",
    labelX: 460,
    labelY: 1045,
    node: "parkingSouth",
    details: "Parking area near SR 1 and Gate 2.",
  },
];

const graphNodes = {
  // --- VISUAL PINS (Snapped exactly to your map markers) ---
  gate1: { x: 122, y: 1125 },
  gate2: { x: 285, y: 1125 },
  sr1: { x: 295, y: 890 },
  parkingSouth: { x: 515, y: 995 },
  canteen: { x: 826, y: 900 },
  court: { x: 430, y: 744 },
  sr2: { x: 670, y: 625 },
  sr3: { x: 455, y: 405 },
  parkingNorth: { x: 440, y: 150 },
  sr4: { x: 830, y: 175 },

  // --- STRUCTURAL WALKWAY HUBS (The invisible grid for 90° lines) ---
  // Left Vertical Spine (x: 120)
  leftSouth: { x: 120, y: 1040 },
  leftCourt: { x: 120, y: 744 },
  leftMiddle: { x: 120, y: 625 },
  leftNorth: { x: 120, y: 413 },
  leftTopBelow: { x: 120, y: 232 },
  leftTop: { x: 120, y: 150 },

  // Gate 2 Hubs (Updated for your new red corner!)
  gate2Hub: { x: 285, y: 1040 },

  // Right Vertical Spine (Updated for your new red corner!)
  rightSouthHub: { x: 720, y: 995 }, // New 90° corner node
  rightCanteen: { x: 720, y: 900 },
  rightMiddle: { x: 720, y: 625 },
  rightTop: { x: 720, y: 232 },
};

const graphEdges = [
  // --- GATE 2 MAIN ENTRANCE SYSTEM ---
 ["gate2", "gate2Hub"],           // Straight up from Gate 2
  ["gate2Hub", "sr1"],             // Connects to Building 1
  ["gate2Hub", "leftSouth"],       // Connects left to the main spine
  ["gate2Hub", "parkingSouth"],    // Connects straight over to South Parking

  // --- LEFT WALKWAY SPINE ---
  ["gate1", "leftSouth"],
  ["leftSouth", "leftCourt"],
  ["leftCourt", "leftMiddle"],
  ["leftMiddle", "leftNorth"],
  ["leftNorth", "leftTopBelow"],
  ["leftTopBelow", "leftTop"],

  // --- HORIZONTAL CONNECTIONS FROM LEFT SPINE ---
  ["leftCourt", "court"],          // Straight into Covered Court
  ["leftNorth", "sr3"],            // Straight into SR3
  ["leftTop", "parkingNorth"],     // Straight into North Parking

  // --- RIGHT WALKWAY SPINE ---
  ["parkingSouth", "rightSouthHub"], 
  ["rightSouthHub", "rightCanteen"], 
  ["rightCanteen", "canteen"],
  ["rightCanteen", "rightMiddle"],
  ["rightMiddle", "sr2"],          // Right spine connects into SR2


  // --- TOP CROSS-CAMPUS BRIDGE ---
  ["leftTopBelow", "rightTop"],    // Connects the left and right spines across the top!
  ["rightTop", "sr4"],             // Enters Building 4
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

function ParkingLines({ x, y, count, gap, vertical = true, length = 70 }) {
  return (
    <g className="parking-lines">
      {Array.from({ length: count }).map((_, index) => (
        <line
          key={`${x}-${y}-${index}`}
          x1={vertical ? x + index * gap : x}
          y1={vertical ? y : y + index * gap}
          x2={vertical ? x + index * gap : x + length}
          y2={vertical ? y + length : y + index * gap}
        />
      ))}
    </g>
  );
}

function CampusMap({ selectedId, routePoints, startId, destinationId, onSelect }) {
  const routeString = routePoints.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div className="map-shell" aria-label="Interactive campus map">
      <svg viewBox="0 -5 1000 1250" role="img" aria-labelledby="map-title map-desc">
        <title id="map-title">OLFU campus navigation map</title>
        <desc id="map-desc">Click campus markers to see details and set a destination.</desc>

        <rect className="campus-bg" x="10" y="10" width="980" height="1215" rx="26" />
        <rect className="lawn lawn-left" x="22" y="75" width="70" height="1097" rx="26" />
        <rect className="lawn lawn-right" x="910" y="60" width="70" height="1114" rx="26" />
        <rect className="lawn" x="630" y="650" width="235" height="150" rx="10" />
        <rect className="lawn" x="300" y="632" width="265" height="50" rx="8" />

        <path className="road" d="M58 1135 L945 1135" />

        <path className="lane" d="M155 1135 L910 1135" />


        <rect className="parking" x="195" y="55" width="485" height="265" rx="4" />
 
        <ParkingLines x={240} y={58} count={8} gap={56} />
        <ParkingLines x={240} y={250} count={8} gap={56} />

        <rect className="parking south-parking" x="405" y="970" width="225" height="120" rx="4" />
   
        <ParkingLines x={435} y={970} count={6} gap={33} length={48} />
        <ParkingLines x={435} y={1043} count={6} gap={33} length={48} />

        <path className="building building-large" d="M210 845 H625 V945 H335 V995 H210 Z" />
        <rect className="building" x="745" y="55" width="155" height="270" rx="3" />
        <rect className="building" x="255" y="350" width="540" height="135" rx="3" />
        <path className="building" d="M235 535 H875 V690 H620 V625 H235 Z" />
        <rect className="court" x="290" y="690" width="285" height="135" rx="3" />
        <rect className="canteen" x="750" y="805" width="150" height="220" rx="3" />
        
        <g className="steps">
          <rect x="228" y="995" width="90" height="12" />
          <rect x="234" y="1012" width="80" height="9" />
          <rect x="610" y="625" width="10" height="64" />
          <rect x="595" y="628" width="9" height="58" />
          <rect x="240" y="390" width="12" height="72" />
          <rect x="225" y="395" width="9" height="62" />
          <rect x="728" y="180" width="12" height="72" />
          <rect x="716" y="185" width="9" height="62" />
          <rect x="735" y="865" width="12" height="72" />
          <rect x="720" y="870" width="9" height="62" />
        </g>


        {/* TREES EDIT */}
       
        <Tree x={945} y={100} />
        <Tree x={938} y={245} />
        <Tree x={935} y={335} size={14} />
        <Tree x={938} y={495} />
        <Tree x={936} y={690} size={11} />
        <Tree x={935} y={855} size={12} />
        <Tree x={933} y={945} size={13} />
        <Tree x={939} y={1035} size={14} />
        
        <Tree x={255} y={650} size={15}/>

        <Tree x={63} y={85} />
        <Tree x={70} y={175} size={13} />
        <Tree x={55} y={275} />
        <Tree x={65} y={440} size={12} />
        <Tree x={60} y={555} size={14} />
        <Tree x={60} y={725} size={11} />
        <Tree x={60} y={835} size={13} />
        <Tree x={65} y={925} size={12} />
        <Tree x={60} y={1055} size={14} />
  

        <g className="gates">
          <rect x="80" y="1152" width="88" height="28" rx="3" />
          <rect x="238" y="1152" width="92" height="28" rx="3" />
          <rect x="650" y="1152" width="92" height="28" rx="3" />
          <text x="122" y="1171" textAnchor="middle">Gate 1</text>
          <text x="284" y="1171" textAnchor="middle">Gate 2</text>
          <text x="696" y="1171" textAnchor="middle">Gate 3</text>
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
              {location.label && (
                <text
                  className={`marker-label ${location.labelClass || ""}`}
                  x={location.labelX ?? location.x + 40}
                  y={location.labelY ?? location.y + 6}
                  textAnchor={location.labelAnchor || "start"}
                >
                  {location.label.split("\n").map((line, index) => (
                    <tspan
                      key={`${location.id}-${line}`}
                      x={location.labelX ?? location.x + 40}
                      dy={index === 0 ? 0 : 22}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function FloorDetails({ floors }) {
  if (!floors?.length) return null;

  return (
    <div className="floor-details">
      {floors.map((floor) => (
        <section key={floor.name}>
          <h3>{floor.name}</h3>
          <ul>
            {floor.places.map((place) => (
              <li key={place}>{place}</li>
            ))}
          </ul>
        </section>
      ))}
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
  const hasRouteSelection = Boolean(
    start && destination && graphNodes[start.node] && graphNodes[destination.node]
  );
  const route = useMemo(() => {
    if (!hasRouteSelection) return [];
    return findRoute(start.node, destination.node);
  }, [hasRouteSelection, start, destination]);
  const routePoints = isTrackingActive && hasRouteSelection ? route.map((node) => graphNodes[node]).filter(Boolean) : [];

  const destinationOptions = locations;
  const buildingSummaries = locations.filter((location) => location.floors?.length);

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
      <header className="campus-header">
        <img src="/OLFU_official_logo.png" alt="Our Lady of Fatima University logo" />
        <div>
          <p>Our Lady of Fatima University</p>
          <h1>Campus Navigation</h1>
        </div>
      </header>

      <section className="control-panel" aria-label="Campus navigation controls">
        <div>
          <p className="eyebrow">Campus Navigation</p>
          <h2>OLFU Basic Campus Map</h2>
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

      <aside className="building-summary" aria-label="Building information summary">
        <div>
          <p className="eyebrow">Building Guide</p>
          <h2>Campus Offices and Laboratories</h2>
        </div>
        {buildingSummaries.map((building) => (
          <article key={building.id} className="summary-building">
            <h3>{building.name} <span>({building.type})</span></h3>
            <FloorDetails floors={building.floors} />
          </article>
        ))}
      </aside>
    </main>
  );
}

export default App;
