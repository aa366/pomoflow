import { Text, View } from "react-native";

type Kpi = { label: string; value: string; color: string };

type KpiCardsProps = {
  items: Kpi[];
  containerColor: string;
  outlineColor: string;
  mutedColor: string;
};

export function KpiCards({ items, containerColor, outlineColor, mutedColor }: KpiCardsProps) {
  return (
    <View className="mb-4 flex-row gap-2">
      {items.map((item) => (
        <View key={item.label} className="min-h-[82px] flex-1 justify-between rounded-2xl border p-2" style={{ borderColor: outlineColor, backgroundColor: containerColor }}>
          <Text className="text-[11px]" style={{ color: mutedColor }}>{item.label}</Text>
          <Text className="text-xl font-bold tabular-nums" style={{ color: item.color }}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}
