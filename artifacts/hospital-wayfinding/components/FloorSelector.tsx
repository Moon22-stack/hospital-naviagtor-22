import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS } from "@/constants/mapData";

export default function FloorSelector() {
  const colors = useColors();
  const { currentFloor, setCurrentFloor, youAreHere } = useHospital();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {[...FLOORS].reverse().map(floor => {
        const isActive = currentFloor === floor.id;
        const hasBeacon = youAreHere?.floor === floor.id;

        return (
          <TouchableOpacity
            key={floor.id}
            onPress={() => setCurrentFloor(floor.id)}
            style={[
              styles.floorButton,
              isActive && { backgroundColor: colors.primary },
            ]}
            activeOpacity={0.75}
          >
            {hasBeacon && (
              <View style={[styles.beaconDot, { backgroundColor: colors.mapYouAreHere }]} />
            )}
            <Text
              style={[
                styles.floorLabel,
                { color: isActive ? "#fff" : colors.mutedForeground },
                isActive && { fontFamily: "Inter_700Bold" },
              ]}
            >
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
    width: 48,
  },
  floorButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  floorLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  beaconDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fff",
  },
});
