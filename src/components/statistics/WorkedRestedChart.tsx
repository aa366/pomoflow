import { Text, View } from "react-native";
import { accents } from "../../theme/theme";
import type { SessionType } from "../../types/app";

type WorkedRestedChartProps = {
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  values: { date_key: string; worked: number; rested: number }[];
  period: "Day" | "Week" | "Month" | "Year";
  selectedDate: Date;
  typeValues?: { typeId: string; seconds: number }[];
  sessionTypes?: SessionType[];
};

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function WorkedRestedChart(props: WorkedRestedChartProps) {
  const map = new Map(props.values.map((value) => [value.date_key, value]));
  let labels: string[] = [];
  let dates: string[] = [];
  if (props.period === "Day") {
    const typeValues = props.typeValues ?? [];
    typeValues.forEach((value) => {
      const type = props.sessionTypes?.find((item) => item.id === value.typeId);
      labels.push(type?.name ?? "General");
      dates.push(value.typeId);
    });
  } else if (props.period === "Week") {
    const start = new Date(props.selectedDate);
    for (let index = 0; index < 7; index += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      labels.push(new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date));
      dates.push(formatDateKey(date));
    }
  } else {
    if (props.period === "Year") {
      const year = props.selectedDate.getFullYear();
      for (let month = 0; month < 12; month += 1) {
        const date = new Date(year, month, 1);
        labels.push(new Intl.DateTimeFormat("en-US", { month: "short" }).format(date));
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        // Aggregate each month's real daily values into one date key.
        let totalWorked = 0;
        let totalRested = 0;
        for (let day = 1; day <= daysInMonth; day += 1) {
          const key = formatDateKey(new Date(year, month, day));
          const value = map.get(key);
          totalWorked += value?.worked ?? 0;
          totalRested += value?.rested ?? 0;
        }
        map.set(formatDateKey(date), { date_key: formatDateKey(date), worked: totalWorked, rested: totalRested });
        dates.push(formatDateKey(date));
      }
    } else {
    const year = props.selectedDate.getFullYear();
    const month = props.selectedDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      labels.push(String(day));
      dates.push(formatDateKey(date));
    }
    }
  }

  const maxSeconds = Math.max(
    3600,
    ...dates.map((date) => {
      const value = map.get(date);
      return value ? value.worked + value.rested : 0;
    }),
  );

  if (props.period === "Day") {
    const typeValues = props.typeValues ?? [];
    const maxTypeSeconds = Math.max(3600, ...typeValues.map((value) => value.seconds));
    return (
      <View className="mb-4 rounded-2xl border p-4" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
        <View className="mb-4">
          <Text className="text-base font-semibold" style={{ color: props.textColor }}>Hours by Type</Text>
          {typeValues.length === 0 ? (
            <Text className="mt-3 text-sm" style={{ color: props.mutedColor }}>No sessions recorded for this day.</Text>
          ) : (
            <View className="mt-3 flex-row flex-wrap gap-2">
              {typeValues.map((value) => {
                const type = props.sessionTypes?.find((item) => item.id === value.typeId);
                return (
                  <View key={value.typeId} className="flex-row items-center gap-1">
                    <View className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: type?.color ?? "#94A3B8" }} />
                    <Text className="text-xs" numberOfLines={1} style={{ color: props.mutedColor }}>{type?.name ?? "General"}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
        <View className="h-[148px] flex-row items-end justify-center gap-5 border-b px-2" style={{ borderColor: props.outlineColor }}>
          {typeValues.map((value) => {
            const type = props.sessionTypes?.find((item) => item.id === value.typeId);
            const height = Math.min(108, (value.seconds / maxTypeSeconds) * 108);
            return (
              <View key={value.typeId} className="h-full flex-1 items-center justify-end pb-2">
                <View className="w-full max-w-[32px] rounded-t-sm" style={{ height, backgroundColor: type?.color ?? "#94A3B8" }} />
                <Text className="mt-1 text-xs" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.mutedColor }}>{type?.name ?? "General"}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View className="mb-4 rounded-2xl border p-4" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-base font-semibold" style={{ color: props.textColor }}>Worked vs. Rested</Text>
        <View className="flex-row gap-3">
          <View className="flex-row items-center gap-1">
            <View className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: accents.amber }} />
            <Text className="text-xs" style={{ color: props.mutedColor }}>Worked</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: accents.teal }} />
            <Text className="text-xs" style={{ color: props.mutedColor }}>Rested</Text>
          </View>
        </View>
      </View>
      <View className="h-[148px] flex-row items-end justify-between border-b px-1" style={{ borderColor: props.outlineColor }}>
        {dates.map((date, index) => (
          (() => {
          const value = map.get(date);
          const worked = value?.worked ?? 0;
          const rested = value?.rested ?? 0;
          const totalHeight = Math.min(108, Math.max(0, ((worked + rested) / maxSeconds) * 108));
          const workedHeight = totalHeight === 0 ? 0 : (worked / (worked + rested || 1)) * totalHeight;
          const restedHeight = totalHeight - workedHeight;
          return (
          <View key={date} className="h-full flex-1 items-center justify-end pb-2">
            <View className="justify-end" style={{ height: 108, width: props.period === "Month" ? 6 : props.period === "Year" ? 16 : 20 }}>
              {restedHeight > 0 ? <View className="w-full rounded-t-sm" style={{ height: restedHeight, backgroundColor: accents.teal }} /> : null}
              {workedHeight > 0 ? <View className="w-full rounded-b-sm" style={{ height: workedHeight, backgroundColor: accents.amber }} /> : null}
            </View>
            <Text className="mt-1 text-xs" style={{ color: index === dates.length - 1 ? accents.amber : props.mutedColor }}>{labels[index]}</Text>
          </View>
          );
          })()
        ))}
      </View>
    </View>
  );
}
