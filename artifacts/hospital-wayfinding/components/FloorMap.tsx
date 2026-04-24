import React, { useMemo, useRef, useState } from "react";
import {
  Animated,
  GestureResponderEvent,
  Platform,
  PanResponder,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Svg, {
  Circle,
  G,
  Line,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { MAP_HEIGHT, MAP_WIDTH, Room } from "@/constants/mapData";
import { Feather } from "@expo/vector-icons";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

function getRoomFillColor(
  room: Room,
  isHighlighted: boolean,
  isSelected: boolean,
  isYouAreHere: boolean,
  colors: ReturnType<typeof useColors>
): string {
  if (isSelected) return colors.mapRoomSelected;
  if (isHighlighted) return colors.mapRoomHighlight;
  if (isYouAreHere) return "#fff3e0";
  switch (room.type) {
    case "entrance": return "#e8f5e9";
    case "elevator": return "#e3f2fd";
    case "stairs": return "#f3e5f5";
    case "restroom": return "#fce4ec";
    case "corridor": return colors.mapCorridor;
    default: return colors.mapRoom;
  }
}

function getRoomIcon(room: Room): string {
  switch (room.type) {
    case "elevator": return "↑↓";
    case "stairs": return "▲";
    case "entrance": return "⬆";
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

  const lastScale = useRef(scale);
  const lastTranslate = useRef({ x: translateX, y: translateY });
  const lastDistance = useRef<number | null>(null);
  const lastCenter = useRef<{ x: number; y: number } | null>(null);

  const floorRooms = useMemo(() => rooms.filter(r => r.floor === currentFloor), [rooms, currentFloor]);

  const initialScale = useMemo(() => {
    if (containerWidth === 0 || containerHeight === 0) return 1;
    return Math.min(containerWidth / MAP_WIDTH, containerHeight / MAP_HEIGHT) * 0.92;
  }, [containerWidth, containerHeight]);

  const effectiveScale = scale * initialScale;
  const effectiveTX = translateX + (containerWidth - MAP_WIDTH * effectiveScale) / 2;
  const effectiveTY = translateY + (containerHeight - MAP_HEIGHT * effectiveScale) / 2;

  function distance(touches: { pageX: number; pageY: number }[]) {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      lastScale.current = scale;
      lastTranslate.current = { x: translateX, y: translateY };
      lastDistance.current = null;
      lastCenter.current = null;
    },
    onPanResponderMove: (e) => {
      const touches = e.nativeEvent.touches;
      if (touches.length === 2) {
        const d = distance([touches[0], touches[1]]);
        const cx = (touches[0].pageX + touches[1].pageX) / 2;
        const cy = (touches[0].pageY + touches[1].pageY) / 2;
        if (lastDistance.current !== null && lastCenter.current !== null) {
          const scaleChange = d / lastDistance.current;
          const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, lastScale.current * scaleChange));
          setScale(newScale);
          const dx = cx - lastCenter.current.x;
          const dy = cy - lastCenter.current.y;
          setTranslateX(lastTranslate.current.x + dx);
          setTranslateY(lastTranslate.current.y + dy);
        }
        lastDistance.current = d;
        lastCenter.current = { x: cx, y: cy };
        lastScale.current = scale;
        lastTranslate.current = { x: translateX, y: translateY };
      } else if (touches.length === 1) {
        setTranslateX(lastTranslate.current.x + e.nativeEvent.dx);
        setTranslateY(lastTranslate.current.y + e.nativeEvent.dy);
      }
    },
  }), [scale, translateX, translateY]);

  function handleRoomPress(room: Room) {
    if (selectedRoom?.id === room.id) {
      setSelectedRoom(null);
      setDirectionsTarget(null);
    } else {
      setSelectedRoom(room);
    }
  }

  const gridLines = useMemo(() => {
    const lines = [];
    for (let x = 0; x <= MAP_WIDTH; x += 50) {
      lines.push(<Line key={`vg${x}`} x1={x} y1={0} x2={x} y2={MAP_HEIGHT} stroke={colors.mapGrid} strokeWidth={0.5} />);
    }
    for (let y = 0; y <= MAP_HEIGHT; y += 50) {
      lines.push(<Line key={`hg${y}`} x1={0} y1={y} x2={MAP_WIDTH} y2={y} stroke={colors.mapGrid} strokeWidth={0.5} />);
    }
    return lines;
  }, [colors]);

  const beaconOnThisFloor = youAreHere && youAreHere.floor === currentFloor;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg
        width={containerWidth}
        height={containerHeight}
        viewBox={`0 0 ${containerWidth} ${containerHeight}`}
      >
        <G transform={`translate(${effectiveTX}, ${effectiveTY}) scale(${effectiveScale})`}>
          <Rect x={0} y={0} width={MAP_WIDTH} height={MAP_HEIGHT} fill={colors.mapBackground} rx={4} />
          {gridLines}

          {floorRooms.map(room => {
            const isHighlighted = highlightedRooms.includes(room.id);
            const isSelected = selectedRoom?.id === room.id;
            const isYouAreHere = beaconOnThisFloor ? youAreHere!.roomId === room.id : false;
            const fill = getRoomFillColor(room, isHighlighted, isSelected, isYouAreHere, colors);
            const strokeColor = isSelected
              ? colors.primary
              : isHighlighted
              ? colors.accent
              : colors.mapWall;
            const strokeWidth = isSelected || isHighlighted ? 2.5 : 1;
            const icon = getRoomIcon(room);
            const fontSize = room.width < 80 ? 7 : room.width < 120 ? 8 : 9;

            return (
              <G
                key={room.id}
                onPress={() => handleRoomPress(room)}
              >
                <Rect
                  x={room.x}
                  y={room.y}
                  width={room.width}
                  height={room.height}
                  fill={fill}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  rx={4}
                />
                {icon ? (
                  <SvgText
                    x={room.x + room.width / 2}
                    y={room.y + room.height / 2 - 4}
                    textAnchor="middle"
                    fontSize={10}
                    fill={isSelected ? "#fff" : colors.mutedForeground}
                  >
                    {icon}
                  </SvgText>
                ) : null}
                <SvgText
                  x={room.x + room.width / 2}
                  y={room.y + room.height / 2 + (icon ? 8 : 4)}
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontWeight={isSelected ? "700" : "500"}
                  fill={isSelected ? "#fff" : colors.foreground}
                  numberOfLines={2}
                >
                  {room.name}
                </SvgText>
              </G>
            );
          })}

          {beaconOnThisFloor && youAreHere && (
            <G>
              <Circle
                cx={youAreHere.x}
                cy={youAreHere.y}
                r={18}
                fill={colors.mapYouAreHere}
                opacity={0.2}
              />
              <Circle
                cx={youAreHere.x}
                cy={youAreHere.y}
                r={8}
                fill={colors.mapYouAreHere}
                stroke="#fff"
                strokeWidth={2}
              />
            </G>
          )}
        </G>
      </Svg>

      <View style={styles.compassContainer} pointerEvents="none">
        <View style={[styles.compass, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SvgCompass color={colors.primary} />
        </View>
      </View>
    </View>
  );
}

function SvgCompass({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <G transform="translate(12,12)">
        <Line x1={0} y1={-8} x2={0} y2={8} stroke={color} strokeWidth={1.5} />
        <Line x1={-8} y1={0} x2={8} y2={0} stroke="#aaa" strokeWidth={1.5} />
        <Circle cx={0} cy={0} r={2} fill={color} />
        <SvgText x={0} y={-10} textAnchor="middle" fontSize={6} fontWeight="700" fill={color}>N</SvgText>
      </G>
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  compassContainer: {
    position: "absolute",
    top: 12,
    right: 12,
  },
  compass: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
