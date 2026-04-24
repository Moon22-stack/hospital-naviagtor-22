import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { FLOORS, Room } from "@/constants/mapData";
import * as Haptics from "expo-haptics";
import QRCodesSheet from "@/components/QRCodesSheet";

type RoomType = Room["type"];
const ROOM_TYPES: RoomType[] = ["room", "corridor", "elevator", "stairs", "entrance", "restroom"];
const FLOOR_IDS = [0, 1, 2, 3];

function EditRoomModal({
  visible,
  room,
  onSave,
  onClose,
}: {
  visible: boolean;
  room: Partial<Room> | null;
  onSave: (r: Room) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const [name, setName] = useState(room?.name ?? "");
  const [department, setDepartment] = useState(room?.department ?? "");
  const [floor, setFloor] = useState(room?.floor ?? 0);
  const [type, setType] = useState<RoomType>(room?.type ?? "room");
  const [description, setDescription] = useState(room?.description ?? "");

  React.useEffect(() => {
    if (visible && room) {
      setName(room.name ?? "");
      setDepartment(room.department ?? "");
      setFloor(room.floor ?? 0);
      setType(room.type ?? "room");
      setDescription(room.description ?? "");
    }
  }, [visible, room]);

  const handleSave = () => {
    if (!name.trim() || !department.trim()) {
      Alert.alert("Missing fields", "Please enter a name and department.");
      return;
    }
    const isNew = !room?.id;
    const id = room?.id ?? `custom-${Date.now()}`;
    onSave({
      id,
      name: name.trim(),
      department: department.trim(),
      floor,
      type,
      description: description.trim(),
      x: room?.x ?? 300,
      y: room?.y ?? 300,
      width: room?.width ?? 160,
      height: room?.height ?? 80,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.foreground }]}>
            {room?.id ? "Edit Room" : "Add Room"}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Feather name="x" size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Room Name</Text>
          <TextInput
            style={[styles.textInput, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border }]}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Room 102"
            placeholderTextColor={colors.mutedForeground}
          />

          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Department</Text>
          <TextInput
            style={[styles.textInput, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border }]}
            value={department}
            onChangeText={setDepartment}
            placeholder="e.g. Cardiology"
            placeholderTextColor={colors.mutedForeground}
          />

          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Description (optional)</Text>
          <TextInput
            style={[styles.textInput, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border, height: 80, textAlignVertical: "top" }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Additional details..."
            placeholderTextColor={colors.mutedForeground}
            multiline
          />

          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Floor</Text>
          <View style={styles.chipRow}>
            {FLOOR_IDS.map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.chip, { backgroundColor: floor === f ? colors.primary : colors.secondary, borderColor: floor === f ? colors.primary : colors.border }]}
                onPress={() => setFloor(f)}
              >
                <Text style={[styles.chipText, { color: floor === f ? "#fff" : colors.foreground }]}>
                  {FLOORS.find(fl => fl.id === f)?.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Room Type</Text>
          <View style={styles.chipRow}>
            {ROOM_TYPES.map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, { backgroundColor: type === t ? colors.primary : colors.secondary, borderColor: type === t ? colors.primary : colors.border }]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.chipText, { color: type === t ? "#fff" : colors.foreground }]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={[styles.modalFooter, { borderTopColor: colors.border, paddingBottom: Platform.OS === "web" ? 34 : 16 }]}>
          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: colors.border }]}
            onPress={onClose}
          >
            <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Save Room</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { rooms, updateRoom, addRoom, deleteRoom, resetRooms } = useHospital();
  const [filter, setFilter] = useState("");
  const [editRoom, setEditRoom] = useState<Partial<Room> | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeFloor, setActiveFloor] = useState<number | "all">("all");
  const [qrSheetVisible, setQrSheetVisible] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = (Platform.OS === "web" ? 34 : insets.bottom) + 16;

  const filteredRooms = rooms
    .filter(r =>
      (activeFloor === "all" || r.floor === activeFloor) &&
      (
        r.name.toLowerCase().includes(filter.toLowerCase()) ||
        r.department.toLowerCase().includes(filter.toLowerCase())
      )
    )
    .sort((a, b) => a.floor - b.floor || a.name.localeCompare(b.name));

  const handleDelete = (room: Room) => {
    Alert.alert(
      "Delete Room",
      `Remove "${room.name}" from the map?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteRoom(room.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      "Reset All Rooms",
      "This will restore all rooms to their default state. Any custom changes will be lost.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetRooms();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  const handleSave = (room: Room) => {
    const exists = rooms.find(r => r.id === room.id);
    if (exists) updateRoom(room);
    else addRoom(room);
    setModalVisible(false);
    setEditRoom(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 16, paddingTop: 12 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Admin Panel</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {rooms.length} rooms across {FLOORS.length} floors
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.qrCodeBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={() => setQrSheetVisible(true)}
            >
              <Feather name="maximize" size={16} color={colors.primary} />
              <Text style={[styles.qrCodeBtnText, { color: colors.primary }]}>QR Codes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                setEditRoom({});
                setModalVisible(true);
              }}
            >
              <Feather name="plus" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search rooms or departments..."
            placeholderTextColor={colors.mutedForeground}
            value={filter}
            onChangeText={setFilter}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {filter.length > 0 && (
            <TouchableOpacity onPress={() => setFilter("")}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.floorFilter}>
          {(["all" as const, ...FLOOR_IDS]).map(f => {
            const label = f === "all" ? "All" : FLOORS.find(fl => fl.id === f)?.label ?? `${f}`;
            const isActive = activeFloor === f;
            return (
              <TouchableOpacity
                key={String(f)}
                style={[styles.floorChip, {
                  backgroundColor: isActive ? colors.primary : colors.secondary,
                  borderColor: isActive ? colors.primary : colors.border,
                }]}
                onPress={() => setActiveFloor(f)}
              >
                <Text style={[styles.floorChipText, { color: isActive ? "#fff" : colors.foreground }]}>
                  {label === "all" ? "All Floors" : FLOORS.find(fl => fl.id === f)?.name ?? label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredRooms}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No rooms found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.roomItem,
              { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.foreground },
            ]}
          >
            <View style={styles.roomItemLeft}>
              <View style={[styles.floorBadge, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.floorBadgeText, { color: colors.primary }]}>
                  {item.floor === 0 ? "G" : item.floor}
                </Text>
              </View>
              <View style={styles.roomItemInfo}>
                <Text style={[styles.roomItemName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.roomItemDept, { color: colors.mutedForeground }]}>
                  {item.department} • {item.type}
                </Text>
              </View>
            </View>
            <View style={styles.roomItemActions}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
                onPress={() => {
                  setEditRoom(item);
                  setModalVisible(true);
                }}
              >
                <Feather name="edit-2" size={14} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: "#fff1f1" }]}
                onPress={() => handleDelete(item)}
              >
                <Feather name="trash-2" size={14} color={colors.destructive} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <TouchableOpacity
        style={[styles.resetBtn, { borderTopColor: colors.border, paddingBottom: bottomPad }]}
        onPress={handleReset}
      >
        <Feather name="rotate-ccw" size={14} color={colors.destructive} />
        <Text style={[styles.resetText, { color: colors.destructive }]}>Reset All to Default</Text>
      </TouchableOpacity>

      <EditRoomModal
        visible={modalVisible}
        room={editRoom}
        onSave={handleSave}
        onClose={() => {
          setModalVisible(false);
          setEditRoom(null);
        }}
      />

      <QRCodesSheet
        visible={qrSheetVisible}
        onClose={() => setQrSheetVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    gap: 10,
    paddingBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qrCodeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  qrCodeBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 7,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  floorFilter: {
    flexDirection: "row",
  },
  floorChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 6,
  },
  floorChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 8,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  roomItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  roomItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  floorBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  floorBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  roomItemInfo: {
    flex: 1,
  },
  roomItemName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  roomItemDept: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  roomItemActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  resetText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  modalBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  textInput: {
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
