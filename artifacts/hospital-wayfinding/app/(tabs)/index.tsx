import React, { useRef, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const { currentFloor } = useHospital();
  const [mapLayout, setMapLayout] = useState({ width: 0, height: 0 });

  const floor = FLOORS.find(f => f.id === currentFloor);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.topBar, { paddingHorizontal: 16, paddingTop: 12 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.hospitalName, { color: colors.foreground }]}>City General</Text>
            <Text style={[styles.floorLabel, { color: colors.mutedForeground }]}>
              {floor?.name ?? "Unknown Floor"} — Interactive Map
            </Text>
          </View>
          <BeaconToggle />
        </View>

        <View style={{ marginTop: 10, zIndex: 100 }}>
          <SearchBar />
        </View>
      </View>

      <View
        style={styles.mapArea}
        onLayout={e => setMapLayout({
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        })}
      >
        {mapLayout.width > 0 && (
          <FloorMap
            containerWidth={mapLayout.width}
            containerHeight={mapLayout.height}
          />
        )}

        <View style={styles.selectorContainer}>
          <FloorSelector />
        </View>

        <View style={styles.roomCardContainer}>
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
  topBar: {
    zIndex: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hospitalName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  floorLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  mapArea: {
    flex: 1,
    position: "relative",
  },
  selectorContainer: {
    position: "absolute",
    right: 12,
    top: "25%",
    zIndex: 20,
  },
  roomCardContainer: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 76,
    zIndex: 20,
  },
});
