import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { QUICK_CATEGORIES, Room } from "@/constants/mapData";
import * as Haptics from "expo-haptics";

const TYPE_ICON: Record<string, string> = {
  room: "square",
  elevator: "chevrons-up",
  stairs: "wind",
  entrance: "log-in",
  restroom: "droplet",
  corridor: "minus",
};

export default function SearchBar() {
  const colors = useColors();
  const {
    rooms,
    searchQuery,
    setSearchQuery,
    setHighlightedRooms,
    setSelectedRoom,
    setCurrentFloor,
    setDirectionsTarget,
  } = useHospital();

  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const dropdownAnim = useRef(new Animated.Value(0)).current;

  const results = searchQuery.trim().length >= 1
    ? rooms
        .filter(r =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.department.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .filter(r => r.type !== "corridor")
        .slice(0, 7)
    : [];

  const showDropdown = results.length > 0 && focused;

  useEffect(() => {
    if (searchQuery.trim()) {
      setHighlightedRooms(
        rooms.filter(r =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.department.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(r => r.id)
      );
    } else {
      setHighlightedRooms([]);
    }
  }, [searchQuery, rooms]);

  useEffect(() => {
    Animated.timing(dropdownAnim, {
      toValue: showDropdown ? 1 : 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [showDropdown]);

  const navigate = useCallback((room: Room, getDirections = false) => {
    Haptics.selectionAsync();
    setCurrentFloor(room.floor);
    setSelectedRoom(room);
    if (getDirections) setDirectionsTarget(room);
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

  const handleCategory = useCallback((query: string) => {
    Haptics.selectionAsync();
    setSearchQuery(query);
    inputRef.current?.focus();
    setFocused(true);
  }, []);

  return (
    <View style={styles.wrapper}>
      {/* Search input */}
      <View style={[
        styles.searchBox,
        { backgroundColor: colors.card, borderColor: focused ? colors.primary : colors.border }
      ]}>
        <Feather name="search" size={17} color={focused ? colors.primary : colors.mutedForeground} />
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.foreground }]}
          placeholder="Search rooms or departments..."
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <View style={[styles.clearBtn, { backgroundColor: colors.muted }]}>
              <Feather name="x" size={11} color={colors.mutedForeground} />
            </View>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Quick categories — shown when not searching */}
      {!searchQuery && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories} contentContainerStyle={styles.categoriesContent}>
          {QUICK_CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.label}
              onPress={() => handleCategory(cat.query)}
              style={[styles.catChip, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Feather name={cat.icon as any} size={12} color={colors.primary} />
              <Text style={[styles.catLabel, { color: colors.foreground }]}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Results dropdown */}
      {showDropdown && (
        <Animated.View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: dropdownAnim,
              transform: [{ translateY: dropdownAnim.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }],
            },
          ]}
        >
          {results.map((item, idx) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.resultItem,
                idx < results.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
              ]}
              onPress={() => navigate(item)}
            >
              <View style={[styles.typeIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={(TYPE_ICON[item.type] ?? "square") as any} size={12} color={colors.primary} />
              </View>
              <View style={styles.resultText}>
                <Text style={[styles.resultName, { color: colors.foreground }]}>{item.name}</Text>
                <View style={styles.resultMeta}>
                  <Text style={[styles.resultDept, { color: colors.mutedForeground }]}>{item.department}</Text>
                  <View style={[styles.floorPill, { backgroundColor: colors.primary + "22" }]}>
                    <Text style={[styles.floorPillText, { color: colors.primary }]}>
                      {item.floor === 0 ? "G" : item.floor}F
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => navigate(item, true)}
                style={[styles.dirBtn, { backgroundColor: colors.primary }]}
                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              >
                <Feather name="navigation" size={12} color="#fff" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    zIndex: 100,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 11 : 8,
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
  clearBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  categories: {
    marginTop: 8,
  },
  categoriesContent: {
    gap: 6,
    paddingRight: 4,
  },
  catChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  catLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  dropdown: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 12,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    zIndex: 200,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  typeIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  resultText: {
    flex: 1,
  },
  resultName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  resultMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  resultDept: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  floorPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  floorPillText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  dirBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
