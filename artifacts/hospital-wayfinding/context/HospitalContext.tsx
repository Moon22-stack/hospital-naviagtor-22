import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { DEFAULT_ROOMS, Room } from "@/constants/mapData";

const STORAGE_KEY = "@hospital_rooms";

export const QR_PREFIX = "citygen://room/";

export interface BeaconPosition {
  roomId: string;
  floor: number;
  x: number;
  y: number;
  source: "beacon" | "qr";
}

interface HospitalContextType {
  rooms: Room[];
  currentFloor: number;
  setCurrentFloor: (floor: number) => void;
  selectedRoom: Room | null;
  setSelectedRoom: (room: Room | null) => void;
  highlightedRooms: string[];
  setHighlightedRooms: (ids: string[]) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  youAreHere: BeaconPosition | null;
  updateRoom: (room: Room) => void;
  addRoom: (room: Room) => void;
  deleteRoom: (id: string) => void;
  resetRooms: () => void;
  directionsTarget: Room | null;
  setDirectionsTarget: (room: Room | null) => void;
  isBeaconSimulating: boolean;
  toggleBeaconSimulation: () => void;
  setLocationFromQR: (roomId: string) => Room | null;
  clearLocation: () => void;
}

const HospitalContext = createContext<HospitalContextType | null>(null);

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>(DEFAULT_ROOMS);
  const [currentFloor, setCurrentFloor] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [highlightedRooms, setHighlightedRooms] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [youAreHere, setYouAreHere] = useState<BeaconPosition | null>(null);
  const [directionsTarget, setDirectionsTarget] = useState<Room | null>(null);
  const [isBeaconSimulating, setIsBeaconSimulating] = useState(false);
  const beaconInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setRooms(JSON.parse(stored));
      } catch {}
    })();
  }, []);

  const updateRoom = useCallback((room: Room) => {
    setRooms(prev => {
      const updated = prev.map(r => r.id === room.id ? room : r);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addRoom = useCallback((room: Room) => {
    setRooms(prev => {
      const updated = [...prev, room];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const deleteRoom = useCallback((id: string) => {
    setRooms(prev => {
      const updated = prev.filter(r => r.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const resetRooms = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setRooms(DEFAULT_ROOMS);
  }, []);

  const clearLocation = useCallback(() => {
    if (beaconInterval.current) {
      clearInterval(beaconInterval.current);
      beaconInterval.current = null;
    }
    setIsBeaconSimulating(false);
    setYouAreHere(null);
  }, []);

  /** Set "You Are Here" from a scanned QR room ID */
  const setLocationFromQR = useCallback((roomId: string): Room | null => {
    // Stop any beacon simulation when QR is used
    if (beaconInterval.current) {
      clearInterval(beaconInterval.current);
      beaconInterval.current = null;
    }
    setIsBeaconSimulating(false);

    const found = rooms.find(r => r.id === roomId);
    if (!found) return null;

    setYouAreHere({
      roomId: found.id,
      floor: found.floor,
      x: found.x + found.width / 2,
      y: found.y + found.height / 2,
      source: "qr",
    });
    setCurrentFloor(found.floor);
    return found;
  }, [rooms]);

  const toggleBeaconSimulation = useCallback(() => {
    setIsBeaconSimulating(prev => {
      if (prev) {
        if (beaconInterval.current) clearInterval(beaconInterval.current);
        beaconInterval.current = null;
        setYouAreHere(null);
        return false;
      } else {
        // Clear any QR-set position, start random simulation
        const floorRooms = rooms.filter(r => r.floor === currentFloor && r.type === "room");
        if (floorRooms.length > 0) {
          const pick = floorRooms[Math.floor(Math.random() * floorRooms.length)];
          setYouAreHere({
            roomId: pick.id, floor: pick.floor,
            x: pick.x + pick.width / 2, y: pick.y + pick.height / 2,
            source: "beacon",
          });
        }
        beaconInterval.current = setInterval(() => {
          setRooms(currentRooms => {
            const fr = currentRooms.filter(r => r.floor === currentFloor && r.type === "room");
            if (fr.length > 0) {
              const pick = fr[Math.floor(Math.random() * fr.length)];
              setYouAreHere({
                roomId: pick.id, floor: pick.floor,
                x: pick.x + pick.width / 2, y: pick.y + pick.height / 2,
                source: "beacon",
              });
            }
            return currentRooms;
          });
        }, 5000);
        return true;
      }
    });
  }, [rooms, currentFloor]);

  useEffect(() => {
    return () => { if (beaconInterval.current) clearInterval(beaconInterval.current); };
  }, []);

  return (
    <HospitalContext.Provider value={{
      rooms, currentFloor, setCurrentFloor,
      selectedRoom, setSelectedRoom,
      highlightedRooms, setHighlightedRooms,
      searchQuery, setSearchQuery,
      youAreHere,
      updateRoom, addRoom, deleteRoom, resetRooms,
      directionsTarget, setDirectionsTarget,
      isBeaconSimulating, toggleBeaconSimulation,
      setLocationFromQR, clearLocation,
    }}>
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error("useHospital must be used within HospitalProvider");
  return ctx;
}
