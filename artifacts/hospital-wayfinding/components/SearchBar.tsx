import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { Room } from "@/constants/mapData";

export default function SearchBar() {
  const colors = useColors();
  const {
    rooms,
    currentFloor,
    searchQuery,
    setSearchQuery,
    setHighlightedRooms,
    setSelectedRoom,
    setCurrentFloor,
    setDirectionsTarget,
  } = useHospital();

  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const results = searchQuery.trim().length >= 1
    ? rooms.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.department.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : [];

  useEffect(() => {
    if (searchQuery.trim()) {
      const ids = rooms
        .filter(r =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.department.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map(r => r.id);
      setHighlightedRooms(ids);
    } else {
      setHighlightedRooms([]);
    }
  }, [searchQuery, rooms]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: results.length > 0 && focused ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [results.length, focused]);

  const handleSelect = useCallback((room: Room) => {
    setCurrentFloor(room.floor);
    setSelectedRoom(room);
    setSearchQuery("");
    setHighlightedRooms([]);
    inputRef.current?.blur();
    setFocused(false);
  }, []);

  const handleGetDirections = useCallback((room: Room) => {
    setDirectionsTarget(room);
    setCurrentFloor(room.floor);
    setSelectedRoom(room);
    setSearchQuery("");
    setHighlightedRooms([]);
    inputRef.current?.blur();
    setFocused(false);
  }, []);

  const handleClear = useCallback(() => {
    setSearchQuery("");
    setHighlightedRooms([]);
    setSelectedRoom(null);
    setDirectionsTarget(null);
    inputRef.current?.focus();
  }, []);

  const containerBg = { backgroundColor: colors.card };
  const containerBorder = { borderColor: focused ? colors.primary : colors.border };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.searchContainer, containerBg, containerBorder]}>
        <Feather name="search" size={18} color={focused ? colors.primary : colors.mutedForeground} />
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.foreground }]}
          placeholder="Search departments or rooms..."
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="never"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather name="x" size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {results.length > 0 && focused && (
        <Animated.View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.foreground,
              opacity: fadeAnim,
            },
          ]}
        >
          <FlatList
            data={results}
            keyExtractor={item => item.id}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={results.length > 4}
            style={{ maxHeight: 280 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.resultItem, { borderBottomColor: colors.border }]}
                onPress={() => handleSelect(item)}
              >
                <View style={styles.resultLeft}>
                  <View style={[styles.floorBadge, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.floorText, { color: colors.primary }]}>
                      {item.floor === 0 ? "G" : item.floor}
                    </Text>
                  </View>
                  <View>
                    <Text style={[styles.roomName, { color: colors.foreground }]}>{item.name}</Text>
                    <Text style={[styles.deptName, { color: colors.mutedForeground }]}>{item.department}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleGetDirections(item)}
                  style={[styles.directionsBtn, { backgroundColor: colors.secondary }]}
                >
                  <Feather name="navigation" size={14} color={colors.primary} />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    zIndex: 100,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    zIndex: 200,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  floorBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  floorText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  roomName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  deptName: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  directionsBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
});
