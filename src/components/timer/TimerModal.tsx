import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useState } from "react";
import { Trash2 } from "lucide-react-native";
import type { TimerSession } from "../../types/timer";
import type { SessionType } from "../../types/app";
import { accents } from "../../theme/theme";
import { ColorPicker } from "../ui/ColorPicker";
import { ConfirmDialog } from "../ui/ConfirmDialog";

type TimerModalProps = {
  mode: "closed" | "sessions" | "create";
  sessions: TimerSession[];
  name: string;
  minutesText: string;
  error: string;
  surfaceColor: string;
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  onAccentText: string;
  onClose: () => void;
  onChoose: (session: TimerSession) => void;
  onNameChange: (value: string) => void;
  onMinutesChange: (value: string) => void;
  onCreate: () => void;
  onDelete: (session: TimerSession) => void;
  sessionTypes: SessionType[];
  onCreateType: (type: SessionType) => void;
  hoursText: string;
  secondsText: string;
  onHoursChange: (value: string) => void;
  onSecondsChange: (value: string) => void;
};

export function TimerModal(props: TimerModalProps) {
  const [createTab, setCreateTab] = useState<"session" | "type">("session");
  const [typeName, setTypeName] = useState("");
  const [typeError, setTypeError] = useState("");
  const [typeColor, setTypeColor] = useState(accents.study);
  const [colorPickerRevision, setColorPickerRevision] = useState(0);
  const [sessionToDelete, setSessionToDelete] = useState<TimerSession | null>(null);

  if (props.mode === "closed") return null;

  function confirmDelete(session: TimerSession) {
    setSessionToDelete(session);
  }

  function saveType() {
    const name = typeName.trim();
    if (!name) {
      setTypeError("Enter a session type name.");
      return;
    }
    if (name.toLowerCase() === "general") {
      setTypeError("General is reserved as the fallback type.");
      return;
    }
    if (props.sessionTypes.some((type) => type.name.toLowerCase() === name.toLowerCase())) {
      setTypeError("That session type already exists.");
      return;
    }
    props.onCreateType({
      id: `custom-${Date.now()}`,
      name,
      color: typeColor.toUpperCase(),
      isRest: false,
    });
    setTypeName("");
    setTypeError("");
    props.onClose();
  }

  return (
    <Modal transparent visible animationType="fade" onRequestClose={props.onClose}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
      <Pressable className="flex-1 items-center justify-center bg-black/50 px-5" onPress={props.onClose}>
        <Pressable
          accessibilityViewIsModal
          className="w-full max-w-md rounded-2xl p-5"
          style={{ backgroundColor: props.surfaceColor }}
          onPress={(event) => event.stopPropagation()}
        >
          {props.mode === "sessions" ? (
            <>
              {/* Timer Modal - Existing session list */}
              <Text className="mb-3 text-xl font-bold" style={{ color: props.textColor }}>Choose a session</Text>
              <ScrollView className="max-h-[320px]" showsVerticalScrollIndicator>
                {props.sessions.map((session, index) => (
                  <View
                    key={session.id}
                    className="h-16 flex-row items-center"
                    style={index === props.sessions.length - 1 ? undefined : { borderBottomWidth: 1, borderColor: props.outlineColor }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => props.onChoose(session)}
                      className="h-16 flex-1 flex-row items-center"
                    >
                      <View className="mr-3 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: session.isBreak ? accents.teal : accents.amber }} />
                      <Text className="flex-1 text-sm font-semibold" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.textColor }}>{session.name}</Text>
                      <Text className="mr-3 text-xs" style={{ color: props.mutedColor }}>{session.minutes} min</Text>
                    </Pressable>
                    {!["focus", "short-break", "long-break"].includes(session.id) ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${session.name}`}
                        onPress={() => confirmDelete(session)}
                        className="h-11 w-11 items-center justify-center"
                      >
                        <Trash2 size={18} color="#F87171" />
                      </Pressable>
                    ) : null}
                  </View>
                ))}
              </ScrollView>
            </>
          ) : (
            <>
              {/* Timer Modal - Create custom session form */}
              <Text className="mb-3 text-xl font-bold" style={{ color: props.textColor }}>New</Text>
              <View className="mb-4 h-12 flex-row rounded-full border p-1" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
                {(["session", "type"] as const).map((tab) => (
                  <Pressable
                    key={tab}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: createTab === tab }}
                    onPress={() => setCreateTab(tab)}
                    className="flex-1 items-center justify-center rounded-full"
                    style={createTab === tab ? { backgroundColor: `${accents.amber}26` } : undefined}
                  >
                    <Text className="text-sm font-semibold" style={{ color: createTab === tab ? accents.amber : props.mutedColor }}>
                      {tab === "session" ? "Session" : "Type"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {createTab === "session" ? (
                <>
                  <TextInput
                    value={props.name}
                    onChangeText={props.onNameChange}
                    placeholder="Session name"
                    placeholderTextColor={props.mutedColor}
                    maxLength={10}
                    className="h-12 rounded-xl border px-3"
                    style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
                  />
                  <View className="mt-3 flex-row gap-2">
                    {[
                      { label: "Hours", value: props.hoursText, onChange: props.onHoursChange },
                      { label: "Minutes", value: props.minutesText, onChange: props.onMinutesChange },
                      { label: "Seconds", value: props.secondsText, onChange: props.onSecondsChange },
                    ].map((field) => (
                      <View key={field.label} className="flex-1">
                        <Text className="mb-1 text-xs" style={{ color: props.mutedColor }}>{field.label}</Text>
                        <TextInput
                          value={field.value}
                          onChangeText={field.onChange}
                          keyboardType="number-pad"
                          maxLength={field.label === "Hours" ? 2 : 3}
                          placeholder="0"
                          placeholderTextColor={props.mutedColor}
                          className="h-12 rounded-xl border px-3 text-center"
                          style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
                        />
                      </View>
                    ))}
                  </View>
                  {props.error ? <Text className="mt-2 text-xs" style={{ color: "#DC2626" }}>{props.error}</Text> : null}
                  <View className="mt-4 flex-row gap-3">
                    <Pressable accessibilityRole="button" onPress={props.onClose} className="h-12 flex-1 items-center justify-center rounded-xl border" style={{ borderColor: props.outlineColor }}>
                      <Text style={{ color: props.textColor }}>Cancel</Text>
                    </Pressable>
                    <Pressable accessibilityRole="button" onPress={props.onCreate} className="h-12 flex-1 items-center justify-center rounded-xl" style={{ backgroundColor: accents.amber }}>
                      <Text className="font-bold" style={{ color: props.onAccentText }}>Save Session</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <TextInput
                    value={typeName}
                    onChangeText={setTypeName}
                    placeholder="Type name"
                    placeholderTextColor={props.mutedColor}
                    maxLength={10}
                    className="h-12 rounded-xl border px-3"
                    style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
                  />
                  <Text className="mb-2 mt-4 text-xs" style={{ color: props.mutedColor }}>Color</Text>
                  <View className="mb-4 flex-row gap-3">
                    {[accents.amber, accents.study, accents.coding, accents.reading, accents.teal].map((color) => (
                      <Pressable
                        key={color}
                        accessibilityRole="button"
                        accessibilityLabel={`Choose color ${color}`}
                        onPress={() => {
                          setTypeColor(color);
                          setColorPickerRevision((revision) => revision + 1);
                        }}
                        className="h-11 w-11 items-center justify-center rounded-full border"
                        style={{ borderColor: typeColor === color ? props.textColor : "transparent", backgroundColor: color }}
                      />
                    ))}
                  </View>
                  <ColorPicker
                    key={colorPickerRevision}
                    value={typeColor}
                    textColor={props.textColor}
                    mutedColor={props.mutedColor}
                    trackColor={props.containerColor}
                    onChange={setTypeColor}
                  />
                  {typeError ? <Text className="mb-2 text-xs" style={{ color: "#DC2626" }}>{typeError}</Text> : null}
                  <Pressable accessibilityRole="button" onPress={saveType} className="h-12 items-center justify-center rounded-xl" style={{ backgroundColor: accents.amber }}>
                    <Text className="font-bold" style={{ color: props.onAccentText }}>Add Type</Text>
                  </Pressable>
                </>
              )}
            </>
          )}
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
      <ConfirmDialog
        visible={sessionToDelete !== null}
        title="Delete session"
        message={sessionToDelete ? `Delete "${sessionToDelete.name}"? This cannot be undone.` : ""}
        surfaceColor={props.surfaceColor}
        containerColor={props.containerColor}
        outlineColor={props.outlineColor}
        textColor={props.textColor}
        mutedColor={props.mutedColor}
        onCancel={() => setSessionToDelete(null)}
        onConfirm={() => {
          if (sessionToDelete) props.onDelete(sessionToDelete);
          setSessionToDelete(null);
        }}
      />
    </Modal>
  );
}
