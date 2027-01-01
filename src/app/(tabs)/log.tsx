import { useMemo, useRef, useState } from "react";
import BottomSheet from "@gorhom/bottom-sheet";
import { CalendarDays, Plus } from "lucide-react-native";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { SessionLogTable } from "../../components/log/SessionLogTable";
import { useAppData } from "../../context/AppDataContext";
import { accents, useAppTheme } from "../../theme/theme";
import { ManualLogSheet } from "../../components/log/ManualLogSheet";

type Period = "Today" | "Yesterday" | "This Week" | "This Month" | "This Year";

const periods: Period[] = ["Today", "Yesterday", "This Week", "This Month", "This Year"];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function SessionLog() {
  const { colors, name: themeName } = useAppTheme();
  const { logs, sessionTypes, addLog } = useAppData();
  const [period, setPeriod] = useState<Period>("This Week");
  const [periodModal, setPeriodModal] = useState(false);
  const manualSheetRef = useRef<BottomSheet>(null);
  const [typeId, setTypeId] = useState("work");
  const [hoursText, setHoursText] = useState("1");
  const [note, setNote] = useState("");
  const [manualDate, setManualDate] = useState<"Today" | "Yesterday">("Today");
  const [error, setError] = useState("");

  const visibleRows = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    return logs.filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      if (period === "Today") return entry.date === toDateKey(today);
      if (period === "Yesterday") return entry.date === toDateKey(yesterday);
      if (period === "This Year") return date.getFullYear() === today.getFullYear();
      if (period === "This Month") {
        return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
      }
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
      return date >= weekStart && date <= today;
    });
  }, [logs, period]);

  function saveManualLog() {
    const hours = Number(hoursText);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      setError("Enter between 0.1 and 24 hours.");
      return false;
    }
    const date = new Date();
    if (manualDate === "Yesterday") date.setDate(date.getDate() - 1);

    addLog({
      id: `manual-${Date.now()}`,
      date: toDateKey(date),
      typeId,
      hours,
      note: note.trim(),
    });
    setHoursText("1");
    setNote("");
    setError("");
    return true;
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <ScrollView>
        <AppHeader />
        <View className="px-5 pb-24">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-[28px] font-bold" style={{ color: colors.text }}>Session Log</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Log period: ${period}`}
              onPress={() => setPeriodModal(true)}
              className="h-11 flex-row items-center rounded-full border px-3"
              style={{ borderColor: colors.outline, backgroundColor: colors.container }}
            >
              <CalendarDays size={15} color={colors.text} />
              <Text className="ml-2 text-xs font-medium" style={{ color: colors.text }}>{period}</Text>
            </Pressable>
          </View>

          <SessionLogTable
            rows={visibleRows}
            sessionTypes={sessionTypes}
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
        accessibilityLabel="Manually log a session"
        onPress={() => manualSheetRef.current?.expand()}
        className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: accents.amber }}
      >
        <Plus size={28} color={themeName === "dark" ? "#2A1700" : "#FFFFFF"} />
      </Pressable>

      <Modal transparent visible={periodModal} animationType="fade" onRequestClose={() => setPeriodModal(false)}>
        <Pressable className="flex-1 justify-end bg-black/50" onPress={() => setPeriodModal(false)}>
          <Pressable className="rounded-t-3xl px-5 pb-8 pt-5" style={{ backgroundColor: colors.surface }} onPress={(event) => event.stopPropagation()}>
            <Text className="mb-3 text-lg font-bold" style={{ color: colors.text }}>Select period</Text>
            {periods.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => {
                  setPeriod(item);
                  setPeriodModal(false);
                }}
                className="h-12 justify-center border-b"
                style={{ borderColor: colors.outline }}
              >
                <Text className="text-sm font-medium" style={{ color: period === item ? accents.amber : colors.text }}>{item}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <ManualLogSheet
        ref={manualSheetRef}
        sessionTypes={sessionTypes}
        typeId={typeId}
        hoursText={hoursText}
        note={note}
        manualDate={manualDate}
        error={error}
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onAccentText={themeName === "dark" ? "#2A1700" : "#FFFFFF"}
        onTypeChange={setTypeId}
        onHoursChange={setHoursText}
        onNoteChange={setNote}
        onDateChange={setManualDate}
        onSave={() => {
          if (saveManualLog()) manualSheetRef.current?.close();
        }}
      />
    </View>
  );
}
