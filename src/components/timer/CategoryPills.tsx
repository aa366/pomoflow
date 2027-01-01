import { Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import type { SessionCategory } from "../../types/timer";

type CategoryPillsProps = {
  categories: SessionCategory[];
  selectedName: SessionCategory["name"];
  onSelect: (category: SessionCategory) => void;
  onCreate: () => void;
  containerColor: string;
  outlineColor: string;
  mutedColor: string;
  textColor: string;
};

export function CategoryPills({
  categories,
  selectedName,
  onSelect,
  onCreate,
  containerColor,
  outlineColor,
  mutedColor,
  textColor,
}: CategoryPillsProps) {
  return (
    <View className="w-full flex-row flex-wrap justify-center gap-2">
      {categories.map((item) => {
        const active = selectedName === item.name;
        return (
          <Pressable
            key={item.name}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item)}
            className="h-11 flex-row items-center rounded-full border px-3"
            style={{
              borderColor: active ? item.color : outlineColor,
              backgroundColor: active ? `${item.color}26` : containerColor,
            }}
          >
            <View className="mr-1.5 h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
            <Text className="max-w-[88px] text-xs font-medium" numberOfLines={1} ellipsizeMode="tail" style={{ color: active ? item.color : mutedColor }}>{item.name}</Text>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Create a new session or type"
        onPress={onCreate}
        className="h-11 flex-row items-center rounded-full border px-3"
        style={{ borderColor: outlineColor, backgroundColor: containerColor }}
      >
        <Plus size={15} color={textColor} />
        <Text className="ml-1 text-xs font-medium" style={{ color: textColor }}>New</Text>
      </Pressable>
    </View>
  );
}
