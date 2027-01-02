import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import { accents, useAppTheme } from "../theme/theme";
import { useAppStore } from "../store/appStore";
import { playCompletionSound, stopCompletionSound } from "../lib/audio";

const builtInSounds = [
  { uri: null, name: "Deep Bell" },
  { uri: "builtin:459875", name: "Soft Chime" },
  { uri: "builtin:496366", name: "Clear Bell" },
  { uri: "builtin:576275", name: "Gentle Alarm" },
];

export default function SoundSettings() {
  const { colors } = useAppTheme();
  const timerSoundUri = useAppStore((state) => state.timerSoundUri);
  const timerSoundName = useAppStore((state) => state.timerSoundName);
  const setTimerSound = useAppStore((state) => state.setTimerSound);
  const [previewing, setPreviewing] = useState(false);

  async function chooseLocalAudio() {
    const result = await DocumentPicker.getDocumentAsync({
      type: "audio/*",
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset) return;
    setTimerSound(asset.uri, asset.name);
  }

  async function preview() {
    stopCompletionSound();
    if (previewing) {
      await playCompletionSound(timerSoundUri);
    } else {
      setPreviewing(true);
    }
  }

  useEffect(() => {
    if (!previewing) return;
    stopCompletionSound();
    void playCompletionSound(timerSoundUri).then(() => undefined);
  }, [timerSoundUri, previewing]);

  useEffect(() => {
    return () => stopCompletionSound();
  }, []);

  return (
    <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
      <View className="px-5 pb-24">
        <View className="mb-5 h-14 flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to settings"
            onPress={() => router.back()}
            className="mr-3 h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.container }}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <Text className="text-[28px] font-bold" style={{ color: colors.text }}>Timer Sound</Text>
        </View>

        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Built-in sounds</Text>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {builtInSounds.map((sound) => {
            const selected = timerSoundName === sound.name;
            return (
              <Pressable
                key={sound.name}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setTimerSound(sound.uri, sound.name)}
                className="h-14 flex-row items-center border-b px-4"
                style={{ borderColor: colors.outline, backgroundColor: selected ? `${accents.amber}1A` : "transparent" }}
              >
                <View className="mr-3 h-3 w-3 rounded-full" style={{ backgroundColor: selected ? accents.amber : colors.outline }} />
                <Text className="flex-1 text-sm font-medium" style={{ color: colors.text }}>{sound.name}</Text>
                {selected ? <Text className="text-xs font-semibold" style={{ color: accents.amber }}>Selected</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Local audio</Text>
        <View className="mb-5 overflow-hidden rounded-2xl border" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          <Pressable accessibilityRole="button" onPress={() => void chooseLocalAudio()} className="h-14 justify-center px-4">
            <Text className="text-sm font-semibold" style={{ color: colors.text }}>Choose from this device</Text>
            <Text className="mt-1 text-xs" style={{ color: colors.muted }} numberOfLines={1}>
              {timerSoundUri && !timerSoundUri.startsWith("builtin:") ? timerSoundName : "No local audio selected"}
            </Text>
          </Pressable>
        </View>

        <Text className="mb-2 px-1 text-xs" style={{ color: colors.muted }}>Actions</Text>
        <View className="flex-row gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => void preview()}
            className="h-12 flex-1 items-center justify-center rounded-2xl border"
            style={{ borderColor: colors.outline, backgroundColor: colors.container }}
          >
            <Text className="text-sm font-semibold" style={{ color: accents.amber }}>{previewing ? "Looping" : "Preview"}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              stopCompletionSound();
              setPreviewing(false);
            }}
            className="h-12 flex-1 items-center justify-center rounded-2xl border"
            style={{ borderColor: "#F87171", backgroundColor: colors.container }}
          >
            <Text className="text-sm font-semibold" style={{ color: "#F87171" }}>Stop</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
