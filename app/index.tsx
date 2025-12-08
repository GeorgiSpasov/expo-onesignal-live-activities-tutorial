import DateTimePicker from "@react-native-community/datetimepicker";
import React, {useEffect, useState} from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {LogLevel, OneSignal} from "react-native-onesignal";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export default function Index() {
  const { top, bottom } = useSafeAreaInsets();

  const [attributes, setAttributes] = useState({
    airline: "Acme Air",
    flightNumber: "OC815",
    departureAirport: "SFO",
    arrivalAirport: "LAX",
  });

  const [content, setContent] = useState({
    gate: "B12",
    status: "On time", // e.g. "On time", "Delayed", "Boarding"
  });

  const [departureTime, setDepartureTime] = useState(
    new Date(Date.now() + 50 * 60 * 1000)
  );

  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    OneSignal.Debug.setLogLevel(LogLevel.Verbose);
    OneSignal.initialize("your-onesignal-app-id");
    OneSignal.Notifications.requestPermission(false);
    OneSignal.LiveActivities.setupDefault();
  }, []);

  const startActivity = () => {
    const activityId = "my_activity_id";
    const departureTimestamp = departureTime.getTime();

    const attrPayload = {
      airline: attributes.airline,
      flightNumber: attributes.flightNumber,
      departureAirport: attributes.departureAirport,
      arrivalAirport: attributes.arrivalAirport,
    };

    const contentPayload = {
      gate: content.gate,
      departureTime: departureTimestamp,
      status: content.status,
    };

    OneSignal.LiveActivities.startDefault(
      activityId,
      attrPayload,
      contentPayload
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.root, { paddingTop: top }]}
    >
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.appLabel}>LiveAct Demo</Text>
        <Text style={styles.subtitle}>
          Edit the flight data below and start a Live Activity to see it on the
          Lock Screen / Dynamic Island.
        </Text>

        {/* Attributes section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Attributes</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Airline</Text>
            <TextInput
              style={styles.input}
              value={attributes.airline}
              onChangeText={(text) =>
                setAttributes((prev) => ({ ...prev, airline: text }))
              }
              placeholder="Acme Air"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Flight number</Text>
            <TextInput
              style={styles.input}
              value={attributes.flightNumber}
              onChangeText={(text) =>
                setAttributes((prev) => ({ ...prev, flightNumber: text }))
              }
              placeholder="OC815"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.rowItem]}>
              <Text style={styles.label}>Departure airport</Text>
              <TextInput
                style={styles.input}
                value={attributes.departureAirport}
                onChangeText={(text) =>
                  setAttributes((prev) => ({ ...prev, departureAirport: text }))
                }
                placeholder="SFO"
                autoCapitalize="characters"
              />
            </View>

            <View style={[styles.field, styles.rowItem]}>
              <Text style={styles.label}>Arrival airport</Text>
              <TextInput
                style={styles.input}
                value={attributes.arrivalAirport}
                onChangeText={(text) =>
                  setAttributes((prev) => ({ ...prev, arrivalAirport: text }))
                }
                placeholder="LAX"
                autoCapitalize="characters"
              />
            </View>
          </View>
        </View>

        {/* Content section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Gate</Text>
            <TextInput
              style={styles.input}
              value={content.gate}
              onChangeText={(text) =>
                setContent((prev) => ({ ...prev, gate: text }))
              }
              placeholder="B12"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Departure time</Text>

            <Pressable style={styles.input} onPress={() => setShowPicker(true)}>
              <Text>
                {departureTime.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </Pressable>

            {showPicker && (
              <DateTimePicker
                value={departureTime}
                mode="time"
                display="spinner"
                themeVariant="light"
                onChange={(_, selected) => {
                  setShowPicker(false);
                  if (selected) {
                    const now = new Date();
                    const dt = new Date(now);
                    dt.setHours(selected.getHours());
                    dt.setMinutes(selected.getMinutes());
                    dt.setSeconds(0);
                    setDepartureTime(dt);
                  }
                }}
                style={styles.timePicker}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Status</Text>
            <TextInput
              style={styles.input}
              value={content.status}
              onChangeText={(text) =>
                setContent((prev) => ({ ...prev, status: text }))
              }
              placeholder="Boarding"
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomPanel, { paddingBottom: bottom }]}>
        <Pressable style={styles.primaryButton} onPress={startActivity}>
          <Text style={styles.primaryButtonText}>Start Live Activity</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    fontSize: 14,
    lineHeight: 20,
    color: "#6A6A6C",
  },
  section: {
    marginTop: 24,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
    color: "#111111",
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#6A6A6C",
    marginBottom: 4,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#F9F9FB",
    fontSize: 14,
    color: "#111111",
  },
  timePicker: {
    position: "absolute",
    top: -200,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    backgroundColor: "#f9f9fbd2",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  rowItem: {
    flex: 1,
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
});
