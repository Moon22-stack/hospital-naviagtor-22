import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import * as Haptics from "expo-haptics";

export default function BeaconToggle() {
  const colors = useColors();
  const { isBeaconSimulating, toggleBeaconSimulation } = useHospital();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleBeaconSimulation();
  };

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {
          backgroundColor: isBeaconSimulating ? colors.primary : colors.card,
          borderColor: isBeaconSimulating ? colors.primary : colors.border,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={[styles.dot, { backgroundColor: isBeaconSimulating ? "#fff" : colors.mapYouAreHere }]} />
      <Text style={[styles.label, { color: isBeaconSimulating ? "#fff" : colors.foreground }]}>
        {isBeaconSimulating ? "Beacon On" : "Beacon Off"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
