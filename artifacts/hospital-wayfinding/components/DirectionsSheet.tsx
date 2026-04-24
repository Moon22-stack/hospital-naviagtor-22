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
import { FLOORS, estimateTime, generateDirections } from "@/constants/mapData";
import * as Haptics from "expo-haptics";

export default function DirectionsSheet() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { directionsTarget, setDirectionsTarget, setSelectedRoom, youAreHere, rooms } = useHospital();

  const slideAnim = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    if (directionsTarget) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    Animated.spring(slideAnim, {
      toValue: directionsTarget ? 0 : 400,
      useNativeDriver: true,
      damping: 22,
      stiffness: 220,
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
  const estTime = estimateTime(steps);
  const bottomPad = Platform.OS === "web" ? 34 : Math.max(insets.bottom, 8);

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          backgroundColor: colors.card,
          paddingBottom: bottomPad + 8,
          transform: [{ translateY: slideAnim }],
          shadowColor: colors.foreground,
        },
      ]}
    >
      {/* Drag handle */}
      <View style={[styles.handle, { backgroundColor: colors.muted }]} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.destIconWrap, { backgroundColor: colors.primary + "18" }]}>
          <Feather name="map-pin" size={18} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.destName, { color: colors.foreground }]} numberOfLines={1}>
            {directionsTarget.name}
          </Text>
          <Text style={[styles.destMeta, { color: colors.mutedForeground }]}>
            {directionsTarget.department} · {targetFloor?.name}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleClose}
          style={[styles.closeBtn, { backgroundColor: colors.muted }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="x" size={15} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Summary bar */}
      <View style={[styles.summaryBar, { backgroundColor: colors.secondary }]}>
        <View style={styles.summaryItem}>
          <Feather name="clock" size={13} color={colors.primary} />
          <Text style={[styles.summaryText, { color: colors.foreground }]}>{estTime}</Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Feather name="list" size={13} color={colors.primary} />
          <Text style={[styles.summaryText, { color: colors.foreground }]}>{steps.length} steps</Text>
        </View>
        {fromRoom && (
          <>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <Feather name="navigation" size={12} color={colors.accent} />
              <Text style={[styles.summaryText, { color: colors.foreground }]} numberOfLines={1}>
                From {fromRoom.name}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Steps */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.stepList}>
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const dotColor = isLast ? colors.accent : colors.primary;
          return (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.timeline}>
                <View style={[styles.dot, { backgroundColor: dotColor, borderColor: dotColor + "40" }]}>
                  {isLast ? (
                    <Feather name="check" size={10} color="#fff" />
                  ) : (
                    <Text style={styles.dotNum}>{idx + 1}</Text>
                  )}
                </View>
                {!isLast && <View style={[styles.line, { backgroundColor: colors.border }]} />}
              </View>
              <View style={styles.stepBody}>
                <Text style={[styles.stepText, { color: colors.foreground }]}>{step.instruction}</Text>
                {step.landmark ? (
                  <View style={styles.landmarkRow}>
                    <Feather name="info" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.landmark, { color: colors.mutedForeground }]}>{step.landmark}</Text>
                  </View>
                ) : null}
                {step.distance ? (
                  <View style={[styles.distBadge, { backgroundColor: colors.primary + "15" }]}>
                    <Feather name="arrow-right" size={10} color={colors.primary} />
                    <Text style={[styles.distText, { color: colors.primary }]}>{step.distance}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    maxHeight: "58%",
    elevation: 20,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  destIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
  },
  destName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  destMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 12,
    marginHorizontal: 18,
    marginTop: 10,
    borderRadius: 12,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 16,
  },
  summaryText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  stepList: {
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  stepRow: {
    flexDirection: "row",
    gap: 12,
  },
  timeline: {
    alignItems: "center",
    width: 26,
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dotNum: {
    color: "#fff",
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  line: {
    width: 2,
    flex: 1,
    marginVertical: 3,
    minHeight: 14,
    borderRadius: 1,
  },
  stepBody: {
    flex: 1,
    paddingBottom: 16,
    gap: 4,
  },
  stepText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  landmarkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
  },
  landmark: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 16,
  },
  distBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  distText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});
