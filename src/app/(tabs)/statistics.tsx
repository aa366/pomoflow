import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { KpiCards } from "../../components/statistics/KpiCards";
import { TypeBreakdown } from "../../components/statistics/TypeBreakdown";
import { WorkedRestedChart } from "../../components/statistics/WorkedRestedChart";
import { accents, useAppTheme } from "../../theme/theme";

const periods = ["Day", "Week", "Month"] as const;
type Period = (typeof periods)[number];

export default function Statistics() {
  const { colors } = useAppTheme();
  const [period, setPeriod] = useState<Period>("Week");

  return (
    <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppHeader />
      <View className="px-5 pb-6">
        <Text className="mb-4 text-[28px] font-bold" style={{ color: colors.text }}>Statistics</Text>
        <View className="mb-4 h-12 flex-row rounded-full border p-1" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
          {periods.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: period === item }}
              onPress={() => setPeriod(item)}
              className="flex-1 items-center justify-center rounded-full"
              style={period === item ? { backgroundColor: `${accents.amber}26` } : undefined}
            >
              <Text className="text-xs font-semibold" style={{ color: period === item ? accents.amber : colors.muted }}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <KpiCards
          items={[
            { label: "Total Worked", value: "18h 40m", color: accents.amber },
            { label: "Total Rested", value: "4h 25m", color: accents.teal },
            { label: "Work / Rest", value: "4.2 : 1", color: colors.text },
          ]}
          containerColor={colors.container}
          outlineColor={colors.outline}
          mutedColor={colors.muted}
        />

        <WorkedRestedChart
          containerColor={colors.container}
          outlineColor={colors.outline}
          textColor={colors.text}
          mutedColor={colors.muted}
        />

        <TypeBreakdown
          containerColor={colors.container}
          elevatedColor={colors.elevated}
          outlineColor={colors.outline}
          textColor={colors.text}
          mutedColor={colors.muted}
        />
      </View>
    </ScrollView>
  );
}
