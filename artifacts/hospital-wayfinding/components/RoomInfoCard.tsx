import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS } from "@/constants/mapData";
import * as Haptics from "expo-haptics";

const TYPE_COLOR: Record<string, string> = {
  room: "#0a7ea4",
  elevator: "#1565c0",
  stairs: "#6a1b9a",
  entrance: "#2e7d32",
  restroom: "#c62828",
  corridor: "#37474f",
};

const TYPE_ICON: Record<string, string> = {
  room: "home",
  elevator: "chevrons-up",
  stairs: "wind",
  entrance: "log-in",
  restroom: "droplet",
  corridor: "minus",
};

export default function RoomInfoCard() {
  const colors = useColors();
  const { selectedRoom, setSelectedRoom, setDirectionsTarget, directionsTarget } = useHospital();
  const slideAnim = useRef(new Animated.Value(120)).current;
  const prevRoom = useRef(selectedRoom);

  useEffect(() => {
    if (selectedRoom && !directionsTarget) {
      prevRoom.current = selectedRoom;
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 22,
        stiffness: 260,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 120,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [selectedRoom, directionsTarget]);

  const room = selectedRoom ?? prevRoom.current;
  if (!room) return null;

  const floor = FLOORS.find(f => f.id === room.floor);
  const typeColor = TYPE_COLOR[room.type] ?? "#0a7ea4";
  const typeIcon = TYPE_ICON[room.type] ?? "home";

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.foreground,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <View style={styles.topRow}>
        {/* Room type badge */}
        <View style={[styles.typeBadge, { backgroundColor: typeColor + "18" }]}>
          <Feather name={typeIcon as any} size={13} color={typeColor} />
          <Text style={[styles.typeText, { color: typeColor }]}>
            {room.type.charAt(0).toUpperCase() + room.type.slice(1)}
          </Text>
        </View>

        {/* Floor indicator */}
        <View style={[styles.floorBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.floorBadgeText}>{room.floor === 0 ? "G" : room.floor}F</Text>
        </View>

        <TouchableOpacity
          onPress={() => setSelectedRoom(null)}
          style={[styles.closeBtn, { backgroundColor: colors.muted }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="x" size={13} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.roomName, { color: colors.foreground }]} numberOfLines={1}>
        {room.name}
      </Text>
      <Text style={[styles.deptName, { color: colors.mutedForeground }]}>
        {room.department} · {floor?.name}
      </Text>
      {room.description ? (
        <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={2}>
          {room.description}
        </Text>
      ) : null}

      <TouchableOpacity
        style={[styles.directionsBtn, { backgroundColor: colors.primary }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setDirectionsTarget(room);
        }}
        activeOpacity={0.85}
      >
        <Feather name="navigation" size={15} color="#fff" />
        <Text style={styles.directionsBtnText}>Get Directions</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  floorBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  floorBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  closeBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
  },
  roomName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  deptName: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  description: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  directionsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 4,
  },
  directionsBtnText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
