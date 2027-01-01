import { Text, View } from "react-native";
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
};

function formatDate(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(date);
}

export function SessionLogTable(props: SessionLogTableProps) {
  const total = props.rows.reduce((sum, row) => sum + row.hours, 0);

  return (
    <View className="overflow-hidden rounded-2xl border" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <View className="flex-row items-center border-b px-3 py-3" style={{ borderColor: props.outlineColor, backgroundColor: props.elevatedColor }}>
        <Text className="w-[58px] text-xs" style={{ color: props.mutedColor }}>Date</Text>
        <Text className="w-[72px] text-xs" style={{ color: props.mutedColor }}>Type</Text>
        <Text className="w-[76px] text-right text-xs" style={{ color: props.mutedColor }}>Hours Done</Text>
        <Text className="ml-3 flex-1 text-xs" style={{ color: props.mutedColor }}>Notes</Text>
      </View>
      {props.rows.map((row) => {
        const type = props.sessionTypes.find((item) => item.id === row.typeId);
        const color = type?.color ?? accents.amber;
        return (
          <View
            key={row.id}
            className="flex-row items-center border-b px-3 py-3"
            style={{ borderColor: props.outlineColor }}
          >
            <Text className="w-[58px] text-xs tabular-nums" style={{ color: props.textColor }}>{formatDate(row.date)}</Text>
            <View className="w-[72px]">
              <View className="self-start rounded-full px-2 py-1" style={{ backgroundColor: `${color}26` }}>
                <Text className="text-xs font-medium" style={{ color }}>{type?.name ?? "Other"}</Text>
              </View>
            </View>
            <Text className="w-[76px] text-right text-xs tabular-nums" style={{ color: props.textColor }}>{row.hours.toFixed(1)}h</Text>
            <Text className="ml-3 flex-1 text-xs" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.mutedColor }}>{row.note}</Text>
          </View>
        );
      })}
      <View className="flex-row items-center px-3 py-4">
        <Text className="flex-1 font-bold" style={{ color: props.textColor }}>Total Hours</Text>
        <Text className="mr-3 font-bold tabular-nums" style={{ color: accents.amber }}>{total.toFixed(1)}h</Text>
        <Text className="text-xs" style={{ color: props.mutedColor }}>{props.rows.length} sessions</Text>
      </View>
    </View>
  );
}
