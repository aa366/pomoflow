import { useState } from "react";
import { Download, Trash2 } from "lucide-react-native";
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { DurationStepper, type DurationName } from "../../components/settings/DurationStepper";
import { SettingToggle } from "../../components/settings/SettingToggle";
import { accents, useAppTheme } from "../../theme/theme";
import { useAppData } from "../../context/AppDataContext";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useAppStore } from "../../store/appStore";

type Preference = "Notifications" | "Keep Screen Awake" | "Auto-start Breaks";

const durationLimits: Record<DurationName, { min: number; max: number; step: number }> = {
  Work: { min: 5, max: 180, step: 5 },
  "Short Break": { min: 1, max: 60, step: 1 },
  "Long Break": { min: 5, max: 60, step: 5 },
};

export default function Settings() {
  const { name, colors } = useAppTheme();
  const { sessionTypes, logs, addSessionType, removeSessionType } = useAppData();
  const durations = useAppStore((state) => state.durations);
  const setDuration = useAppStore((state) => state.setDuration);
  const setTheme = useAppStore((state) => state.setTheme);
  const [typeModal, setTypeModal] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [typeColor, setTypeColor] = useState(accents.study);
  const [typeError, setTypeError] = useState("");
  const [preferences, setPreferences] = useState<Record<Preference, boolean>>({
    Notifications: true,
    "Keep Screen Awake": true,
    "Auto-start Breaks": false,
  });

  function adjust(label: DurationName, direction: -1 | 1) {
    const limits = durationLimits[label];
    setDuration(label, Math.min(limits.max, Math.max(limits.min, durations[label] + direction * limits.step)));
  }

  function togglePreference(label: Preference) {
    setPreferences((current) => {
      const next = !current[label];
      if (label === "Keep Screen Awake") {
        if (next) void activateKeepAwakeAsync("wenut");
        else deactivateKeepAwake("wenut");
      }
      return { ...current, [label]: next };
    });
  }

  async function exportCsv() {
    try {
      const header = "Date,Type,Hours,Note";
      const rows = logs.map((entry) => {
        const type = sessionTypes.find((item) => item.id === entry.typeId)?.name ?? "Other";
        const note = entry.note.replace(/"/g, '""');
        return `"${entry.date}","${type}",${entry.hours},"${note}"`;
      });
      const fileUri = `${FileSystem.cacheDirectory}wenut-sessions.csv`;
      await FileSystem.writeAsStringAsync(fileUri, [header, ...rows].join("\n"), {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: "Export Wenut sessions",
        UTI: "public.comma-separated-text",
      });
    } catch {
      Alert.alert("Export failed", "Wenut could not create the CSV file.");
    }
  }

  function saveSessionType() {
    const cleanName = typeName.trim();
    if (!cleanName) {
      setTypeError("Enter a session type name.");
      return;
    }
    if (sessionTypes.some((item) => item.name.toLowerCase() === cleanName.toLowerCase())) {
      setTypeError("That session type already exists.");
      return;
    }
    addSessionType({
      id: `custom-${Date.now()}`,
      name: cleanName,
      color: typeColor,
      isRest: false,
    });
    setTypeName("");
    setTypeColor(accents.study);
    setTypeError("");
    setTypeModal(false);
  }

  return (
    <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
      {/* Settings Screen - Shared app header */}
      <AppHeader />
      <View className="px-5 pb-24">
        {/* Settings Screen - Title */}
        <Text className="mb-4 text-[28px] font-bold" style={{ color: colors.text }}>Settings</Text>

        {/* Settings Screen - Timer duration steppers */}
        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Timer Durations</Text>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {(Object.keys(durations) as DurationName[]).map((label) => (
            <DurationStepper
              key={label}
              name={label}
              value={durations[label]}
              textColor={colors.text}
              elevatedColor={colors.elevated}
              outlineColor={colors.outline}
              onDecrease={() => adjust(label, -1)}
              onIncrease={() => adjust(label, 1)}
            />
          ))}
        </View>

        {/* Settings Screen - Session type manager */}
        <View className="mb-2 flex-row justify-between px-1">
          <Text className="text-xs" style={{ color: colors.muted }}>Manage Types</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Add session type" onPress={() => setTypeModal(true)} className="h-11 justify-center">
            <Text className="text-xs font-semibold" style={{ color: accents.amber }}>+ Add Type</Text>
          </Pressable>
        </View>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {sessionTypes.map((item) => (
            <View key={item.id} className="h-14 flex-row items-center border-b px-4" style={{ borderColor: colors.outline }}>
              <View className="mr-3 h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <Text className="flex-1 text-sm" style={{ color: colors.text }}>{item.name}</Text>
              {!["work", "study", "reading", "coding", "rest"].includes(item.id) ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.name}`} onPress={() => removeSessionType(item.id)} className="h-11 w-11 items-center justify-center">
                  <Trash2 size={18} color="#F87171" />
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>

        {/* Settings Screen - Preferences */}
        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Preferences</Text>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {(Object.keys(preferences) as Preference[]).map((label) => (
            <SettingToggle
              key={label}
              label={label}
              enabled={preferences[label]}
              textColor={colors.text}
              containerColor={colors.container}
              outlineColor={colors.outline}
              onToggle={() => togglePreference(label)}
            />
          ))}
          <View className="h-16 flex-row items-center justify-between px-4">
            <Text className="text-sm" style={{ color: colors.text }}>Appearance</Text>
            <View className="h-11 w-[152px] flex-row rounded-full border p-1" style={{ borderColor: colors.outline, backgroundColor: colors.elevated }}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: name === "light" }}
                onPress={() => setTheme("light")}
                className="flex-1 items-center justify-center rounded-full"
                style={name === "light" ? { backgroundColor: colors.container } : undefined}
              >
                <Text className="text-xs font-semibold" style={{ color: name === "light" ? accents.amber : colors.muted }}>Light</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: name === "dark" }}
                onPress={() => setTheme("dark")}
                className="flex-1 items-center justify-center rounded-full"
                style={name === "dark" ? { backgroundColor: colors.container } : undefined}
              >
                <Text className="text-xs font-semibold" style={{ color: name === "dark" ? accents.amber : colors.muted }}>Dark</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Settings Screen - CSV export */}
        <Pressable accessibilityRole="button" accessibilityLabel="Export session log as CSV" onPress={() => void exportCsv()} className="h-12 flex-row items-center justify-center rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          <Download size={20} color={colors.text} />
          <Text className="ml-2 text-sm font-semibold" style={{ color: colors.text }}>Export Log (CSV)</Text>
        </Pressable>
      </View>

      {/* Settings Screen - Add session type modal */}
      <Modal transparent visible={typeModal} animationType="fade" onRequestClose={() => setTypeModal(false)}>
        <Pressable className="flex-1 justify-end bg-black/50" onPress={() => setTypeModal(false)}>
          <Pressable className="rounded-t-3xl px-5 pb-8 pt-5" style={{ backgroundColor: colors.surface }} onPress={(event) => event.stopPropagation()}>
            <Text className="mb-4 text-xl font-bold" style={{ color: colors.text }}>Add Session Type</Text>
            <TextInput
              value={typeName}
              onChangeText={setTypeName}
              placeholder="Type name"
              placeholderTextColor={colors.muted}
              maxLength={30}
              className="h-12 rounded-xl border px-3"
              style={{ borderColor: colors.outline, color: colors.text, backgroundColor: colors.container }}
            />
            <Text className="mb-2 mt-4 text-xs" style={{ color: colors.muted }}>Color</Text>
            <View className="mb-4 flex-row gap-3">
              {[accents.amber, accents.study, accents.coding, accents.reading, accents.teal].map((color) => (
                <Pressable
                  key={color}
                  accessibilityRole="button"
                  accessibilityLabel={`Choose color ${color}`}
                  onPress={() => setTypeColor(color)}
                  className="h-11 w-11 items-center justify-center rounded-full border"
                  style={{ borderColor: typeColor === color ? colors.text : "transparent", backgroundColor: color }}
                />
              ))}
            </View>
            {typeError ? <Text className="mb-2 text-xs" style={{ color: "#F87171" }}>{typeError}</Text> : null}
            <Pressable onPress={saveSessionType} className="h-12 items-center justify-center rounded-xl" style={{ backgroundColor: accents.amber }}>
              <Text className="font-bold" style={{ color: name === "dark" ? "#2A1700" : "#FFFFFF" }}>Add Type</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}
