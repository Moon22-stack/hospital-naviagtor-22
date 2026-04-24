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

export interface PathNode {
  id: string;
  x: number;
  y: number;
  connections: string[];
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

export const MAP_WIDTH = 800;
export const MAP_HEIGHT = 600;

export const DEFAULT_ROOMS: Room[] = [
  // Ground Floor
  { id: "g-entrance", name: "Main Entrance", department: "Entrance", floor: 0, x: 340, y: 520, width: 120, height: 60, type: "entrance" },
  { id: "g-reception", name: "Reception", department: "Administration", floor: 0, x: 300, y: 420, width: 200, height: 80, type: "room" },
  { id: "g-emergency", name: "Emergency", department: "Emergency", floor: 0, x: 620, y: 400, width: 160, height: 120, type: "room" },
  { id: "g-pharmacy", name: "Pharmacy", department: "Pharmacy", floor: 0, x: 80, y: 400, width: 160, height: 80, type: "room" },
  { id: "g-cafe", name: "Cafeteria", department: "Hospitality", floor: 0, x: 80, y: 280, width: 160, height: 100, type: "room" },
  { id: "g-elevator-a", name: "Elevator A", department: "Navigation", floor: 0, x: 340, y: 310, width: 50, height: 50, type: "elevator" },
  { id: "g-elevator-b", name: "Elevator B", department: "Navigation", floor: 0, x: 410, y: 310, width: 50, height: 50, type: "elevator" },
  { id: "g-stairs", name: "Stairwell", department: "Navigation", floor: 0, x: 340, y: 250, width: 120, height: 50, type: "stairs" },
  { id: "g-restroom-m", name: "Restroom (M)", department: "Facilities", floor: 0, x: 580, y: 250, width: 80, height: 60, type: "restroom" },
  { id: "g-restroom-f", name: "Restroom (F)", department: "Facilities", floor: 0, x: 660, y: 250, width: 80, height: 60, type: "restroom" },
  { id: "g-radiology", name: "Radiology", department: "Diagnostic Imaging", floor: 0, x: 80, y: 150, width: 160, height: 100, type: "room" },
  { id: "g-lab", name: "Laboratory", department: "Pathology", floor: 0, x: 620, y: 130, width: 160, height: 100, type: "room" },
  { id: "g-info", name: "Information Desk", department: "Administration", floor: 0, x: 310, y: 160, width: 180, height: 60, type: "room" },

  // 1st Floor
  { id: "1-cardiology", name: "Cardiology", department: "Cardiology", floor: 1, x: 80, y: 150, width: 180, height: 100, type: "room" },
  { id: "1-neurology", name: "Neurology", department: "Neurology", floor: 1, x: 80, y: 280, width: 180, height: 100, type: "room" },
  { id: "1-orthopedics", name: "Orthopedics", department: "Orthopedics", floor: 1, x: 80, y: 400, width: 180, height: 100, type: "room" },
  { id: "1-oncology", name: "Oncology", department: "Oncology", floor: 1, x: 540, y: 150, width: 180, height: 100, type: "room" },
  { id: "1-icu", name: "ICU", department: "Intensive Care", floor: 1, x: 540, y: 280, width: 180, height: 100, type: "room" },
  { id: "1-maternity", name: "Maternity Ward", department: "Maternity", floor: 1, x: 540, y: 400, width: 180, height: 100, type: "room" },
  { id: "1-nurses", name: "Nurses Station", department: "Nursing", floor: 1, x: 310, y: 200, width: 180, height: 80, type: "room" },
  { id: "1-elevator-a", name: "Elevator A", department: "Navigation", floor: 1, x: 340, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "1-elevator-b", name: "Elevator B", department: "Navigation", floor: 1, x: 410, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "1-stairs", name: "Stairwell", department: "Navigation", floor: 1, x: 340, y: 300, width: 120, height: 50, type: "stairs" },
  { id: "1-restroom-m", name: "Restroom (M)", department: "Facilities", floor: 1, x: 580, y: 520, width: 80, height: 60, type: "restroom" },
  { id: "1-restroom-f", name: "Restroom (F)", department: "Facilities", floor: 1, x: 660, y: 520, width: 80, height: 60, type: "restroom" },

  // 2nd Floor
  { id: "2-surgery-a", name: "OR Suite A", department: "Surgery", floor: 2, x: 80, y: 150, width: 180, height: 100, type: "room" },
  { id: "2-surgery-b", name: "OR Suite B", department: "Surgery", floor: 2, x: 80, y: 280, width: 180, height: 100, type: "room" },
  { id: "2-recovery", name: "Recovery Room", department: "Post-Anesthesia", floor: 2, x: 80, y: 400, width: 180, height: 100, type: "room" },
  { id: "2-pediatrics", name: "Pediatrics", department: "Pediatrics", floor: 2, x: 540, y: 150, width: 180, height: 100, type: "room" },
  { id: "2-nicu", name: "NICU", department: "Neonatal Care", floor: 2, x: 540, y: 280, width: 180, height: 100, type: "room" },
  { id: "2-consultation", name: "Consultation Rooms", department: "Outpatient", floor: 2, x: 540, y: 400, width: 180, height: 100, type: "room" },
  { id: "2-scrub", name: "Scrub Lounge", department: "Surgery", floor: 2, x: 310, y: 200, width: 180, height: 80, type: "room" },
  { id: "2-elevator-a", name: "Elevator A", department: "Navigation", floor: 2, x: 340, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "2-elevator-b", name: "Elevator B", department: "Navigation", floor: 2, x: 410, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "2-stairs", name: "Stairwell", department: "Navigation", floor: 2, x: 340, y: 300, width: 120, height: 50, type: "stairs" },

  // 3rd Floor
  { id: "3-admin", name: "Administration", department: "Administration", floor: 3, x: 80, y: 150, width: 180, height: 100, type: "room" },
  { id: "3-hr", name: "Human Resources", department: "Administration", floor: 3, x: 80, y: 280, width: 180, height: 100, type: "room" },
  { id: "3-conference", name: "Conference Hall", department: "Administration", floor: 3, x: 80, y: 400, width: 180, height: 100, type: "room" },
  { id: "3-research", name: "Research Lab", department: "Research", floor: 3, x: 540, y: 150, width: 180, height: 100, type: "room" },
  { id: "3-library", name: "Medical Library", department: "Education", floor: 3, x: 540, y: 280, width: 180, height: 100, type: "room" },
  { id: "3-it", name: "IT Department", department: "Technology", floor: 3, x: 540, y: 400, width: 180, height: 100, type: "room" },
  { id: "3-chapel", name: "Chapel & Meditation", department: "Chaplaincy", floor: 3, x: 310, y: 200, width: 180, height: 80, type: "room" },
  { id: "3-elevator-a", name: "Elevator A", department: "Navigation", floor: 3, x: 340, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "3-elevator-b", name: "Elevator B", department: "Navigation", floor: 3, x: 410, y: 360, width: 50, height: 50, type: "elevator" },
  { id: "3-stairs", name: "Stairwell", department: "Navigation", floor: 3, x: 340, y: 300, width: 120, height: 50, type: "stairs" },
];

export function generateDirections(from: Room | null, to: Room): DirectionStep[] {
  const steps: DirectionStep[] = [];

  if (!from) {
    steps.push({ instruction: "Start from your current location." });
  } else if (from.floor !== to.floor) {
    const floorDiff = to.floor - from.floor;
    const direction = floorDiff > 0 ? "up" : "down";
    const floors = FLOORS.find(f => f.id === from.floor)?.name || `Floor ${from.floor}`;
    steps.push({ instruction: `Head to the elevator or stairwell on ${floors}.`, landmark: "Look for elevator signs" });
    steps.push({ instruction: `Take the elevator ${direction} to ${FLOORS.find(f => f.id === to.floor)?.name || `Floor ${to.floor}`}.`, distance: `${Math.abs(floorDiff)} floor${Math.abs(floorDiff) > 1 ? "s" : ""}` });
  }

  const side = to.x < 400 ? "left wing" : "right wing";
  const depth = to.y < 250 ? "north end" : to.y > 450 ? "south end" : "central area";

  steps.push({ instruction: `Proceed to the ${depth} of the ${side}.`, distance: "~50m" });

  if (to.type === "elevator") {
    steps.push({ instruction: `The ${to.name} will be directly in front of you.`, landmark: "Look for elevator call buttons" });
  } else if (to.type === "restroom") {
    steps.push({ instruction: `Follow the restroom signs to reach ${to.name}.`, landmark: "Restroom symbol on the door" });
  } else {
    steps.push({ instruction: `${to.name} is on your ${to.x < 400 ? "left" : "right"}.`, landmark: `Look for the department sign reading "${to.department}"` });
  }

  steps.push({ instruction: `You have arrived at ${to.name}.`, landmark: to.department });

  return steps;
}
