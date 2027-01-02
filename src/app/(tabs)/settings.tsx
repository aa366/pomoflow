import { useState } from "react";
import { Download, Trash2 } from "lucide-react-native";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { DurationStepper, type DurationName } from "../../components/settings/DurationStepper";
import { SettingToggle } from "../../components/settings/SettingToggle";
import { accents, useAppTheme } from "../../theme/theme";
import { useAppData } from "../../context/AppDataContext";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useAppStore } from "../../store/appStore";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { ColorPicker } from "../../components/ui/ColorPicker";
import * as DocumentPicker from "expo-document-picker";
import { Link } from "expo-router";
import { useTimerStore } from "../../store/timerStore";
import { stopCompletionSound } from "../../lib/audio";
import { dismissTimerNotification } from "../../lib/notifications";

type Preference = "Notifications" | "Keep Screen Awake" | "Auto-start Breaks";

const durationLimits: Record<DurationName, { min: number; max: number; step: number }> = {
  Focus: { min: 5, max: 180, step: 5 },
  "Short Break": { min: 1, max: 60, step: 1 },
  "Long Break": { min: 5, max: 60, step: 5 },
};

export default function Settings() {
  const { name, colors } = useAppTheme();
  const { managedTypes, logs, addSessionType, addLog, removeSessionType, resetAppData } = useAppData();
  const durations = useAppStore((state) => state.durations);
  const setDuration = useAppStore((state) => state.setDuration);
  const setTheme = useAppStore((state) => state.setTheme);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useAppStore((state) => state.setNotificationsEnabled);
  const resetPreferences = useAppStore((state) => state.resetPreferences);
  const resetTimer = useTimerStore((state) => state.resetTimer);
  const [typeModal, setTypeModal] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [typeColor, setTypeColor] = useState(accents.study);
  const [typeError, setTypeError] = useState("");
  const [typeToDelete, setTypeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [colorPickerRevision, setColorPickerRevision] = useState(0);
  const [resetConfirmationVisible, setResetConfirmationVisible] = useState(false);
  const [preferences, setPreferences] = useState<Record<Preference, boolean>>({
    Notifications: notificationsEnabled,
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
      if (label === "Notifications") setNotificationsEnabled(next);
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
        const type = managedTypes.find((item) => item.id === entry.typeId)?.name ?? "General";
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

  async function exportBackup() {
    try {
      const backup = {
        version: 1,
        exportedAt: new Date().toISOString(),
        preferences: {
          theme: name,
          durations,
          notificationsEnabled,
        },
        sessionTypes: managedTypes,
        logs,
      };
      const fileUri = `${FileSystem.cacheDirectory}wenut-backup.json`;
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(backup, null, 2), {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Sharing.shareAsync(fileUri, {
        mimeType: "application/json",
        dialogTitle: "Export Wenut backup",
        UTI: "public.json",
      });
    } catch {
      Alert.alert("Backup failed", "Wenut could not create the backup file.");
    }
  }

  async function importBackup() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset) return;
      const text = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid backup");
      const backup = parsed as {
        preferences?: {
          theme?: "light" | "dark";
          durations?: Partial<Record<DurationName, number>>;
          notificationsEnabled?: boolean;
        };
        sessionTypes?: { id: string; name: string; color: string; isRest: boolean }[];
        logs?: { id: string; date: string; typeId: string; hours: number; note: string }[];
      };
      if (backup.preferences?.theme) setTheme(backup.preferences.theme);
      if (backup.preferences?.durations) {
        (Object.keys(backup.preferences.durations) as DurationName[]).forEach((label) => {
          const value = backup.preferences?.durations?.[label];
          if (typeof value === "number") setDuration(label, value);
        });
      }
      if (typeof backup.preferences?.notificationsEnabled === "boolean") {
        setNotificationsEnabled(backup.preferences.notificationsEnabled);
      }
      backup.sessionTypes?.forEach((type) => {
        if (type.id !== "general") addSessionType(type);
      });
      backup.logs?.forEach((entry) => addLog(entry));
      Alert.alert("Backup restored", "Wenut restored the supported app data.");
    } catch {
      Alert.alert("Restore failed", "The selected file is not a valid Wenut backup.");
    }
  }

  async function resetAllAppData() {
    // Stop active timer side effects before clearing persisted state and database records.
    stopCompletionSound();
    deactivateKeepAwake("wenut");
    await dismissTimerNotification();
    await Promise.all([
      useAppStore.persist.clearStorage(),
      useTimerStore.persist.clearStorage(),
    ]);

    resetAppData();
    resetPreferences();
    resetTimer();
    setPreferences({
      Notifications: true,
      "Keep Screen Awake": true,
      "Auto-start Breaks": false,
    });
    setResetConfirmationVisible(false);
    Alert.alert("App reset", "Wenut restored its original timer, preferences, types, and empty log.");
  }

  function saveSessionType() {
    const cleanName = typeName.trim();
    if (!cleanName) {
      setTypeError("Enter a session type name.");
      return;
    }
    if (cleanName.toLowerCase() === "general") {
      setTypeError("General is reserved as the fallback type.");
      return;
    }
    if (managedTypes.some((item) => item.name.toLowerCase() === cleanName.toLowerCase())) {
      setTypeError("That session type already exists.");
      return;
    }
    addSessionType({
      id: `custom-${Date.now()}`,
      name: cleanName,
      color: typeColor.toUpperCase(),
      isRest: false,
    });
    setTypeName("");
    setTypeColor(accents.study);
    setTypeError("");
    setTypeModal(false);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ backgroundColor: colors.surface }}
    >
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.surface }}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    >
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
          {managedTypes.map((item) => (
            <View key={item.id} className="h-14 flex-row items-center border-b px-4" style={{ borderColor: colors.outline }}>
              <View className="mr-3 h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <Text className="flex-1 text-sm" numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text }}>{item.name}</Text>
              {item.id !== "general" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.name}`}
                  onPress={() => setTypeToDelete({ id: item.id, name: item.name })}
                  className="h-11 w-11 items-center justify-center"
                >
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

        {/* Settings Screen - Sound page */}
        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Sound</Text>
        <Link href="/sound" asChild>
          <Pressable accessibilityRole="button" className="mb-5 h-14 flex-row items-center justify-between rounded-2xl border px-4" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
            <View>
              <Text className="text-sm" style={{ color: colors.text }}>Timer Completion Sound</Text>
              <Text className="mt-1 text-xs" style={{ color: colors.muted }}>Choose built-in or local audio</Text>
            </View>
            <Text className="text-lg" style={{ color: accents.amber }}>›</Text>
          </Pressable>
        </Link>

        {/* Settings Screen - Backup and restore */}
        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Backup</Text>
        <View className="mb-5 flex-row gap-3">
          <Pressable accessibilityRole="button" onPress={() => void exportBackup()} className="h-12 flex-1 items-center justify-center rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
            <Text className="text-sm font-semibold" style={{ color: colors.text }}>Export App</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void importBackup()} className="h-12 flex-1 items-center justify-center rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
            <Text className="text-sm font-semibold" style={{ color: colors.text }}>Restore Backup</Text>
          </Pressable>
        </View>

        {/* Settings Screen - CSV export */}
        <Pressable accessibilityRole="button" accessibilityLabel="Export session log as CSV" onPress={() => void exportCsv()} className="h-12 flex-row items-center justify-center rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          <Download size={20} color={colors.text} />
          <Text className="ml-2 text-sm font-semibold" style={{ color: colors.text }}>Export Log (CSV)</Text>
        </Pressable>

        {/* Settings Screen - Complete app reset */}
        <Text className="mb-2 mt-5 px-1 text-xs" style={{ color: "#F87171" }}>Danger Zone</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reset all app data"
          onPress={() => setResetConfirmationVisible(true)}
          className="h-12 items-center justify-center rounded-2xl border"
          style={{ borderColor: "#F87171", backgroundColor: colors.container }}
        >
          <Text className="text-sm font-semibold" style={{ color: "#F87171" }}>Reset All App Data</Text>
        </Pressable>
      </View>

      {/* Settings Screen - Add session type modal */}
      <Modal transparent visible={typeModal} animationType="fade" onRequestClose={() => setTypeModal(false)}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
        <Pressable className="flex-1 justify-end bg-black/50" onPress={() => setTypeModal(false)}>
          <Pressable className="rounded-t-3xl px-5 pb-8 pt-5" style={{ backgroundColor: colors.surface }} onPress={(event) => event.stopPropagation()}>
            <Text className="mb-4 text-xl font-bold" style={{ color: colors.text }}>Add Session Type</Text>
            <TextInput
              value={typeName}
              onChangeText={setTypeName}
              placeholder="Type name"
              placeholderTextColor={colors.muted}
              maxLength={10}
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
                  onPress={() => {
                    setTypeColor(color);
                    setColorPickerRevision((revision) => revision + 1);
                  }}
                  className="h-11 w-11 items-center justify-center rounded-full border"
                  style={{ borderColor: typeColor === color ? colors.text : "transparent", backgroundColor: color }}
                />
              ))}
            </View>
            <ColorPicker
              key={colorPickerRevision}
              value={typeColor}
              textColor={colors.text}
              mutedColor={colors.muted}
              trackColor={colors.elevated}
              onChange={setTypeColor}
            />
            {typeError ? <Text className="mb-2 text-xs" style={{ color: "#F87171" }}>{typeError}</Text> : null}
            <Pressable onPress={saveSessionType} className="h-12 items-center justify-center rounded-xl" style={{ backgroundColor: accents.amber }}>
              <Text className="font-bold" style={{ color: name === "dark" ? "#2A1700" : "#FFFFFF" }}>Add Type</Text>
            </Pressable>
          </Pressable>
        </Pressable>
        </KeyboardAvoidingView>
      </Modal>
      <ConfirmDialog
        visible={typeToDelete !== null}
        title="Delete session type"
        message={typeToDelete ? `Delete "${typeToDelete.name}"? Existing sessions will move to General.` : ""}
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onCancel={() => setTypeToDelete(null)}
        onConfirm={() => {
          if (typeToDelete) removeSessionType(typeToDelete.id);
          setTypeToDelete(null);
        }}
      />
      <ConfirmDialog
        visible={resetConfirmationVisible}
        title="Reset all app data"
        message="This permanently deletes every session log, custom type, custom timer, and preference. This cannot be undone."
        confirmLabel="Reset Everything"
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onCancel={() => setResetConfirmationVisible(false)}
        onConfirm={() => void resetAllAppData()}
      />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
