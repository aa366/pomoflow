import { useMemo, useRef, useState } from "react";
import BottomSheet from "@gorhom/bottom-sheet";
import { CalendarDays, Plus } from "lucide-react-native";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { AppHeader } from "../../components/ui/AppHeader";
import { SessionLogTable } from "../../components/log/SessionLogTable";
import { useAppData } from "../../context/AppDataContext";
import { accents, useAppTheme } from "../../theme/theme";
import { ManualLogSheet } from "../../components/log/ManualLogSheet";
import { PeriodNavigator } from "../../components/ui/PeriodNavigator";
import type { SessionLogEntry } from "../../types/log";

type Period = "Day" | "Week" | "Month" | "Year";

const periods: Period[] = ["Day", "Week", "Month", "Year"];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function SessionLog() {
  const { colors, name: themeName } = useAppTheme();
  const { logs, sessionTypes, addLog } = useAppData();
  const [period, setPeriod] = useState<Period>("Week");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedLog, setSelectedLog] = useState<SessionLogEntry | null>(null);
  const [periodModal, setPeriodModal] = useState(false);
  const manualSheetRef = useRef<BottomSheet>(null);
  const [typeId, setTypeId] = useState("work");
  const [hoursText, setHoursText] = useState("1");
  const [note, setNote] = useState("");
  const [manualDate, setManualDate] = useState<"Today" | "Yesterday">("Today");
  const [error, setError] = useState("");

  const visibleRows = useMemo(() => {
    const selected = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
    const selectedKey = toDateKey(selected);

    return logs.filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      if (period === "Day") return entry.date === selectedKey;
      if (period === "Year") return date.getFullYear() === selected.getFullYear();
      if (period === "Month") {
        return date.getFullYear() === selected.getFullYear() && date.getMonth() === selected.getMonth();
      }
      const weekStart = new Date(selected);
      weekStart.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return date >= weekStart && date <= weekEnd;
    });
  }, [logs, period, selectedDate]);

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
      {/* Log Screen - Shared app header and scrollable content */}
      <ScrollView>
        <AppHeader />
        <View className="px-5 pb-24">
          {/* Log Screen - Session log title and period selector */}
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

          {/* Log Screen - Navigable period and date picker */}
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

          {/* Log Screen - Filtered session table */}
          <SessionLogTable
            rows={visibleRows}
            sessionTypes={sessionTypes}
            containerColor={colors.container}
            elevatedColor={colors.elevated}
            outlineColor={colors.outline}
            textColor={colors.text}
            mutedColor={colors.muted}
            onSelect={setSelectedLog}
          />
        </View>
      </ScrollView>

      {/* Log Screen - Manual session floating action button */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Manually log a session"
        onPress={() => manualSheetRef.current?.expand()}
        className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: accents.amber }}
      >
        <Plus size={28} color={themeName === "dark" ? "#2A1700" : "#FFFFFF"} />
      </Pressable>

      {/* Log Screen - Period selection modal */}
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

      {/* Log Screen - Opened session detail */}
      <Modal transparent visible={selectedLog !== null} animationType="fade" onRequestClose={() => setSelectedLog(null)}>
        <Pressable className="flex-1 justify-end bg-black/50" onPress={() => setSelectedLog(null)}>
          <Pressable className="rounded-t-3xl px-5 pb-8 pt-5" style={{ backgroundColor: colors.surface }} onPress={(event) => event.stopPropagation()}>
            {selectedLog ? (
              <>
                <Text className="mb-4 text-xl font-bold" style={{ color: colors.text }}>Session Details</Text>
                <View className="mb-3 flex-row justify-between">
                  <Text className="text-sm" style={{ color: colors.muted }}>Type</Text>
                  <Text className="text-sm font-semibold" style={{ color: colors.text }}>
                    {sessionTypes.find((item) => item.id === selectedLog.typeId)?.name ?? "Other"}
                  </Text>
                </View>
                <View className="mb-3 flex-row justify-between">
                  <Text className="text-sm" style={{ color: colors.muted }}>Date</Text>
                  <Text className="text-sm" style={{ color: colors.text }}>{selectedLog.date}</Text>
                </View>
                <View className="mb-3 flex-row justify-between">
                  <Text className="text-sm" style={{ color: colors.muted }}>Hours Done</Text>
                  <Text className="text-sm font-semibold tabular-nums" style={{ color: colors.text }}>{selectedLog.hours.toFixed(2)}h</Text>
                </View>
                <Text className="mb-2 text-sm" style={{ color: colors.muted }}>Notes</Text>
                <View className="min-h-[72px] rounded-xl border p-3" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
                  <Text className="text-sm" style={{ color: colors.text }}>{selectedLog.note || "-"}</Text>
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Log Screen - Manual log bottom sheet */}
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
