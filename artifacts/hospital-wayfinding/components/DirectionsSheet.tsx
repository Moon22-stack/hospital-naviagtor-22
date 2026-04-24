import React, { useCallback, useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS, generateDirections } from "@/constants/mapData";

export default function DirectionsSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    directionsTarget,
    setDirectionsTarget,
    setSelectedRoom,
    youAreHere,
    rooms,
  } = useHospital();

  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: directionsTarget ? 0 : 300,
      useNativeDriver: true,
      damping: 20,
      stiffness: 200,
    }).start();
  }, [directionsTarget]);

  const handleClose = useCallback(() => {
    setDirectionsTarget(null);
    setSelectedRoom(null);
  }, []);

  if (!directionsTarget) return null;

  const fromRoom = youAreHere ? rooms.find(r => r.id === youAreHere.roomId) ?? null : null;
  const steps = generateDirections(fromRoom, directionsTarget);
  const targetFloor = FLOORS.find(f => f.id === directionsTarget.floor);

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, Platform.OS === "web" ? 34 : 0) + 16,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.handle} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.destIcon, { backgroundColor: colors.secondary }]}>
            <Feather name="map-pin" size={16} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.destName, { color: colors.foreground }]} numberOfLines={1}>
              {directionsTarget.name}
            </Text>
            <Text style={[styles.destDept, { color: colors.mutedForeground }]}>
              {directionsTarget.department} • {targetFloor?.name}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={handleClose}
          style={[styles.closeBtn, { backgroundColor: colors.secondary }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="x" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {fromRoom && (
        <View style={[styles.fromBanner, { backgroundColor: colors.secondary }]}>
          <Feather name="navigation" size={12} color={colors.accent} />
          <Text style={[styles.fromText, { color: colors.mutedForeground }]}>
            From: {fromRoom.name}
          </Text>
        </View>
      )}

      <ScrollView style={styles.stepsContainer} showsVerticalScrollIndicator={false}>
        {steps.map((step, idx) => (
          <View key={idx} style={styles.step}>
            <View style={styles.stepLeft}>
              <View style={[styles.stepDot, {
                backgroundColor: idx === steps.length - 1 ? colors.accent : colors.primary,
              }]}>
                <Text style={styles.stepNum}>{idx + 1}</Text>
              </View>
              {idx < steps.length - 1 && (
                <View style={[styles.stepLine, { backgroundColor: colors.border }]} />
              )}
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepInstruction, { color: colors.foreground }]}>
                {step.instruction}
              </Text>
              {step.landmark && (
                <Text style={[styles.stepLandmark, { color: colors.mutedForeground }]}>
                  {step.landmark}
                </Text>
              )}
              {step.distance && (
                <View style={[styles.distanceBadge, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.distanceText, { color: colors.primary }]}>{step.distance}</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 20,
    maxHeight: "55%",
    elevation: 16,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    alignSelf: "center",
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  destIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  destName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  destDept: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  fromBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  fromText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  stepsContainer: {
    flexGrow: 0,
  },
  step: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 0,
  },
  stepLeft: {
    alignItems: "center",
    width: 28,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  stepLine: {
    width: 2,
    flex: 1,
    marginVertical: 2,
    minHeight: 16,
  },
  stepContent: {
    flex: 1,
    paddingBottom: 16,
  },
  stepInstruction: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  stepLandmark: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 3,
  },
  distanceBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 5,
  },
  distanceText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
