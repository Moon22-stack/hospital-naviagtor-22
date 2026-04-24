import React from "react";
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

export default function RoomInfoCard() {
  const colors = useColors();
  const {
    selectedRoom,
    setSelectedRoom,
    setDirectionsTarget,
    directionsTarget,
  } = useHospital();

  if (!selectedRoom || directionsTarget) return null;

  const floor = FLOORS.find(f => f.id === selectedRoom.floor);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.foreground,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {selectedRoom.name}
          </Text>
          <Text style={[styles.dept, { color: colors.mutedForeground }]}>
            {selectedRoom.department} • {floor?.name}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => { setSelectedRoom(null); }}
          style={[styles.closeBtn, { backgroundColor: colors.secondary }]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather name="x" size={14} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.directionsBtn, { backgroundColor: colors.primary }]}
        onPress={() => setDirectionsTarget(selectedRoom)}
        activeOpacity={0.85}
      >
        <Feather name="navigation" size={15} color="#fff" />
        <Text style={styles.directionsBtnText}>Get Directions</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    elevation: 6,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  dept: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  directionsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 10,
  },
  directionsBtnText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
