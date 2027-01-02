import { Pause, Play, RotateCcw, SkipForward } from "lucide-react-native";
import { Pressable, View } from "react-native";
import * as Haptics from "expo-haptics";

type TimerControlsProps = {
  isRunning: boolean;
  canReset: boolean;
  accent: string;
  containerColor: string;
  outlineColor: string;
  mutedColor: string;
  onAccentText: string;
  onReset: () => void;
  onToggle: () => void;
  onSkip: () => void;
};

export function TimerControls({
  isRunning,
  canReset,
  accent,
  containerColor,
  outlineColor,
  mutedColor,
  onAccentText,
  onReset,
  onToggle,
  onSkip,
}: TimerControlsProps) {
  return (
    <View className="flex-row items-center gap-6">
      <Pressable accessibilityRole="button" accessibilityLabel="Reset timer" onPress={() => { void Haptics.selectionAsync(); onReset(); }} className="h-12 w-12 items-center justify-center rounded-full border" style={{ borderColor: outlineColor, backgroundColor: containerColor }}>
        <RotateCcw size={20} color={mutedColor} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={canReset ? "Reset completed timer" : isRunning ? "Pause timer" : "Start timer"} onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onToggle(); }} className="h-[68px] w-[68px] items-center justify-center rounded-full" style={{ backgroundColor: accent }}>
        {canReset
          ? <RotateCcw size={32} color={onAccentText} />
          : isRunning
          ? <Pause size={32} color={onAccentText} fill={onAccentText} />
          : <Play size={32} color={onAccentText} fill={onAccentText} />}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip to next session" onPress={() => { void Haptics.selectionAsync(); onSkip(); }} className="h-12 w-12 items-center justify-center rounded-full border" style={{ borderColor: outlineColor, backgroundColor: containerColor }}>
        <SkipForward size={20} color={mutedColor} />
      </Pressable>
    </View>
  );
}
