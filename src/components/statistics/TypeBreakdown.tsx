import { Text, View } from "react-native";
import { accents } from "../../theme/theme";

type TypeBreakdownProps = {
  containerColor: string;
  elevatedColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
};

export function TypeBreakdown(props: TypeBreakdownProps) {
  const types: { name: string; hours: string; percent: string; color: string; width: `${number}%` }[] = [
    { name: "Work", hours: "9.2h", percent: "49%", color: accents.amber, width: "49%" },
    { name: "Study", hours: "4.5h", percent: "24%", color: accents.study, width: "24%" },
    { name: "Coding", hours: "3.2h", percent: "17%", color: accents.coding, width: "17%" },
    { name: "Reading", hours: "1.8h", percent: "10%", color: accents.reading, width: "10%" },
  ];

  return (
    <View className="rounded-2xl border p-4" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <Text className="mb-4 text-base font-semibold" style={{ color: props.textColor }}>Hours by Type</Text>
      {types.map((item) => (
        <View key={item.name} className="mb-3">
          <View className="mb-1.5 flex-row justify-between">
            <Text className="text-sm" style={{ color: props.textColor }}>{item.name}</Text>
            <Text className="text-sm tabular-nums" style={{ color: props.mutedColor }}>{item.hours} · {item.percent}</Text>
          </View>
          <View className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: props.elevatedColor }}>
            <View className="h-full rounded-full" style={{ width: item.width, backgroundColor: item.color }} />
          </View>
        </View>
      ))}
    </View>
  );
}
