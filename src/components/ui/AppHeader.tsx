import { Moon, Sun } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useAppTheme } from "../../theme/theme";

export function AppHeader() {
  const { name, colors, toggleTheme } = useAppTheme();

  return (
    <View className="flex-row items-center justify-between px-5 pb-3 pt-4">
      <View className="flex-row items-center gap-2">
        <Text
          className="text-xl"
          style={{ color: colors.text, fontFamily: "ArchivoBlack_400Regular" }}
        >
          Wenut
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Switch to ${name === "dark" ? "light" : "dark"} mode`}
        onPress={toggleTheme}
        className="h-9 w-9 items-center justify-center rounded-full border"
        style={{ backgroundColor: colors.container, borderColor: colors.outline }}
      >
        {name === "dark"
          ? <Sun size={18} color={colors.muted} />
          : <Moon size={18} color={colors.muted} />}
      </Pressable>
    </View>
  );
}
