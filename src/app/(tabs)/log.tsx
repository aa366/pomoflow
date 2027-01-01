import { useMemo, useState } from "react";
import { CalendarDays, Plus } from "lucide-react-native";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { SessionLogTable } from "../../components/log/SessionLogTable";
import { sessionLogs } from "../../data/sessionLogs";
import { accents, useAppTheme } from "../../theme/theme";

type LogFilter = "All" | "Work" | "Study" | "Rest" | "Other";

const filters: LogFilter[] = ["All", "Work", "Study", "Rest", "Other"];

export default function SessionLog() {
  const { colors } = useAppTheme();
  const [filter, setFilter] = useState<LogFilter>("All");
  const visibleRows = useMemo(() => {
    if (filter === "All") return sessionLogs;
    if (filter === "Other") return sessionLogs.filter((row) => row.type === "Coding" || row.type === "Reading");
    return sessionLogs.filter((row) => row.type === filter);
  }, [filter]);

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <ScrollView>
        <AppHeader />
        <View className="px-5 pb-24">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-[28px] font-bold" style={{ color: colors.text }}>Session Log</Text>
            <View className="h-11 flex-row items-center rounded-full border px-3" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
              <CalendarDays size={15} color={colors.text} />
              <Text className="ml-2 text-xs font-medium" style={{ color: colors.text }}>This Week</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <View className="flex-row gap-2">
              {filters.map((item) => {
                const active = filter === item;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setFilter(item)}
                    className="h-11 min-w-[44px] items-center justify-center rounded-full border px-4"
                    style={{ borderColor: active ? accents.amber : colors.outline, backgroundColor: active ? `${accents.amber}26` : colors.container }}
                  >
                    <Text className="text-xs font-medium" style={{ color: active ? accents.amber : colors.muted }}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <SessionLogTable
            rows={visibleRows}
            containerColor={colors.container}
            elevatedColor={colors.elevated}
            outlineColor={colors.outline}
            textColor={colors.text}
            mutedColor={colors.muted}
          />
        </View>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add session"
        onPress={() => Alert.alert("Manual logging", "Manual session logging is not available yet.")}
        className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: accents.amber }}
      >
        <Plus size={28} color="#2A1700" />
      </Pressable>
    </View>
  );
}
