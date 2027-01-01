import { useState } from "react";
import { Download } from "lucide-react-native";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { DurationStepper, type DurationName } from "../../components/settings/DurationStepper";
import { SettingToggle } from "../../components/settings/SettingToggle";
import { accents, useAppTheme } from "../../theme/theme";

type Preference = "Notifications" | "Keep Screen Awake" | "Auto-start Breaks";

const durationLimits: Record<DurationName, { min: number; max: number; step: number }> = {
  Work: { min: 5, max: 180, step: 5 },
  "Short Break": { min: 1, max: 60, step: 1 },
  "Long Break": { min: 5, max: 60, step: 5 },
};

export default function Settings() {
  const { name, colors, toggleTheme } = useAppTheme();
  const [durations, setDurations] = useState<Record<DurationName, number>>({
    Work: 25,
    "Short Break": 5,
    "Long Break": 15,
  });
  const [preferences, setPreferences] = useState<Record<Preference, boolean>>({
    Notifications: true,
    "Keep Screen Awake": true,
    "Auto-start Breaks": false,
  });

  function adjust(label: DurationName, direction: -1 | 1) {
    const limits = durationLimits[label];
    setDurations((current) => ({
      ...current,
      [label]: Math.min(limits.max, Math.max(limits.min, current[label] + direction * limits.step)),
    }));
  }

  function togglePreference(label: Preference) {
    setPreferences((current) => ({ ...current, [label]: !current[label] }));
  }

  const types = [
    ["Work", accents.amber],
    ["Study", accents.study],
    ["Reading", accents.reading],
    ["Coding", accents.coding],
  ] as const;

  return (
    <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppHeader />
      <View className="px-5 pb-24">
        <Text className="mb-4 text-[28px] font-bold" style={{ color: colors.text }}>Settings</Text>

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

        <View className="mb-2 flex-row justify-between px-1">
          <Text className="text-xs" style={{ color: colors.muted }}>Manage Types</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Add session type" onPress={() => Alert.alert("Session types", "Adding custom types is not available yet.")} className="h-11 justify-center">
            <Text className="text-xs font-semibold" style={{ color: accents.amber }}>+ Add Type</Text>
          </Pressable>
        </View>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {types.map(([label, color]) => (
            <View key={label} className="h-12 flex-row items-center border-b px-4" style={{ borderColor: colors.outline }}>
              <View className="mr-3 h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
              <Text className="text-sm" style={{ color: colors.text }}>{label}</Text>
            </View>
          ))}
        </View>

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
          <SettingToggle
            label="Dark Mode"
            enabled={name === "dark"}
            textColor={colors.text}
            containerColor={colors.container}
            outlineColor={colors.outline}
            onToggle={toggleTheme}
          />
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel="Export session log as CSV" onPress={() => Alert.alert("Export log", "CSV export is not available yet.")} className="h-12 flex-row items-center justify-center rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          <Download size={20} color={colors.text} />
          <Text className="ml-2 text-sm font-semibold" style={{ color: colors.text }}>Export Log (CSV)</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
