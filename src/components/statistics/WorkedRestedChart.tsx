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

const plotHeight = 108;
const chartGridPositions = [12, 39, 66, 93, 120];

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getAxisMaximum(seconds: number) {
  if (seconds <= 0) return 4 * 3600;
  const highestHours = seconds / 3600;
  return Math.ceil(highestHours * 2) / 2 * 3600;
}

function formatAxisHours(seconds: number) {
  const hours = seconds / 3600;
  if (hours === 0) return "0h";
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)}h`;
}

export function WorkedRestedChart(props: WorkedRestedChartProps) {
  const map = new Map(props.values.map((value) => [value.date_key, value]));
  let labels: string[] = [];
  let dates: string[] = [];

  if (props.period === "Day") {
    for (const value of props.typeValues ?? []) {
      const type = props.sessionTypes?.find((item) => item.id === value.typeId);
      labels.push(type?.name ?? "General");
      dates.push(value.typeId);
    }
  } else if (props.period === "Week") {
    const start = new Date(props.selectedDate);
    for (let index = 0; index < 7; index += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      labels.push(new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date));
      dates.push(formatDateKey(date));
    }
  } else if (props.period === "Year") {
    const year = props.selectedDate.getFullYear();
    for (let month = 0; month < 12; month += 1) {
      const date = new Date(year, month, 1);
      labels.push(new Intl.DateTimeFormat("en-US", { month: "short" }).format(date));
      let worked = 0;
      let rested = 0;
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day += 1) {
        const value = map.get(formatDateKey(new Date(year, month, day)));
        worked += value?.worked ?? 0;
        rested += value?.rested ?? 0;
      }
      const dateKey = formatDateKey(date);
      map.set(dateKey, { date_key: dateKey, worked, rested });
      dates.push(dateKey);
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

  const typeValues = props.typeValues ?? [];
  const highestSeconds = props.period === "Day"
    ? Math.max(0, ...typeValues.map((value) => value.seconds))
    : Math.max(
        0,
        ...dates.map((date) => {
          const value = map.get(date);
          return value ? value.worked + value.rested : 0;
        }),
      );
  const maxSeconds = getAxisMaximum(highestSeconds);
  const axisLabels = [maxSeconds, maxSeconds * 0.75, maxSeconds * 0.5, maxSeconds * 0.25, 0];

  if (props.period === "Day") {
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
        <View className="h-[148px] flex-row">
          <View className="relative mr-2 w-[34px]" style={{ height: 148 }}>
            {axisLabels.map((seconds, index) => (
              <Text
                key={seconds}
                className="absolute right-0 text-[10px] tabular-nums"
                style={{ color: props.mutedColor, top: chartGridPositions[index] - 5 }}
              >
                {formatAxisHours(seconds)}
              </Text>
            ))}
          </View>
          <View className="relative flex-1">
            {chartGridPositions.map((top, index) => (
              <View
                key={index}
                className="absolute left-0 right-0 border-t"
                style={{ borderColor: props.outlineColor, opacity: 0.45, top }}
              />
            ))}
            <View className="absolute bottom-[28px] left-0 right-0 flex-row items-end justify-center gap-5">
              {typeValues.map((value) => {
                const type = props.sessionTypes?.find((item) => item.id === value.typeId);
                const height = Math.min(plotHeight, (value.seconds / maxSeconds) * plotHeight);
                return (
                  <View key={value.typeId} className="h-[108px] flex-1 items-center justify-end">
                    <View className="w-full max-w-[32px] rounded-t-sm" style={{ height, backgroundColor: type?.color ?? "#94A3B8" }} />
                  </View>
                );
              })}
            </View>
            <View className="absolute bottom-0 left-0 right-0 flex-row justify-center gap-5">
              {typeValues.map((value) => {
                const type = props.sessionTypes?.find((item) => item.id === value.typeId);
                return (
                  <View key={value.typeId} className="flex-1 items-center">
                    <Text className="text-xs" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.mutedColor }}>{type?.name ?? "General"}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (props.period === "Month") {
    const midMonth = 15;
    const splitDates = [
      dates.filter((date) => Number(date.slice(-2)) <= midMonth),
      dates.filter((date) => Number(date.slice(-2)) > midMonth),
    ];
    const splitLabels = [
      labels.filter((_, index) => index <= midMonth - 1),
      labels.filter((_, index) => index > midMonth - 1),
    ];

    return (
      <View>
        {splitDates.map((splitDateList, chartIndex) => {
          const startDay = chartIndex === 0 ? 1 : 16;
          const endDay = chartIndex === 0 ? midMonth : splitDateList.length + 15;
          return (
            <View
              key={`month-chart-${startDay}`}
              className="mb-4 rounded-2xl border"
              style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}
            >
              <View className="mb-2 flex-row items-center justify-between px-4 pt-3">
                <Text className="text-sm font-semibold" style={{ color: props.textColor }}>
                  Worked vs. Rested
                </Text>
                <Text className="text-xs" style={{ color: props.mutedColor }}>
                  {startDay}-{endDay}
                </Text>
              </View>
              <View className="h-[148px] flex-row px-0">
                <View className="relative mr-1 w-[34px]" style={{ height: 148 }}>
                  {axisLabels.map((seconds, index) => (
                    <Text
                      key={seconds}
                      className="absolute right-0 text-[10px] tabular-nums"
                      style={{ color: props.mutedColor, top: chartGridPositions[index] - 5 }}
                    >
                      {formatAxisHours(seconds)}
                    </Text>
                  ))}
                </View>
                <View className="relative flex-1">
                  {chartGridPositions.map((top, index) => (
                    <View
                      key={index}
                      className="absolute left-0 right-0 border-t"
                      style={{ borderColor: props.outlineColor, opacity: 0.45, top }}
                    />
                  ))}
                  <View className="absolute bottom-[28px] left-0 right-0 flex-row items-end justify-between">
                    {splitDateList.map((date) => {
                      const value = map.get(date);
                      const worked = value?.worked ?? 0;
                      const rested = value?.rested ?? 0;
                      const totalHeight = Math.min(plotHeight, ((worked + rested) / maxSeconds) * plotHeight);
                      const workedHeight = totalHeight === 0 ? 0 : (worked / (worked + rested || 1)) * totalHeight;
                      const restedHeight = totalHeight - workedHeight;
                      return (
                        <View key={date} className="h-[108px] flex-1 items-center justify-end">
                          <View className="items-center" style={{ width: 8 }}>
                            {restedHeight > 0 ? (
                              <View className="w-full rounded-t-sm" style={{ height: restedHeight, backgroundColor: accents.teal }} />
                            ) : null}
                            {workedHeight > 0 ? (
                              <View className="w-full rounded-b-sm" style={{ height: workedHeight, backgroundColor: accents.amber }} />
                            ) : null}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                  <View className="absolute bottom-0 left-0 right-0 flex-row justify-between">
                    {splitDateList.map((date, index) => (
                      <View key={date} className="h-[28px] flex-1 items-center justify-end">
                        <Text
                          className="text-[9px]"
                          numberOfLines={1}
                          style={{ color: props.mutedColor, textAlign: "center" }}
                        >
                          {splitLabels[chartIndex][index]}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <View className="mb-4 rounded-2xl border p-4" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <View className="mb-4 flex-row items-center justify-between px-4 pt-4">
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
      <View className="h-[148px] flex-row px-0">
        <View className="relative mr-2 w-[34px]" style={{ height: 148 }}>
          {axisLabels.map((seconds, index) => (
            <Text
              key={seconds}
              className="absolute right-0 text-[10px] tabular-nums"
              style={{ color: props.mutedColor, top: chartGridPositions[index] - 5 }}
            >
              {formatAxisHours(seconds)}
            </Text>
          ))}
        </View>
        <View className="relative flex-1">
          {chartGridPositions.map((top, index) => (
            <View
              key={index}
              className="absolute left-0 right-0 border-t"
              style={{ borderColor: props.outlineColor, opacity: 0.45, top }}
            />
          ))}
          <View className="absolute bottom-[28px] left-0 right-0 flex-row items-end justify-between">
            {dates.map((date) => {
              const value = map.get(date);
              const worked = value?.worked ?? 0;
              const rested = value?.rested ?? 0;
              const totalHeight = Math.min(plotHeight, ((worked + rested) / maxSeconds) * plotHeight);
              const workedHeight = totalHeight === 0 ? 0 : (worked / (worked + rested || 1)) * totalHeight;
              const restedHeight = totalHeight - workedHeight;
              return (
                <View key={date} className="h-[108px] flex-1 items-center justify-end">
                  <View
                    className="items-center"
                    style={{
                      width: props.period === "Week" ? 20 : props.period === "Month" ? 5 : props.period === "Year" ? 14 : 20,
                    }}
                  >
                    {restedHeight > 0 ? <View className="w-full rounded-t-sm" style={{ height: restedHeight, backgroundColor: accents.teal }} /> : null}
                    {workedHeight > 0 ? <View className="w-full rounded-b-sm" style={{ height: workedHeight, backgroundColor: accents.amber }} /> : null}
                  </View>
                </View>
              );
            })}
          </View>
          <View className="absolute bottom-0 left-0 right-0 flex-row justify-between">
            {dates.map((date, index) => (
              <View key={date} className="flex-1 items-center">
                <Text
                  className="text-[8px]"
                  numberOfLines={1}
                  style={{ color: index === dates.length - 1 ? accents.amber : props.mutedColor }}
                >
                  {labels[index]}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
