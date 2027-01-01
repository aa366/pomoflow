import { Minus, Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { accents } from "../../theme/theme";

export type DurationName = "Focus" | "Short Break" | "Long Break";

type DurationStepperProps = {
  name: DurationName;
  value: number;
  textColor: string;
  elevatedColor: string;
  outlineColor: string;
  onDecrease: () => void;
  onIncrease: () => void;
};

export function DurationStepper({
  name,
  value,
  textColor,
  elevatedColor,
  outlineColor,
  onDecrease,
  onIncrease,
}: DurationStepperProps) {
  return (
    <View className="h-16 flex-row items-center justify-between border-b px-4" style={{ borderColor: outlineColor }}>
      <Text className="text-sm" style={{ color: textColor }}>{name}</Text>
      <View className="flex-row items-center gap-2">
        <Pressable accessibilityRole="button" accessibilityLabel={`Decrease ${name} duration`} onPress={onDecrease} className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: elevatedColor }}>
          <Minus size={18} color={textColor} />
        </Pressable>
        <Text className="w-[60px] text-center text-sm font-semibold tabular-nums" style={{ color: name === "Focus" ? accents.amber : accents.teal }}>{value} min</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Increase ${name} duration`} onPress={onIncrease} className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: elevatedColor }}>
          <Plus size={18} color={textColor} />
        </Pressable>
      </View>
    </View>
  );
}
