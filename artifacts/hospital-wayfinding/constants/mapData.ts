export interface Room {
  id: string;
  name: string;
  department: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: "room" | "corridor" | "elevator" | "stairs" | "entrance" | "restroom";
  description?: string;
}

export interface Floor {
  id: number;
  name: string;
  label: string;
}

export interface DirectionStep {
  instruction: string;
  distance?: string;
  landmark?: string;
}

export const FLOORS: Floor[] = [
  { id: 0, name: "Ground Floor", label: "G" },
  { id: 1, name: "1st Floor", label: "1" },
  { id: 2, name: "2nd Floor", label: "2" },
  { id: 3, name: "3rd Floor", label: "3" },
];

export const MAP_WIDTH = 760;
export const MAP_HEIGHT = 560;

// Quick-access category shortcuts shown in search
export const QUICK_CATEGORIES = [
  { label: "Emergency", icon: "alert-circle", query: "Emergency" },
  { label: "Pharmacy", icon: "package", query: "Pharmacy" },
  { label: "Cardiology", icon: "heart", query: "Cardiology" },
  { label: "Lab", icon: "activity", query: "Laboratory" },
  { label: "ICU", icon: "thermometer", query: "ICU" },
  { label: "Restrooms", icon: "droplet", query: "Restroom" },
];

export const DEFAULT_ROOMS: Room[] = [
  // ── GROUND FLOOR ──────────────────────────────────────────────
  // Main corridor (horizontal spine)
  { id: "g-corridor-main", name: "Main Corridor", department: "Navigation", floor: 0, x: 160, y: 240, width: 440, height: 40, type: "corridor" },
  // Cross corridors
  { id: "g-corridor-left", name: "West Corridor", department: "Navigation", floor: 0, x: 160, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "g-corridor-right", name: "East Corridor", department: "Navigation", floor: 0, x: 560, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "g-corridor-mid", name: "Central Corridor", department: "Navigation", floor: 0, x: 360, y: 100, width: 40, height: 180, type: "corridor" },

  // Entrance block (south)
  { id: "g-entrance", name: "Main Entrance", department: "Entrance", floor: 0, x: 310, y: 420, width: 140, height: 70, type: "entrance" },
  { id: "g-entrance-corridor", name: "Entrance Hall", department: "Navigation", floor: 0, x: 310, y: 280, width: 140, height: 140, type: "corridor" },

  // Reception / Info
  { id: "g-reception", name: "Reception", department: "Administration", floor: 0, x: 20, y: 240, width: 140, height: 100, type: "room" },
  { id: "g-info", name: "Information Desk", department: "Administration", floor: 0, x: 600, y: 240, width: 140, height: 100, type: "room" },

  // West wing (ground)
  { id: "g-pharmacy", name: "Pharmacy", department: "Pharmacy", floor: 0, x: 20, y: 100, width: 130, height: 90, type: "room" },
  { id: "g-cafe", name: "Cafeteria", department: "Hospitality", floor: 0, x: 20, y: 20, width: 130, height: 70, type: "room" },

  // Central (ground)
  { id: "g-elevator-a", name: "Elevator A", department: "Navigation", floor: 0, x: 360, y: 100, width: 40, height: 40, type: "elevator" },
  { id: "g-stairs", name: "Stairwell", department: "Navigation", floor: 0, x: 410, y: 100, width: 50, height: 80, type: "stairs" },
  { id: "g-radiology", name: "Radiology", department: "Diagnostic Imaging", floor: 0, x: 210, y: 20, width: 140, height: 70, type: "room" },
  { id: "g-lab", name: "Laboratory", department: "Pathology", floor: 0, x: 360, y: 20, width: 130, height: 70, type: "room" },

  // East wing (ground)
  { id: "g-emergency", name: "Emergency", department: "Emergency", floor: 0, x: 600, y: 100, width: 140, height: 130, type: "room" },
  { id: "g-restroom-m", name: "Restroom M", department: "Facilities", floor: 0, x: 600, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "g-restroom-f", name: "Restroom F", department: "Facilities", floor: 0, x: 680, y: 20, width: 60, height: 70, type: "restroom" },

  // ── 1ST FLOOR ─────────────────────────────────────────────────
  { id: "1-corridor-main", name: "Main Corridor", department: "Navigation", floor: 1, x: 160, y: 240, width: 440, height: 40, type: "corridor" },
  { id: "1-corridor-left", name: "West Corridor", department: "Navigation", floor: 1, x: 160, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "1-corridor-right", name: "East Corridor", department: "Navigation", floor: 1, x: 560, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "1-corridor-mid", name: "Central Corridor", department: "Navigation", floor: 1, x: 360, y: 100, width: 40, height: 180, type: "corridor" },

  { id: "1-cardiology", name: "Cardiology", department: "Cardiology", floor: 1, x: 20, y: 20, width: 130, height: 90, type: "room" },
  { id: "1-neurology", name: "Neurology", department: "Neurology", floor: 1, x: 20, y: 120, width: 130, height: 90, type: "room" },
  { id: "1-orthopedics", name: "Orthopedics", department: "Orthopedics", floor: 1, x: 20, y: 240, width: 130, height: 100, type: "room" },
  { id: "1-oncology", name: "Oncology", department: "Oncology", floor: 1, x: 600, y: 20, width: 140, height: 90, type: "room" },
  { id: "1-icu", name: "ICU", department: "Intensive Care", floor: 1, x: 600, y: 120, width: 140, height: 110, type: "room" },
  { id: "1-maternity", name: "Maternity Ward", department: "Maternity", floor: 1, x: 600, y: 240, width: 140, height: 100, type: "room" },
  { id: "1-nurses", name: "Nurses Station", department: "Nursing", floor: 1, x: 210, y: 20, width: 140, height: 70, type: "room" },
  { id: "1-elevator-a", name: "Elevator A", department: "Navigation", floor: 1, x: 360, y: 100, width: 40, height: 40, type: "elevator" },
  { id: "1-stairs", name: "Stairwell", department: "Navigation", floor: 1, x: 410, y: 100, width: 50, height: 80, type: "stairs" },
  { id: "1-restroom-m", name: "Restroom M", department: "Facilities", floor: 1, x: 470, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "1-restroom-f", name: "Restroom F", department: "Facilities", floor: 1, x: 540, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "1-therapy", name: "Physical Therapy", department: "Rehabilitation", floor: 1, x: 210, y: 100, width: 140, height: 80, type: "room" },
  { id: "1-xray", name: "X-Ray Suite", department: "Diagnostic Imaging", floor: 1, x: 360, y: 20, width: 100, height: 70, type: "room" },

  // ── 2ND FLOOR ─────────────────────────────────────────────────
  { id: "2-corridor-main", name: "Main Corridor", department: "Navigation", floor: 2, x: 160, y: 240, width: 440, height: 40, type: "corridor" },
  { id: "2-corridor-left", name: "West Corridor", department: "Navigation", floor: 2, x: 160, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "2-corridor-right", name: "East Corridor", department: "Navigation", floor: 2, x: 560, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "2-corridor-mid", name: "Central Corridor", department: "Navigation", floor: 2, x: 360, y: 100, width: 40, height: 180, type: "corridor" },

  { id: "2-surgery-a", name: "OR Suite A", department: "Surgery", floor: 2, x: 20, y: 20, width: 130, height: 90, type: "room" },
  { id: "2-surgery-b", name: "OR Suite B", department: "Surgery", floor: 2, x: 20, y: 120, width: 130, height: 90, type: "room" },
  { id: "2-recovery", name: "Recovery Room", department: "Post-Anesthesia", floor: 2, x: 20, y: 240, width: 130, height: 100, type: "room" },
  { id: "2-pediatrics", name: "Pediatrics", department: "Pediatrics", floor: 2, x: 600, y: 20, width: 140, height: 90, type: "room" },
  { id: "2-nicu", name: "NICU", department: "Neonatal Care", floor: 2, x: 600, y: 120, width: 140, height: 110, type: "room" },
  { id: "2-consultation", name: "Consultation", department: "Outpatient", floor: 2, x: 600, y: 240, width: 140, height: 100, type: "room" },
  { id: "2-scrub", name: "Scrub Lounge", department: "Surgery", floor: 2, x: 210, y: 20, width: 140, height: 70, type: "room" },
  { id: "2-elevator-a", name: "Elevator A", department: "Navigation", floor: 2, x: 360, y: 100, width: 40, height: 40, type: "elevator" },
  { id: "2-stairs", name: "Stairwell", department: "Navigation", floor: 2, x: 410, y: 100, width: 50, height: 80, type: "stairs" },
  { id: "2-restroom-m", name: "Restroom M", department: "Facilities", floor: 2, x: 470, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "2-restroom-f", name: "Restroom F", department: "Facilities", floor: 2, x: 540, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "2-anesthesia", name: "Anesthesia", department: "Surgery", floor: 2, x: 210, y: 100, width: 140, height: 80, type: "room" },
  { id: "2-wards", name: "Patient Wards", department: "Inpatient", floor: 2, x: 360, y: 20, width: 100, height: 70, type: "room" },

  // ── 3RD FLOOR ─────────────────────────────────────────────────
  { id: "3-corridor-main", name: "Main Corridor", department: "Navigation", floor: 3, x: 160, y: 240, width: 440, height: 40, type: "corridor" },
  { id: "3-corridor-left", name: "West Corridor", department: "Navigation", floor: 3, x: 160, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "3-corridor-right", name: "East Corridor", department: "Navigation", floor: 3, x: 560, y: 100, width: 40, height: 180, type: "corridor" },
  { id: "3-corridor-mid", name: "Central Corridor", department: "Navigation", floor: 3, x: 360, y: 100, width: 40, height: 180, type: "corridor" },

  { id: "3-admin", name: "Administration", department: "Administration", floor: 3, x: 20, y: 20, width: 130, height: 90, type: "room" },
  { id: "3-hr", name: "Human Resources", department: "Administration", floor: 3, x: 20, y: 120, width: 130, height: 90, type: "room" },
  { id: "3-conference", name: "Conference Hall", department: "Administration", floor: 3, x: 20, y: 240, width: 130, height: 100, type: "room" },
  { id: "3-research", name: "Research Lab", department: "Research", floor: 3, x: 600, y: 20, width: 140, height: 90, type: "room" },
  { id: "3-library", name: "Medical Library", department: "Education", floor: 3, x: 600, y: 120, width: 140, height: 110, type: "room" },
  { id: "3-it", name: "IT Department", department: "Technology", floor: 3, x: 600, y: 240, width: 140, height: 100, type: "room" },
  { id: "3-chapel", name: "Chapel & Meditation", department: "Chaplaincy", floor: 3, x: 210, y: 20, width: 140, height: 70, type: "room" },
  { id: "3-elevator-a", name: "Elevator A", department: "Navigation", floor: 3, x: 360, y: 100, width: 40, height: 40, type: "elevator" },
  { id: "3-stairs", name: "Stairwell", department: "Navigation", floor: 3, x: 410, y: 100, width: 50, height: 80, type: "stairs" },
  { id: "3-restroom-m", name: "Restroom M", department: "Facilities", floor: 3, x: 470, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "3-restroom-f", name: "Restroom F", department: "Facilities", floor: 3, x: 540, y: 20, width: 60, height: 70, type: "restroom" },
  { id: "3-training", name: "Training Center", department: "Education", floor: 3, x: 210, y: 100, width: 140, height: 80, type: "room" },
  { id: "3-executive", name: "Executive Offices", department: "Administration", floor: 3, x: 360, y: 20, width: 100, height: 70, type: "room" },
];

export function generateDirections(from: Room | null, to: Room): DirectionStep[] {
  const steps: DirectionStep[] = [];

  const floorName = FLOORS.find(f => f.id === to.floor)?.name ?? `Floor ${to.floor}`;

  if (!from) {
    steps.push({
      instruction: "Start from your current location.",
      landmark: "Note: Enable beacon for automatic location detection",
    });
  } else if (from.floor !== to.floor) {
    const fromFloorName = FLOORS.find(f => f.id === from.floor)?.name ?? `Floor ${from.floor}`;
    const floorDiff = to.floor - from.floor;
    const direction = floorDiff > 0 ? "up" : "down";
    steps.push({
      instruction: `From ${from.name}, walk toward the central corridor.`,
      distance: "~20m",
    });
    steps.push({
      instruction: `Take the elevator or stairwell ${direction} to ${floorName}.`,
      landmark: "Look for lift and stairwell signs overhead",
      distance: `${Math.abs(floorDiff)} floor${Math.abs(floorDiff) > 1 ? "s" : ""}`,
    });
    steps.push({
      instruction: `Exit on ${floorName} and follow the main corridor.`,
      landmark: "Yellow wayfinding lines on the floor",
    });
  } else if (from.id !== to.id) {
    steps.push({
      instruction: `Head from ${from.name} into the main corridor.`,
      distance: "~10m",
    });
  }

  const side = to.x < MAP_WIDTH / 2 ? "west (left) wing" : "east (right) wing";
  const depth = to.y < 150 ? "far end of the north section" : to.y > 380 ? "south section near the entrance" : "central corridor area";

  if (to.type === "elevator") {
    steps.push({
      instruction: `Walk toward the central elevator bank.`,
      landmark: "Elevator call buttons on wall",
      distance: "~15m",
    });
  } else if (to.type === "stairs") {
    steps.push({
      instruction: `Follow the stairwell signs to reach the stairwell.`,
      landmark: "Green fire-exit stairwell sign",
      distance: "~15m",
    });
  } else if (to.type === "restroom") {
    steps.push({
      instruction: `Follow the restroom symbol signs on the ceiling.`,
      landmark: "Blue/white restroom symbol",
      distance: "~20m",
    });
  } else {
    steps.push({
      instruction: `Head toward the ${depth}, in the ${side}.`,
      distance: "~30m",
    });
    steps.push({
      instruction: `Look for the "${to.department}" department sign.`,
      landmark: `Large sign reading "${to.department}"`,
    });
  }

  steps.push({
    instruction: `You have arrived at ${to.name}.`,
    landmark: to.description || `${to.type === "room" ? "Room" : to.type} — ${to.department}`,
  });

  return steps;
}

export function estimateTime(steps: DirectionStep[]): string {
  const totalDistanceM = steps.reduce((acc, s) => {
    if (!s.distance) return acc;
    const match = s.distance.match(/(\d+)/);
    return match ? acc + parseInt(match[1]) : acc;
  }, 0);
  const minutes = Math.max(1, Math.round(totalDistanceM / 50));
  return `~${minutes} min walk`;
}
