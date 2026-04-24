import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS } from "@/constants/mapData";
import { QR_PREFIX } from "@/context/HospitalContext";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function QRCodesSheet({ visible, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rooms } = useHospital();
  const [selectedFloor, setSelectedFloor] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : Math.max(insets.bottom, 8);

  const floorRooms = rooms
    .filter(r => r.floor === selectedFloor && r.type !== "corridor")
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={[styles.backBtn, { backgroundColor: colors.secondary }]}>
            <Feather name="arrow-left" size={18} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>Location QR Codes</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>Print and post at each room entrance</Text>
          </View>
          <View style={{ width: 38 }} />
        </View>

        {/* Floor tabs */}
        <View style={[styles.floorTabs, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          {FLOORS.map(floor => (
            <TouchableOpacity
              key={floor.id}
              onPress={() => setSelectedFloor(floor.id)}
              style={[
                styles.floorTab,
                selectedFloor === floor.id && { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[
                styles.floorTabText,
                { color: selectedFloor === floor.id ? "#fff" : colors.mutedForeground },
              ]}>
                {floor.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Instructions banner */}
        <View style={[styles.infoBanner, { backgroundColor: colors.primary + "14", borderColor: colors.primary + "30" }]}>
          <Feather name="info" size={14} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.primary }]}>
            Each QR code encodes a unique room ID. Patients scan it to set their exact location.
          </Text>
        </View>

        {/* QR Code grid */}
        <FlatList
          data={floorRooms}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad + 16 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No rooms on this floor</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.qrCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.qrWrapper}>
                <QRCode
                  value={`${QR_PREFIX}${item.id}`}
                  size={110}
                  color="#0d1b2a"
                  backgroundColor="#ffffff"
                />
              </View>
              <View style={[styles.qrFooter, { borderTopColor: colors.border }]}>
                <Text style={[styles.roomName, { color: colors.foreground }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={[styles.deptName, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {item.department}
                </Text>
                <View style={[styles.idPill, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.idText, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {item.id}
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  floorTabs: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  floorTab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    alignItems: "center",
  },
  floorTabText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    margin: 14,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  listContent: {
    paddingHorizontal: 14,
    gap: 12,
  },
  row: {
    gap: 12,
    marginBottom: 0,
  },
  qrCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  qrWrapper: {
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#fff",
  },
  qrFooter: {
    padding: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 3,
  },
  roomName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 17,
  },
  deptName: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  idPill: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 2,
  },
  idText: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
