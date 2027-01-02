import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CategoryPills } from "../../components/timer/CategoryPills";
import { TimerControls } from "../../components/timer/TimerControls";
import { TimerModal } from "../../components/timer/TimerModal";
import { TimerRing } from "../../components/timer/TimerRing";
import { useTimer } from "../../hooks/useTimer";
import { accents, useAppTheme } from "../../theme/theme";
import type { SessionCategory, TimerSession } from "../../types/timer";
import { useAppData } from "../../context/AppDataContext";
import { getPeriodStats } from "../../db/repositories/sessionStats";
import { format } from "date-fns";
import { useTimerStore } from "../../store/timerStore";

export default function Timer() {
  const { colors, name: themeName } = useAppTheme();
  const { sessionTypes, addSessionType } = useAppData();
  const timer = useTimer();
  const setActiveTimerType = timer.setActiveType;
  const categories: SessionCategory[] = sessionTypes.map((type) => ({ name: type.name, color: type.color }));
  const [category, setCategory] = useState<SessionCategory>(categories[0]);
  const activeCategory = categories.find((item) => item.name === category.name) ?? categories[0];
  const note = useTimerStore((state) => state.draftNote);
  const setDraftNote = useTimerStore((state) => state.setDraftNote);
  const [modal, setModal] = useState<"closed" | "sessions" | "create">("closed");
  const [name, setName] = useState("");
  const [hoursText, setHoursText] = useState("0");
  const [minutesText, setMinutesText] = useState("25");
  const [secondsText, setSecondsText] = useState("0");
  const [noteModal, setNoteModal] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [error, setError] = useState("");
  const noteInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!noteModal) return;
    const timeout = setTimeout(() => {
      noteInputRef.current?.focus();
    }, 250);
    return () => clearTimeout(timeout);
  }, [noteModal]);

  useEffect(() => {
    const type = sessionTypes.find((item) => item.name === activeCategory?.name);
    setActiveTimerType(type?.id ?? (timer.selected.isBreak ? "rest" : "general"));
  }, [activeCategory?.name, sessionTypes, timer.selected.isBreak, setActiveTimerType]);

  const accent = timer.selected.isBreak ? accents.teal : accents.amber;
  const todayKey = format(new Date(), "yyyy-MM-dd");
  const todayStats = getPeriodStats(todayKey, todayKey);
  const formatTotals = (seconds: number) => {
    const totalMinutes = Math.round(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  function createSession() {
    const sessionName = name.trim();
    const hours = Number(hoursText);
    const minutes = Number(minutesText);
    const seconds = Number(secondsText);
    if (!sessionName) {
      setError("Enter a session name.");
      return;
    }
    if (
      !Number.isInteger(hours) || hours < 0 || hours > 24 ||
      !Number.isInteger(minutes) || minutes < 0 || minutes > 59 ||
      !Number.isInteger(seconds) || seconds < 0 || seconds > 59
    ) {
      setError("Use 0-24 hours, 0-59 minutes, and 0-59 seconds.");
      return;
    }
    const totalMinutes = hours * 60 + minutes + seconds / 60;
    if (totalMinutes <= 0 || totalMinutes > 24 * 60) {
      setError("Enter a duration greater than zero.");
      return;
    }
    const session: TimerSession = {
      id: `custom-${timer.sessions.length + 1}-${sessionName.toLowerCase().replace(/\s+/g, "-")}`,
      name: sessionName,
      minutes: totalMinutes,
      isBreak: false,
    };
    timer.addSession(session);
    timer.choose(session);
    setName("");
    setHoursText("0");
    setMinutesText("25");
    setSecondsText("0");
    setError("");
    setModal("closed");
  }

  function closeModal() {
    setModal("closed");
    setError("");
    setName("");
    setHoursText("0");
    setMinutesText("25");
    setSecondsText("0");
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      style={{ backgroundColor: colors.surface }}
    >
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.surface }}
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <View className="px-5 pb-3">
        {/* Timer Screen - Session and category selectors */}
        <View className="items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose a session"
            onPress={() => setModal("sessions")}
            className="h-11 w-[220px] flex-row items-center justify-center rounded-full border"
            style={{ backgroundColor: colors.container, borderColor: colors.outline }}
          >
            <View className="mr-2 h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
            <Text className="max-w-[180px] text-sm font-semibold" numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text }}>{timer.selected.name}</Text>
          </Pressable>

          <CategoryPills
            categories={categories}
            selectedName={activeCategory?.name ?? "Focus"}
            onSelect={setCategory}
            onCreate={() => setModal("create")}
            containerColor={colors.container}
            outlineColor={colors.outline}
            mutedColor={colors.muted}
            textColor={colors.text}
          />
        </View>

        {/* Timer Screen - Circular progress ring */}
        <View className="mt-1 items-center">
          <TimerRing
            secondsLeft={timer.secondsLeft}
            durationSeconds={timer.selected.minutes * 60}
            accent={accent}
            track={colors.outline}
            text={colors.text}
            muted={colors.muted}
            label={`${timer.selected.isBreak ? "Rest" : "Focus"} ${activeCategory?.name ?? "Focus"}`}
          />
        </View>

        {/* Timer Screen - Controls and session note */}
        <View className="mt-1 items-center">
          <TimerControls
            isRunning={timer.isRunning}
            canReset={timer.secondsLeft <= 0}
            accent={accent}
            containerColor={colors.container}
            outlineColor={colors.outline}
            mutedColor={colors.muted}
            onAccentText={themeName === "dark" ? "#2A1700" : "#FFFFFF"}
            onReset={timer.reset}
            onToggle={timer.toggle}
            onSkip={timer.skip}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit session note"
            onPress={() => {
              setNoteDraft(note);
              setNoteModal(true);
            }}
            className="mt-2 min-h-12 w-full justify-center rounded-2xl border px-4 py-2"
            style={{ borderColor: colors.outline, backgroundColor: colors.container }}
          >
            <Text
              numberOfLines={2}
              ellipsizeMode="tail"
              className="text-sm"
              style={{ color: note ? colors.text : colors.muted }}
            >
              {note || "Add session note..."}
            </Text>
          </Pressable>
          {/* Timer Screen - Daily worked and rested totals */}
          <View className="mt-4 w-full flex-row items-center justify-around rounded-2xl border px-4 py-2" style={{ borderColor: colors.outline, backgroundColor: colors.container }}>
            <Text className="text-sm" style={{ color: colors.muted }}>
              Worked  <Text className="font-semibold tabular-nums" style={{ color: colors.text }}>{formatTotals(todayStats.workedSeconds)}</Text>
            </Text>
            <Text className="text-lg font-semibold" style={{ color: colors.outline }}>|</Text>
            <Text className="text-sm" style={{ color: colors.muted }}>
              Rested  <Text className="font-semibold tabular-nums" style={{ color: colors.text }}>{formatTotals(todayStats.restSeconds)}</Text>
            </Text>
          </View>
        </View>
      </View>

      <TimerModal
        mode={modal}
        sessions={timer.sessions}
        name={name}
        minutesText={minutesText}
        hoursText={hoursText}
        secondsText={secondsText}
        error={error}
        surfaceColor={colors.surface}
        containerColor={colors.container}
        outlineColor={colors.outline}
        textColor={colors.text}
        mutedColor={colors.muted}
        onAccentText={themeName === "dark" ? "#2A1700" : "#FFFFFF"}
        onClose={closeModal}
        onChoose={(session) => {
          timer.choose(session);
          setModal("closed");
        }}
        onNameChange={setName}
        onMinutesChange={setMinutesText}
        onHoursChange={setHoursText}
        onSecondsChange={setSecondsText}
        onCreate={createSession}
        onDelete={(session) => timer.removeSession(session.id)}
        sessionTypes={sessionTypes}
        onCreateType={addSessionType}
      />

      <Modal transparent visible={noteModal} animationType="fade" onRequestClose={() => setNoteModal(false)}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable className="flex-1 items-center justify-center bg-black/50 px-5" onPress={() => setNoteModal(false)}>
            <Pressable
              accessibilityViewIsModal
              className="w-full max-w-md rounded-2xl px-5 pb-5 pt-5"
              style={{ backgroundColor: colors.surface }}
              onPress={(event) => event.stopPropagation()}
            >
              <Text className="mb-3 text-xl font-bold" style={{ color: colors.text }}>Session Note</Text>
              <TextInput
                ref={noteInputRef}
                value={noteDraft}
                onChangeText={setNoteDraft}
                placeholder="Write a session note..."
                placeholderTextColor={colors.muted}
                multiline
                maxLength={500}
                textAlignVertical="top"
                className="min-h-[120px] rounded-xl border px-3 py-3 text-sm"
                style={{ borderColor: colors.outline, color: colors.text, backgroundColor: colors.container }}
              />
              <View className="mt-4 flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setNoteModal(false)}
                  className="h-12 flex-1 items-center justify-center rounded-xl border"
                  style={{ borderColor: colors.outline }}
                >
                  <Text style={{ color: colors.text }}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setDraftNote(noteDraft);
                    setNoteModal(false);
                  }}
                  className="h-12 flex-1 items-center justify-center rounded-xl"
                  style={{ backgroundColor: accents.amber }}
                >
                  <Text className="font-bold" style={{ color: themeName === "dark" ? "#2A1700" : "#FFFFFF" }}>Save Note</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
