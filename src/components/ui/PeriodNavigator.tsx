import { DateTimePicker, type DateTimePickerEvent } from "@expo/ui/community/datetime-picker";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

type PeriodNavigatorProps = {
  period: "Day" | "Week" | "Month" | "Year";
  date: Date;
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onChangeDate: (date: Date) => void;
};

function formatPeriod(period: PeriodNavigatorProps["period"], date: Date) {
  if (period === "Day") {
    return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(date);
  }
  if (period === "Month") {
    return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
  }
  if (period === "Year") return String(date.getFullYear());
  const start = new Date(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return `${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(start)} - ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(end)}`;
}

export function PeriodNavigator(props: PeriodNavigatorProps) {
  const [showPicker, setShowPicker] = useState(false);
  const today = new Date();

  function canMoveNext() {
    const next = new Date(props.date);
    if (props.period === "Day") next.setDate(next.getDate() + 1);
    if (props.period === "Week") next.setDate(next.getDate() + 7);
    if (props.period === "Month") next.setMonth(next.getMonth() + 1);
    if (props.period === "Year") next.setFullYear(next.getFullYear() + 1);
    if (props.period === "Month") {
      const nextMonthStart = new Date(next.getFullYear(), next.getMonth(), 1);
      return nextMonthStart <= today;
    }
    if (props.period === "Year") return next.getFullYear() <= today.getFullYear();
    return next <= today;
  }

  function move(direction: -1 | 1) {
    const next = new Date(props.date);
    if (props.period === "Day") next.setDate(next.getDate() + direction);
    if (props.period === "Week") next.setDate(next.getDate() + direction * 7);
    if (props.period === "Month") {
      next.setDate(1);
      next.setMonth(next.getMonth() + direction);
    }
    if (props.period === "Year") {
      next.setMonth(0);
      next.setDate(1);
      next.setFullYear(next.getFullYear() + direction);
    }
    const today = new Date();
    if (next > today) return;
    props.onChangeDate(next);
  }

  function onPickerChange(_: DateTimePickerEvent, date?: Date) {
    setShowPicker(false);
    if (date) {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (date <= today) props.onChangeDate(date);
    }
  }

  return (
    <View className="mb-4 h-12 flex-row items-center justify-between rounded-full border px-2" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Previous ${props.period.toLowerCase()}`} onPress={() => move(-1)} className="h-10 w-10 items-center justify-center">
        <ChevronLeft size={20} color={props.mutedColor} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setShowPicker(true)} className="flex-1 items-center">
        <Text className="text-sm font-semibold" style={{ color: props.accentColor }}>{formatPeriod(props.period, props.date)}</Text>
      </Pressable>
      {canMoveNext() ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Next ${props.period.toLowerCase()}`} onPress={() => move(1)} className="h-10 w-10 items-center justify-center">
          <ChevronRight size={20} color={props.mutedColor} />
        </Pressable>
      ) : <View className="h-10 w-10" />}
      {showPicker ? (
        <DateTimePicker
          value={props.date}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={onPickerChange}
        />
      ) : null}
    </View>
  );
}
