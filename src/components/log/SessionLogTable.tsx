import { Pressable, Text, View } from "react-native";
import { accents } from "../../theme/theme";
import type { SessionType } from "../../types/app";
import type { SessionLogEntry } from "../../types/log";

type SessionLogTableProps = {
  rows: SessionLogEntry[];
  containerColor: string;
  elevatedColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  sessionTypes: SessionType[];
  onSelect: (row: SessionLogEntry) => void;
};

function formatDate(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(date);
}

function formatDay(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

export function SessionLogTable(props: SessionLogTableProps) {
  const total = props.rows.reduce((sum, row) => sum + row.hours, 0);

  return (
    <View className="overflow-hidden rounded-2xl border" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <View className="flex-row items-center border-b px-3 py-3" style={{ borderColor: props.outlineColor, backgroundColor: props.elevatedColor }}>
        <Text className="w-[62px] text-xs" style={{ color: props.mutedColor }}>Type</Text>
        <Text className="w-[36px] text-xs" style={{ color: props.mutedColor }}>Day</Text>
        <Text className="w-[52px] text-xs" style={{ color: props.mutedColor }}>Date</Text>
        <Text className="w-[62px] text-right text-xs" style={{ color: props.mutedColor }}>Hours</Text>
        <Text className="ml-3 flex-1 text-xs" style={{ color: props.mutedColor }}>Notes</Text>
      </View>
      {props.rows.map((row) => {
        const type = props.sessionTypes.find((item) => item.id === row.typeId);
        const color = type?.color ?? accents.amber;
        return (
          <Pressable
            key={row.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${type?.name ?? "session"} log from ${formatDate(row.date)}`}
            onPress={() => props.onSelect(row)}
            className="flex-row items-center border-b px-3 py-3"
            style={{ borderColor: props.outlineColor }}
          >
            <View className="w-[62px] pr-1">
              <View className="max-w-[58px] self-start rounded-full px-2 py-1" style={{ backgroundColor: `${color}26` }}>
                <Text className="text-xs font-medium" numberOfLines={1} ellipsizeMode="tail" style={{ color }}>{type?.name ?? "Other"}</Text>
              </View>
            </View>
            <Text className="w-[36px] text-xs" style={{ color: props.textColor }}>{formatDay(row.date)}</Text>
            <Text className="w-[52px] text-xs tabular-nums" style={{ color: props.textColor }}>{formatDate(row.date)}</Text>
            <Text className="w-[62px] text-right text-xs tabular-nums" style={{ color: props.textColor }}>{row.hours.toFixed(1)}h</Text>
            <View className="ml-3 flex-1">
              {row.source ? (
                <Text className="mb-1 text-[10px]" style={{ color: row.source === "timer" ? accents.amber : props.mutedColor }}>
                  {row.source === "timer" ? "Timer" : "Manual"}
                </Text>
              ) : null}
              <Text className="text-xs" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.mutedColor }}>{row.note}</Text>
            </View>
          </Pressable>
        );
      })}
      <View className="flex-row items-center px-3 py-4">
        <Text className="flex-1 font-bold" style={{ color: props.textColor }}>Day / Period Total</Text>
        <Text className="mr-3 font-bold tabular-nums" style={{ color: accents.amber }}>{total.toFixed(1)}h</Text>
        <Text className="text-xs" style={{ color: props.mutedColor }}>{props.rows.length} sessions</Text>
      </View>
    </View>
  );
}
