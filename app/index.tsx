import React, {useEffect} from "react";
import {Pressable, StyleSheet, Text, View} from "react-native";
import {LogLevel, OneSignal} from "react-native-onesignal";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export default function Index() {
  const { top, bottom } = useSafeAreaInsets();

  useEffect(() => {
    OneSignal.Debug.setLogLevel(LogLevel.Verbose);
    OneSignal.initialize("your-onesignal-app-id");
    OneSignal.Notifications.requestPermission(false);
    OneSignal.LiveActivities.setupDefault();
  }, []);

  const startActivity = () => {
    const activityId = "my_activity_id";
    const attributes = { title: "Started In-App" };
    const content = {
      message: { en: "Live Activity started from app" },
      intValue: 7,
      doubleValue: 2.1,
      boolValue: true,
    };
    OneSignal.LiveActivities.startDefault(activityId, attributes, content);
  };

  const updateActivity = () => {
    const activityId = "my_activity_id";
    const attributes = { title: "Updated In-App" };
    const content = {
      message: { en: "Live Activity updated from app" },
      intValue: 12,
      doubleValue: 3.14,
      boolValue: false,
    };
    OneSignal.LiveActivities.startDefault(activityId, attributes, content);
  };

  return (
    <View style={[styles.root, { paddingTop: top }]}>
      <View style={styles.content}>
        <Text style={styles.appLabel}>LiveAct Demo</Text>
        <Text style={styles.subtitle}>
          Start a short timer and see how a Live Activity appears next to the
          notch in real time.
        </Text>

        <View style={styles.previewWrapper}>
          <View style={styles.dynamicIsland}>
            <View style={styles.clockWrapper}>
              <Text style={styles.clockEmoji}>⏱</Text>
            </View>
            <Text style={styles.activityText}>5 min</Text>
          </View>
        </View>
      </View>

      <View style={[styles.bottomPanel, { paddingBottom: bottom }]}>
        <Pressable style={styles.primaryButton} onPress={startActivity}>
          <Text style={styles.primaryButtonText}>Start Live Activity</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={updateActivity}>
          <Text style={styles.secondaryButtonText}>Update Live Activity</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ECECEF",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  appLabel: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: "#6A6A6C",
    maxWidth: 340,
  },
  previewWrapper: {
    marginTop: 32,
  },
  dynamicIsland: {
    width: "80%",
    alignSelf: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 32,
    backgroundColor: "#101118",
    borderWidth: 1,
    borderColor: "#262837",
  },
  clockWrapper: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  clockEmoji: {
    fontSize: 16,
  },
  activityText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "500",
  },
  bottomPanel: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 14,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
  },
  primaryButton: {
    backgroundColor: "#111111",
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "#F2F2F7",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  secondaryButtonText: {
    color: "#333333",
    fontSize: 16,
    fontWeight: "500",
  },
});
