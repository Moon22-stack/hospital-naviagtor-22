import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS } from "@/constants/mapData";
import * as Haptics from "expo-haptics";

export default function FloorSelector() {
  const colors = useColors();
  const { currentFloor, setCurrentFloor, youAreHere } = useHospital();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.foreground }]}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FLOOR</Text>
      {[...FLOORS].reverse().map((floor, idx) => {
        const isActive = currentFloor === floor.id;
        const hasBeacon = youAreHere?.floor === floor.id;

        return (
          <TouchableOpacity
            key={floor.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setCurrentFloor(floor.id);
            }}
            style={[
              styles.btn,
              isActive && { backgroundColor: colors.primary },
              idx < FLOORS.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
            ]}
            activeOpacity={0.75}
          >
            {hasBeacon && (
              <View style={[styles.beaconDot, { backgroundColor: "#e53935" }]} />
            )}
            <Text style={[styles.label, { color: isActive ? "#fff" : colors.mutedForeground }]}>
              {floor.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    width: 46,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  sectionLabel: {
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    paddingTop: 7,
    paddingBottom: 3,
    letterSpacing: 0.5,
  },
  btn: {
    width: 46,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  beaconDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
});
