import { Pressable, Text, View } from "react-native";
import { accents } from "../../theme/theme";

type SettingToggleProps = {
  label: string;
  enabled: boolean;
  textColor: string;
  containerColor: string;
  outlineColor: string;
  onToggle: () => void;
};

export function SettingToggle({
  label,
  enabled,
  textColor,
  containerColor,
  outlineColor,
  onToggle,
}: SettingToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: enabled }}
      onPress={onToggle}
      className="h-14 flex-row items-center justify-between px-4"
    >
      <Text className="text-sm" style={{ color: textColor }}>{label}</Text>
      <View className="h-7 w-12 justify-center rounded-full p-1" style={{ backgroundColor: enabled ? accents.amber : outlineColor }}>
        <View className="h-5 w-5 rounded-full" style={{ backgroundColor: containerColor, marginLeft: enabled ? 20 : 0 }} />
      </View>
    </Pressable>
  );
}
