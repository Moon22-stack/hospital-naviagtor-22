import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import FloorMap from "@/components/FloorMap";
import FloorSelector from "@/components/FloorSelector";
import SearchBar from "@/components/SearchBar";
import DirectionsSheet from "@/components/DirectionsSheet";
import RoomInfoCard from "@/components/RoomInfoCard";
import BeaconToggle from "@/components/BeaconToggle";
import { FLOORS } from "@/constants/mapData";

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentFloor, rooms, highlightedRooms } = useHospital();
  const [mapLayout, setMapLayout] = useState({ width: 0, height: 0 });

  const floor = FLOORS.find(f => f.id === currentFloor);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const matchCount = highlightedRooms.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={["#0a7ea4", "#0d92c0"]}
        style={[styles.header, { paddingTop: topPad + 10 }]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={[styles.crossIcon, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.crossText}>✚</Text>
            </View>
            <View>
              <Text style={styles.hospitalName}>City General Hospital</Text>
              <Text style={styles.floorTag}>{floor?.name ?? "—"}</Text>
            </View>
          </View>
          <BeaconToggle />
        </View>

        <View style={styles.searchWrapper}>
          <SearchBar />
        </View>

        {matchCount > 0 && (
          <View style={styles.matchBanner}>
            <Text style={styles.matchText}>
              {matchCount} room{matchCount !== 1 ? "s" : ""} match your search
            </Text>
          </View>
        )}
      </LinearGradient>

      {/* Map */}
      <View
        style={styles.mapArea}
        onLayout={e => setMapLayout({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      >
        {mapLayout.width > 0 && (
          <FloorMap containerWidth={mapLayout.width} containerHeight={mapLayout.height} />
        )}

        <View style={styles.floorSelectorWrap}>
          <FloorSelector />
        </View>

        <View style={[styles.roomCardWrap, { bottom: bottomPad + 16 }]}>
          <RoomInfoCard />
        </View>
      </View>

      <DirectionsSheet />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  crossIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  crossText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  hospitalName: {
    color: "#fff",
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  floorTag: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  searchWrapper: {
    zIndex: 100,
  },
  matchBanner: {
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: "flex-start",
  },
  matchText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  mapArea: {
    flex: 1,
    position: "relative",
  },
  floorSelectorWrap: {
    position: "absolute",
    right: 12,
    top: 16,
    zIndex: 20,
  },
  roomCardWrap: {
    position: "absolute",
    left: 16,
    right: 68,
    zIndex: 20,
  },
});
