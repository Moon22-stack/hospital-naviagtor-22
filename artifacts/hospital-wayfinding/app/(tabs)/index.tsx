import React, { useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import FloorMap from "@/components/FloorMap";
import FloorSelector from "@/components/FloorSelector";
import SearchBar from "@/components/SearchBar";
import DirectionsSheet from "@/components/DirectionsSheet";
import RoomInfoCard from "@/components/RoomInfoCard";
import BeaconToggle from "@/components/BeaconToggle";
import QRScanner from "@/components/QRScanner";
import { FLOORS } from "@/constants/mapData";

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentFloor, highlightedRooms, youAreHere, clearLocation } = useHospital();
  const [mapLayout, setMapLayout] = useState({ width: 0, height: 0 });
  const [scannerVisible, setScannerVisible] = useState(false);

  const floor = FLOORS.find(f => f.id === currentFloor);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  // On web, the tab bar is ~56px; add clearance so the room card never slides behind it
  const bottomPad = Platform.OS === "web" ? 72 : insets.bottom;
  const matchCount = highlightedRooms.length;

  const handleLocationSet = (roomName: string) => {
    Alert.alert(
      "Location Detected",
      `You are at: ${roomName}\n\nSearch or tap a room to get turn-by-turn directions from here.`,
      [{ text: "Start Navigating", style: "default" }]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient colors={["#0a7ea4", "#0d92c0"]} style={[styles.header, { paddingTop: topPad + 10 }]}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.crossIcon}>
              <Text style={styles.crossText}>✚</Text>
            </View>
            <View>
              <Text style={styles.hospitalName}>City General Hospital</Text>
              <Text style={styles.floorTag}>{floor?.name ?? "—"}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <BeaconToggle />
          </View>
        </View>

        {/* Search + QR scan row */}
        <View style={styles.searchRow}>
          <View style={styles.searchFlex}>
            <SearchBar />
          </View>
          <TouchableOpacity
            style={styles.qrBtn}
            onPress={() => setScannerVisible(true)}
            activeOpacity={0.8}
          >
            <Feather name="maximize" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Status banner — shows QR location or match count */}
        {youAreHere?.source === "qr" ? (
          <View style={[styles.locationBanner, { backgroundColor: "rgba(0,230,118,0.22)" }]}>
            <Feather name="map-pin" size={12} color="#00e676" />
            <Text style={[styles.bannerText, { color: "#e0ffe8" }]}>
              Location set via QR scan
            </Text>
            <TouchableOpacity onPress={clearLocation} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
              <Feather name="x-circle" size={13} color="#00e676" />
            </TouchableOpacity>
          </View>
        ) : matchCount > 0 ? (
          <View style={styles.matchBanner}>
            <Text style={styles.matchText}>{matchCount} room{matchCount !== 1 ? "s" : ""} match your search</Text>
          </View>
        ) : null}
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

      {/* QR Scanner modal */}
      <QRScanner
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onLocationSet={handleLocationSet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  crossIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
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
  searchRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    zIndex: 100,
  },
  searchFlex: {
    flex: 1,
  },
  qrBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
  },
  locationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: "flex-start",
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
  bannerText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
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
