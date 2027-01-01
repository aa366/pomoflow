import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import type { TimerSession } from "../../types/timer";
import { accents } from "../../theme/theme";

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
};

export function TimerModal(props: TimerModalProps) {
  if (props.mode === "closed") return null;

  return (
    <Modal transparent visible animationType="fade" onRequestClose={props.onClose}>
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
              <ScrollView className="max-h-[420px]" showsVerticalScrollIndicator>
                {props.sessions.map((session) => (
                  <View key={session.id} className="h-16 flex-row items-center border-b" style={{ borderColor: props.outlineColor }}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => props.onChoose(session)}
                      className="h-16 flex-1 flex-row items-center"
                    >
                      <View className="mr-3 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: session.isBreak ? accents.teal : accents.amber }} />
                      <Text className="flex-1 text-sm font-semibold" style={{ color: props.textColor }}>{session.name}</Text>
                      <Text className="mr-3 text-xs" style={{ color: props.mutedColor }}>{session.minutes} min</Text>
                    </Pressable>
                    {props.sessions.length > 1 ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${session.name}`}
                        onPress={() => props.onDelete(session)}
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
              <Text className="mb-4 text-xl font-bold" style={{ color: props.textColor }}>New session</Text>
              <TextInput
                value={props.name}
                onChangeText={props.onNameChange}
                placeholder="Session name"
                placeholderTextColor={props.mutedColor}
                className="h-12 rounded-xl border px-3"
                style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
              />
              <TextInput
                value={props.minutesText}
                onChangeText={props.onMinutesChange}
                keyboardType="number-pad"
                placeholder="25"
                placeholderTextColor={props.mutedColor}
                className="mt-3 h-12 rounded-xl border px-3"
                style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
              />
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
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
