import { Text, View } from "react-native";
import { accents } from "../../theme/theme";

type WorkedRestedChartProps = {
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
};

const workBars = [80, 100, 52, 84, 72, 36, 56];
const restBars = [16, 20, 12, 24, 16, 8, 16];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function WorkedRestedChart(props: WorkedRestedChartProps) {
  return (
    <View className="mb-4 rounded-2xl border p-4" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-base font-semibold" style={{ color: props.textColor }}>Worked vs. Rested</Text>
        <View className="flex-row gap-3">
          <Text className="text-xs" style={{ color: props.mutedColor }}>● Worked</Text>
          <Text className="text-xs" style={{ color: props.mutedColor }}>● Rested</Text>
        </View>
      </View>
      <View className="h-[148px] flex-row items-end justify-between border-b px-1" style={{ borderColor: props.outlineColor }}>
        {days.map((day, index) => (
          <View key={day} className="h-full flex-1 items-center justify-end pb-2">
            <View className="justify-end" style={{ height: 108, width: 20 }}>
              <View className="w-full rounded-t-sm" style={{ height: restBars[index], backgroundColor: accents.teal }} />
              <View className="w-full rounded-b-sm" style={{ height: workBars[index], backgroundColor: accents.amber }} />
            </View>
            <Text className="mt-1 text-xs" style={{ color: day === "Sun" ? accents.amber : props.mutedColor }}>{day}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
