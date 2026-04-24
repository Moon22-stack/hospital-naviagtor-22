import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import * as Haptics from "expo-haptics";

export default function BeaconToggle() {
  const colors = useColors();
  const { isBeaconSimulating, toggleBeaconSimulation } = useHospital();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isBeaconSimulating) {
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.4, duration: 700, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        ])
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      pulseAnim.setValue(1);
    }
    return () => loopRef.current?.stop();
  }, [isBeaconSimulating]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleBeaconSimulation();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[
        styles.btn,
        {
          backgroundColor: isBeaconSimulating ? colors.primary : colors.card,
          borderColor: isBeaconSimulating ? colors.primary : colors.border,
        },
      ]}
      activeOpacity={0.8}
    >
      <View style={styles.iconWrap}>
        {isBeaconSimulating && (
          <Animated.View
            style={[
              styles.pulse,
              { borderColor: "#fff", transform: [{ scale: pulseAnim }] },
            ]}
          />
        )}
        <View style={[styles.dot, { backgroundColor: isBeaconSimulating ? "#fff" : "#e53935" }]} />
      </View>
      <Text style={[styles.label, { color: isBeaconSimulating ? "#fff" : colors.foreground }]}>
        {isBeaconSimulating ? "Beacon Active" : "Beacon Off"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 22,
    borderWidth: 1.5,
  },
  iconWrap: {
    width: 14,
    height: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pulse: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    opacity: 0.5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
});
