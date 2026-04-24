import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { MAP_HEIGHT, MAP_WIDTH, Room } from "@/constants/mapData";
import * as Haptics from "expo-haptics";

const MIN_SCALE = 0.6;
const MAX_SCALE = 4;

function getRoomFill(room: Room, isHighlighted: boolean, isSelected: boolean, isNear: boolean): string {
  if (isSelected) return "#0a7ea4";
  if (isHighlighted) return "#00bfa5";
  if (isNear) return "#fff8e1";
  switch (room.type) {
    case "entrance": return "#e8f5e9";
    case "elevator": return "#e3f2fd";
    case "stairs": return "#f3e5f5";
    case "restroom": return "#fce4ec";
    case "corridor": return "#ddeef7";
    default: return "#ffffff";
  }
}

function getStrokeColor(room: Room, isHighlighted: boolean, isSelected: boolean): string {
  if (isSelected) return "#0a7ea4";
  if (isHighlighted) return "#00bfa5";
  switch (room.type) {
    case "corridor": return "#b5d5e6";
    case "elevator": return "#90caf9";
    case "stairs": return "#ce93d8";
    case "restroom": return "#f48fb1";
    case "entrance": return "#a5d6a7";
    default: return "#b0cfd9";
  }
}

function getRoomTypeIcon(room: Room): string {
  switch (room.type) {
    case "elevator": return "↕";
    case "stairs": return "╤";
    case "entrance": return "☞";
    case "restroom": return "WC";
    default: return "";
  }
}

interface FloorMapProps {
  containerWidth: number;
  containerHeight: number;
}

export default function FloorMap({ containerWidth, containerHeight }: FloorMapProps) {
  const colors = useColors();
  const {
    rooms,
    currentFloor,
    selectedRoom,
    setSelectedRoom,
    highlightedRooms,
    youAreHere,
    setDirectionsTarget,
  } = useHospital();

  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pulseStarted = useRef(false);

  React.useEffect(() => {
    if (youAreHere && !pulseStarted.current) {
      pulseStarted.current = true;
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, easing: Easing.out(Easing.ease), useNativeDriver: false }),
          Animated.timing(pulseAnim, { toValue: 0, duration: 800, easing: Easing.in(Easing.ease), useNativeDriver: false }),
        ])
      ).start();
    } else if (!youAreHere) {
      pulseStarted.current = false;
      pulseAnim.setValue(0);
    }
  }, [youAreHere]);

  const lastScale = useRef(scale);
  const lastTranslate = useRef({ x: translateX, y: translateY });
  const lastDistance = useRef<number | null>(null);
  const lastCenter = useRef<{ x: number; y: number } | null>(null);

  const floorRooms = useMemo(
    () => rooms.filter(r => r.floor === currentFloor),
    [rooms, currentFloor]
  );

  const initialScale = useMemo(() => {
    if (!containerWidth || !containerHeight) return 1;
    return Math.min(containerWidth / MAP_WIDTH, containerHeight / MAP_HEIGHT) * 0.9;
  }, [containerWidth, containerHeight]);

  const effectiveScale = scale * initialScale;
  const effectiveTX = translateX + (containerWidth - MAP_WIDTH * effectiveScale) / 2;
  const effectiveTY = translateY + (containerHeight - MAP_HEIGHT * effectiveScale) / 2;

  const beaconOnFloor = youAreHere?.floor === currentFloor;

  const handleZoom = useCallback((delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setScale(s => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s + delta)));
  }, []);

  const handleCenter = useCallback(() => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
  }, []);

  function touchDistance(touches: { pageX: number; pageY: number }[]) {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      lastScale.current = scale;
      lastTranslate.current = { x: translateX, y: translateY };
      lastDistance.current = null;
      lastCenter.current = null;
    },
    onPanResponderMove: e => {
      const touches = e.nativeEvent.touches;
      if (touches.length === 2) {
        const d = touchDistance([touches[0], touches[1]]);
        const cx = (touches[0].pageX + touches[1].pageX) / 2;
        const cy = (touches[0].pageY + touches[1].pageY) / 2;
        if (lastDistance.current !== null && lastCenter.current !== null) {
          const ratio = d / lastDistance.current;
          const ns = Math.min(MAX_SCALE, Math.max(MIN_SCALE, lastScale.current * ratio));
          setScale(ns);
          setTranslateX(lastTranslate.current.x + (cx - lastCenter.current.x));
          setTranslateY(lastTranslate.current.y + (cy - lastCenter.current.y));
        }
        lastDistance.current = d;
        lastCenter.current = { x: cx, y: cy };
        lastScale.current = scale;
        lastTranslate.current = { x: translateX, y: translateY };
      } else {
        setTranslateX(lastTranslate.current.x + e.nativeEvent.dx);
        setTranslateY(lastTranslate.current.y + e.nativeEvent.dy);
      }
    },
  }), [scale, translateX, translateY]);

  const handleRoomPress = useCallback((room: Room) => {
    if (room.type === "corridor") return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selectedRoom?.id === room.id) {
      setSelectedRoom(null);
      setDirectionsTarget(null);
    } else {
      setSelectedRoom(room);
    }
  }, [selectedRoom]);

  const gridLines = useMemo(() => {
    const lines = [];
    for (let x = 0; x <= MAP_WIDTH; x += 80) {
      lines.push(<Line key={`vg${x}`} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke="#dde8ed" strokeWidth={0.5} />);
    }
    for (let y = 0; y <= MAP_HEIGHT; y += 80) {
      lines.push(<Line key={`hg${y}`} x1={0} y1={y} x2={MAP_WIDTH} y2={y} stroke="#dde8ed" strokeWidth={0.5} />);
    }
    return lines;
  }, []);

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg width={containerWidth} height={containerHeight} viewBox={`0 0 ${containerWidth} ${containerHeight}`}>
        <G transform={`translate(${effectiveTX},${effectiveTY}) scale(${effectiveScale})`}>
          {/* Background */}
          <Rect x={0} y={0} width={MAP_WIDTH} height={MAP_HEIGHT} fill="#eaf4f8" rx={6} />
          {gridLines}

          {/* Outer building wall */}
          <Rect x={15} y={15} width={MAP_WIDTH - 30} height={MAP_HEIGHT - 60} fill="none" stroke="#9bbcc8" strokeWidth={3} rx={6} strokeDasharray="none" />

          {/* Rooms */}
          {floorRooms.map(room => {
            const isHighlighted = highlightedRooms.includes(room.id);
            const isSelected = selectedRoom?.id === room.id;
            const isNear = beaconOnFloor && youAreHere!.roomId === room.id;
            const fill = getRoomFill(room, isHighlighted, isSelected, isNear);
            const stroke = getStrokeColor(room, isHighlighted, isSelected);
            const sw = isSelected || isHighlighted ? 2 : room.type === "corridor" ? 0.5 : 1;
            const icon = getRoomTypeIcon(room);
            const isCorridor = room.type === "corridor";
            const fSize = room.width < 80 ? 7 : room.width < 130 ? 8.5 : 9.5;
            const labelY = room.y + room.height / 2 + (icon ? 7 : 4);

            return (
              <G key={room.id} onPress={() => handleRoomPress(room)}>
                <Rect
                  x={room.x}
                  y={room.y}
                  width={room.width}
                  height={room.height}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={sw}
                  rx={isCorridor ? 0 : 5}
                />
                {!isCorridor && icon ? (
                  <SvgText
                    x={room.x + room.width / 2}
                    y={room.y + room.height / 2 - 4}
                    textAnchor="middle"
                    fontSize={9}
                    fill={isSelected ? "#fff" : "#5a7a8a"}
                  >
                    {icon}
                  </SvgText>
                ) : null}
                {!isCorridor && (
                  <SvgText
                    x={room.x + room.width / 2}
                    y={labelY}
                    textAnchor="middle"
                    fontSize={fSize}
                    fontWeight={isSelected ? "700" : "500"}
                    fill={isSelected ? "#fff" : "#0d1b2a"}
                  >
                    {room.name}
                  </SvgText>
                )}
              </G>
            );
          })}

          {/* "You Are Here" beacon */}
          {beaconOnFloor && youAreHere && (
            <G>
              <Circle cx={youAreHere.x} cy={youAreHere.y} r={22} fill="#e53935" opacity={0.12} />
              <Circle cx={youAreHere.x} cy={youAreHere.y} r={14} fill="#e53935" opacity={0.2} />
              <Circle cx={youAreHere.x} cy={youAreHere.y} r={7} fill="#e53935" stroke="#fff" strokeWidth={2.5} />
            </G>
          )}
        </G>
      </Svg>

      {/* Map controls */}
      <View style={styles.controls} pointerEvents="box-none">
        <View style={[styles.controlGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity style={styles.ctrlBtn} onPress={() => handleZoom(0.4)}>
            <Feather name="plus" size={16} color={colors.foreground} />
          </TouchableOpacity>
          <View style={[styles.ctrlDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity style={styles.ctrlBtn} onPress={() => handleZoom(-0.4)}>
            <Feather name="minus" size={16} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.centerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={handleCenter}
        >
          <Feather name="crosshair" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Legend */}
      <View style={[styles.legend, { backgroundColor: colors.card + "ee", borderColor: colors.border }]} pointerEvents="none">
        <LegendDot color="#e3f2fd" label="Elevator" />
        <LegendDot color="#e8f5e9" label="Entrance" />
        <LegendDot color="#fce4ec" label="Restroom" />
        <LegendDot color="#f3e5f5" label="Stairs" />
        <LegendDot color="#00bfa5" label="Match" />
        {beaconOnFloor && <LegendDot color="#e53935" label="You" />}
      </View>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color, borderColor: "#c0d8e4" }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  controls: {
    position: "absolute",
    top: 12,
    right: 12,
    gap: 8,
    alignItems: "flex-end",
  },
  controlGroup: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  ctrlBtn: {
    width: 40,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  ctrlDivider: {
    height: 1,
    width: "100%",
  },
  centerBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  legend: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    maxWidth: 280,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  legendLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: "#5a7a8a",
  },
});
