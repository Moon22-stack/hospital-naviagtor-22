import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useHospital } from "@/context/HospitalContext";
import { QR_PREFIX } from "@/context/HospitalContext";
import * as Haptics from "expo-haptics";

interface Props {
  visible: boolean;
  onClose: () => void;
  onLocationSet: (roomName: string) => void;
}

export default function QRScanner({ visible, onClose, onLocationSet }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setLocationFromQR } = useHospital();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const scanLock = useRef(false);

  // Animated scanning line
  const scanLine = useRef(new Animated.Value(0)).current;
  const scanLoop = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (visible) {
      setScanned(false);
      setStatusMsg("");
      scanLock.current = false;
      scanLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLine, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scanLine, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
      scanLoop.current.start();
    } else {
      scanLoop.current?.stop();
      scanLine.setValue(0);
    }
    return () => scanLoop.current?.stop();
  }, [visible]);

  const handleBarCodeScanned = useCallback(({ data }: { data: string }) => {
    if (scanLock.current || scanned) return;
    scanLock.current = true;

    // Accept both full URL format and bare room ID
    let roomId = data;
    if (data.startsWith(QR_PREFIX)) {
      roomId = data.replace(QR_PREFIX, "");
    }

    const room = setLocationFromQR(roomId);
    if (room) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScanned(true);
      setStatusMsg(`📍 Located at: ${room.name}`);
      setTimeout(() => {
        onLocationSet(room.name);
        onClose();
      }, 1400);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStatusMsg("⚠️ Unknown QR code — try another");
      setTimeout(() => {
        scanLock.current = false;
        setStatusMsg("");
      }, 2000);
    }
  }, [scanned, setLocationFromQR, onLocationSet, onClose]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (!visible) return null;

  // Web — camera not supported, show a friendly message
  if (Platform.OS === "web") {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={[styles.webFallback, { backgroundColor: colors.background }]}>
          <View style={[styles.webCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.webIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name="camera-off" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.webTitle, { color: colors.foreground }]}>Camera Not Available</Text>
            <Text style={[styles.webSub, { color: colors.mutedForeground }]}>
              QR scanning requires the mobile app.{"\n"}On iOS/Android, scan the QR codes placed around the hospital to set your location automatically.
            </Text>
            <Text style={[styles.webHint, { color: colors.mutedForeground }]}>
              QR code format:{"\n"}
              <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>citygen://room/{'<'}roomId{'>'}</Text>
            </Text>
            <TouchableOpacity
              style={[styles.closeWebBtn, { backgroundColor: colors.primary }]}
              onPress={onClose}
            >
              <Text style={styles.closeWebBtnText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  // Native — real camera scanner
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {!permission?.granted ? (
          <View style={[styles.permissionView, { backgroundColor: colors.background, paddingTop: topPad }]}>
            <View style={[styles.permIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name="camera" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.permTitle, { color: colors.foreground }]}>Camera Access Needed</Text>
            <Text style={[styles.permSub, { color: colors.mutedForeground }]}>
              To scan location QR codes, please allow camera access.
            </Text>
            <TouchableOpacity
              style={[styles.permBtn, { backgroundColor: colors.primary }]}
              onPress={requestPermission}
            >
              <Text style={styles.permBtnText}>Allow Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={styles.cancelLink}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cameraContainer}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            />

            {/* Dark overlay with clear scan zone */}
            <View style={styles.overlay}>
              {/* Top dark area */}
              <View style={[styles.overlaySection, { flex: 1 }]} />
              {/* Middle row */}
              <View style={styles.middleRow}>
                <View style={[styles.overlaySection, { width: 48 }]} />
                {/* Scan frame */}
                <View style={styles.scanFrame}>
                  <Corner pos="tl" color={scanned ? "#00e676" : "#fff"} />
                  <Corner pos="tr" color={scanned ? "#00e676" : "#fff"} />
                  <Corner pos="bl" color={scanned ? "#00e676" : "#fff"} />
                  <Corner pos="br" color={scanned ? "#00e676" : "#fff"} />
                  {/* Scanning line */}
                  {!scanned && (
                    <Animated.View
                      style={[
                        styles.scanLineBar,
                        {
                          transform: [{
                            translateY: scanLine.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, 220],
                            }),
                          }],
                        },
                      ]}
                    />
                  )}
                  {scanned && (
                    <View style={styles.successOverlay}>
                      <Feather name="check-circle" size={52} color="#00e676" />
                    </View>
                  )}
                </View>
                <View style={[styles.overlaySection, { width: 48 }]} />
              </View>
              {/* Bottom dark area with instructions */}
              <View style={[styles.overlaySection, { flex: 1, justifyContent: "flex-start", paddingTop: 28 }]}>
                {statusMsg ? (
                  <View style={[styles.statusBubble, { backgroundColor: scanned ? "#00c853" : "#f44336" }]}>
                    <Text style={styles.statusText}>{statusMsg}</Text>
                  </View>
                ) : (
                  <Text style={styles.instructions}>
                    Point your camera at the QR code{"\n"}posted at your current location
                  </Text>
                )}
              </View>
            </View>

            {/* Close button */}
            <View style={[styles.topBar, { paddingTop: topPad }]}>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Feather name="x" size={20} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.topBarTitle}>Scan Location QR</Text>
              <View style={{ width: 40 }} />
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

function Corner({ pos, color }: { pos: "tl" | "tr" | "bl" | "br"; color: string }) {
  const isTop = pos === "tl" || pos === "tr";
  const isLeft = pos === "tl" || pos === "bl";
  return (
    <View style={[
      styles.corner,
      isTop ? { top: 0 } : { bottom: 0 },
      isLeft ? { left: 0 } : { right: 0 },
    ]}>
      <View style={[
        styles.cornerH,
        { backgroundColor: color, top: 0 },
        isLeft ? { left: 0 } : { right: 0 },
      ]} />
      <View style={[
        styles.cornerV,
        { backgroundColor: color },
        isTop ? { top: 0 } : { bottom: 0 },
        isLeft ? { left: 0 } : { right: 0 },
      ]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  cameraContainer: { flex: 1 },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
  },
  overlaySection: {
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.62)",
    alignItems: "center",
  },
  middleRow: {
    flexDirection: "row",
    height: 240,
  },
  scanFrame: {
    width: 240,
    height: 240,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
  },
  cornerH: {
    position: "absolute",
    width: 28,
    height: 3,
    borderRadius: 2,
  },
  cornerV: {
    position: "absolute",
    width: 3,
    height: 28,
    borderRadius: 2,
  },
  scanLineBar: {
    position: "absolute",
    left: 8,
    right: 8,
    height: 2,
    backgroundColor: "#00bfa5",
    borderRadius: 1,
    opacity: 0.85,
    shadowColor: "#00bfa5",
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,230,118,0.12)",
  },
  instructions: {
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  statusBubble: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  statusText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topBarTitle: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  closeBtn: {
    width: 40,
    height: 40,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  permissionView: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  permIcon: {
    width: 88,
    height: 88,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  permTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  permSub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  permBtn: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  permBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  cancelLink: { marginTop: 4 },
  cancelText: { fontSize: 14, fontFamily: "Inter_400Regular" },

  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  webCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    gap: 14,
    alignItems: "center",
  },
  webIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  webTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  webSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  webHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  closeWebBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  closeWebBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
