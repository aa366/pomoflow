import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { startOfDay, endOfDay, startOfMonth, endOfMonth, startOfYear, endOfYear, format, addDays } from "date-fns";
import { KpiCards } from "../../components/statistics/KpiCards";
import { TypeBreakdown } from "../../components/statistics/TypeBreakdown";
import { WorkedRestedChart } from "../../components/statistics/WorkedRestedChart";
import { getDailyStats, getPeriodStats } from "../../db/repositories/sessionStats";
import { useAppData } from "../../context/AppDataContext";
import { accents, useAppTheme } from "../../theme/theme";
import { PeriodNavigator } from "../../components/ui/PeriodNavigator";

const periods = ["Day", "Week", "Month", "Year"] as const;
type Period = (typeof periods)[number];

function formatDuration(seconds: number) {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

export default function Stats() {
  const { colors } = useAppTheme();
  const { managedTypes } = useAppData();
  const [period, setPeriod] = useState<Period>("Week");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const stats = useMemo(() => {
    const start = period === "Day"
      ? startOfDay(selectedDate)
      : period === "Week"
        ? startOfDay(selectedDate)
        : period === "Month"
          ? startOfMonth(selectedDate)
          : startOfYear(selectedDate);
    const end = period === "Day"
      ? endOfDay(selectedDate)
      : period === "Week"
        ? endOfDay(addDays(selectedDate, 6))
        : period === "Month"
          ? endOfMonth(selectedDate)
          : endOfYear(selectedDate);
    return {
      totals: getPeriodStats(format(start, "yyyy-MM-dd"), format(end, "yyyy-MM-dd")),
      daily: getDailyStats(format(start, "yyyy-MM-dd"), format(end, "yyyy-MM-dd")),
      startKey: format(start, "yyyy-MM-dd"),
      endKey: format(end, "yyyy-MM-dd"),
    };
  }, [period, selectedDate]);
  const totals = stats.totals;
  const ratio = totals.restSeconds > 0 ? totals.workedSeconds / totals.restSeconds : 0;

  return (
    <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
      <View className="px-5 pb-6">
        {/* Stats Screen - Title and period selector */}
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

        {/* Stats Screen - Navigable period and date picker */}
        <PeriodNavigator
          period={period}
          date={selectedDate}
          containerColor={colors.container}
          outlineColor={colors.outline}
          textColor={colors.text}
          mutedColor={colors.muted}
          accentColor={accents.amber}
          onChangeDate={setSelectedDate}
        />

        {/* Stats Screen - KPI cards */}
        <KpiCards
          items={[
            { label: "Total Worked", value: formatDuration(totals.workedSeconds), color: accents.amber },
            { label: "Total Rested", value: formatDuration(totals.restSeconds), color: accents.teal },
            { label: "Focus / Rest", value: `${ratio.toFixed(1)} : 1`, color: colors.text },
          ]}
          containerColor={colors.container}
          outlineColor={colors.outline}
          mutedColor={colors.muted}
        />

        {/* Stats Screen - Worked vs rested chart */}
        <WorkedRestedChart
          containerColor={colors.container}
          outlineColor={colors.outline}
          textColor={colors.text}
          mutedColor={colors.muted}
          values={stats.daily}
          period={period}
          selectedDate={selectedDate}
          typeValues={totals.byType}
          sessionTypes={managedTypes}
        />

        {/* Stats Screen - Hours by type breakdown */}
        <TypeBreakdown
          containerColor={colors.container}
          elevatedColor={colors.elevated}
          outlineColor={colors.outline}
          textColor={colors.text}
          mutedColor={colors.muted}
          values={totals.byType}
          sessionTypes={managedTypes}
        />
      </View>
    </ScrollView>
  );
}
