import { useMemo, useRef, useState } from "react";
import BottomSheet from "@gorhom/bottom-sheet";
import { CalendarDays, Combine, Plus, Trash2 } from "lucide-react-native";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SessionLogTable } from "../../components/log/SessionLogTable";
import { useAppData } from "../../context/AppDataContext";
import { accents, useAppTheme } from "../../theme/theme";
import { ManualLogSheet } from "../../components/log/ManualLogSheet";
import { PeriodNavigator } from "../../components/ui/PeriodNavigator";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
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
  const { logs, sessionTypes, addLog, removeLog } = useAppData();
  const [period, setPeriod] = useState<Period>("Week");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedLog, setSelectedLog] = useState<SessionLogEntry | null>(null);
  const [periodModal, setPeriodModal] = useState(false);
  const manualSheetRef = useRef<BottomSheet>(null);
  const [typeId, setTypeId] = useState("focus");
  const [hoursText, setHoursText] = useState("1");
  const [minutesText, setMinutesText] = useState("0");
  const [note, setNote] = useState("");
  const [manualDate, setManualDate] = useState(new Date());
  const [error, setError] = useState("");
  const [combineByDay, setCombineByDay] = useState(false);
  const [logToDelete, setLogToDelete] = useState<SessionLogEntry | null>(null);

  const visibleRows = useMemo(() => {
    const selected = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
    const selectedKey = toDateKey(selected);

    const periodRows = logs.filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      if (period === "Day") return entry.date === selectedKey;
      if (period === "Year") return date.getFullYear() === selected.getFullYear();
      if (period === "Month") {
        return date.getFullYear() === selected.getFullYear() && date.getMonth() === selected.getMonth();
      }
      const weekStart = new Date(selected);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return date >= weekStart && date <= weekEnd;
    });

    if (!combineByDay) return periodRows;

    const groups = new Map<string, SessionLogEntry[]>();
    for (const row of periodRows) {
      const rows = groups.get(row.date) ?? [];
      rows.push(row);
      groups.set(row.date, rows);
    }

    return [...groups.entries()].map(([date, rows]) => {
      const typeCounts = new Map<string, number>();
      for (const row of rows) {
        typeCounts.set(row.typeId, (typeCounts.get(row.typeId) ?? 0) + 1);
      }
      const typeId = [...typeCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "general";
      return {
        id: `combined-view-${date}`,
        date,
        typeId,
        hours: rows.reduce((sum, row) => sum + row.hours, 0),
        note: rows.map((row) => row.note.trim()).filter(Boolean).join(" "),
      };
    });
  }, [logs, period, selectedDate, combineByDay]);

  function saveManualLog() {
    if (sessionTypes.length === 0) {
      setError("There is no session type to select.");
      return false;
    }
    const hours = Number(hoursText);
    const minutes = Number(minutesText);
    if (
      !Number.isInteger(hours) || hours < 0 || hours > 24 ||
      !Number.isInteger(minutes) || minutes < 0 || minutes > 59
    ) {
      setError("Use 0-24 hours and 0-59 minutes.");
      return false;
    }
    const totalHours = hours + minutes / 60;
    if (totalHours <= 0 || totalHours > 24) {
      setError("Enter a duration greater than zero.");
      return false;
    }

    addLog({
      id: `manual-${Date.now()}`,
      date: toDateKey(manualDate),
      typeId,
      hours: totalHours,
      note: note.trim(),
    });
    setHoursText("1");
    setMinutesText("0");
    setManualDate(new Date());
    setNote("");
    setError("");
    return true;
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <ScrollView>
        <View className="px-5 pb-24">
          {/* Log Screen - Session log title and period selector */}
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-[28px] font-bold" style={{ color: colors.text }}>Session Log</Text>
            <View className="flex-row items-center gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={combineByDay ? "Show separate sessions" : "Combine sessions by day"}
                accessibilityState={{ selected: combineByDay }}
                onPress={() => setCombineByDay((current) => !current)}
                className="h-11 w-11 items-center justify-center rounded-full border"
                style={{
                  borderColor: combineByDay ? accents.amber : colors.outline,
                  backgroundColor: combineByDay ? `${accents.amber}26` : colors.container,
                }}
              >
                <Combine size={17} color={combineByDay ? accents.amber : colors.text} />
              </Pressable>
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
                <View className="mb-3 flex-row justify-between">
                  <Text className="text-sm" style={{ color: colors.muted }}>Source</Text>
                  <Text className="text-sm font-semibold" style={{ color: accents.amber }}>
                    {selectedLog.source === "timer" ? "Timer" : selectedLog.source === "manual" ? "Manual" : "Unknown"}
                  </Text>
                </View>
                <Text className="mb-2 text-sm" style={{ color: colors.muted }}>Notes</Text>
                <View className="min-h-[72px] rounded-xl border p-3" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
                  <Text className="text-sm" style={{ color: colors.text }}>{selectedLog.note || "-"}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setLogToDelete(selectedLog)}
                  className="mt-4 h-12 flex-row items-center justify-center rounded-xl border"
                  style={{ borderColor: "#F87171" }}
                >
                  <Trash2 size={18} color="#F87171" />
                  <Text className="ml-2 font-semibold" style={{ color: "#F87171" }}>Delete Log</Text>
                </Pressable>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <ConfirmDialog
        visible={logToDelete !== null}
        title="Delete log"
        message="Delete this session log? This cannot be undone."
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onCancel={() => setLogToDelete(null)}
        onConfirm={() => {
          if (logToDelete) removeLog(logToDelete.id);
          setLogToDelete(null);
          setSelectedLog(null);
        }}
      />

      {/* Log Screen - Manual log bottom sheet */}
      <ManualLogSheet
        ref={manualSheetRef}
        sessionTypes={sessionTypes}
        typeId={typeId}
        hoursText={hoursText}
        minutesText={minutesText}
        note={note}
        selectedDate={manualDate}
        error={error}
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onAccentText={themeName === "dark" ? "#2A1700" : "#FFFFFF"}
        onTypeChange={setTypeId}
        onHoursChange={setHoursText}
        onMinutesChange={setMinutesText}
        onNoteChange={setNote}
        onDateChange={setManualDate}
        onSave={() => {
          if (saveManualLog()) manualSheetRef.current?.close();
        }}
      />
    </View>
  );
}
