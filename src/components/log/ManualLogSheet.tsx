import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef, useMemo } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { SessionType } from "../../types/app";
import { accents } from "../../theme/theme";

type ManualLogSheetProps = {
  sessionTypes: SessionType[];
  typeId: string;
  hoursText: string;
  note: string;
  manualDate: "Today" | "Yesterday";
  error: string;
  surfaceColor: string;
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  onAccentText: string;
  onTypeChange: (id: string) => void;
  onHoursChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onDateChange: (value: "Today" | "Yesterday") => void;
  onSave: () => void;
};

export const ManualLogSheet = forwardRef<BottomSheet, ManualLogSheetProps>(
  function ManualLogSheet(props, ref) {
    const snapPoints = useMemo(() => ["78%"], []);

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={(backdropProps) => (
          <BottomSheetBackdrop {...backdropProps} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
        )}
        backgroundStyle={{ backgroundColor: props.surfaceColor }}
        handleIndicatorStyle={{ backgroundColor: props.mutedColor }}
      >
        <BottomSheetView style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 32 }}>
          <Text className="mb-4 text-xl font-bold" style={{ color: props.textColor }}>Log Session</Text>

          <Text className="mb-2 text-xs" style={{ color: props.mutedColor }}>Date</Text>
          <View className="mb-4 flex-row gap-2">
            {(["Today", "Yesterday"] as const).map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => props.onDateChange(item)}
                className="h-11 flex-1 items-center justify-center rounded-full border"
                style={{
                  borderColor: props.manualDate === item ? accents.amber : props.outlineColor,
                  backgroundColor: props.manualDate === item ? `${accents.amber}26` : props.containerColor,
                }}
              >
                <Text className="text-sm" style={{ color: props.manualDate === item ? accents.amber : props.textColor }}>{item}</Text>
              </Pressable>
            ))}
          </View>

          <Text className="mb-2 text-xs" style={{ color: props.mutedColor }}>Session type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <View className="flex-row gap-2">
              {props.sessionTypes.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => props.onTypeChange(item.id)}
                  className="h-11 items-center justify-center rounded-full border px-4"
                  style={{
                    borderColor: props.typeId === item.id ? item.color : props.outlineColor,
                    backgroundColor: props.typeId === item.id ? `${item.color}26` : props.containerColor,
                  }}
                >
                  <Text className="text-sm" style={{ color: props.typeId === item.id ? item.color : props.textColor }}>{item.name}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <TextInput
            value={props.hoursText}
            onChangeText={props.onHoursChange}
            keyboardType="decimal-pad"
            placeholder="Hours"
            placeholderTextColor={props.mutedColor}
            className="h-12 rounded-xl border px-3"
            style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
          />
          <TextInput
            value={props.note}
            onChangeText={props.onNoteChange}
            placeholder="What did you work on?"
            placeholderTextColor={props.mutedColor}
            className="mt-3 h-20 rounded-xl border px-3"
            multiline
            maxLength={500}
            textAlignVertical="top"
            style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
          />
          {props.error ? <Text className="mt-2 text-xs" style={{ color: "#F87171" }}>{props.error}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={props.onSave}
            className="mt-4 h-12 items-center justify-center rounded-xl"
            style={{ backgroundColor: accents.amber }}
          >
            <Text className="font-bold" style={{ color: props.onAccentText }}>Save Session</Text>
          </Pressable>
        </BottomSheetView>
      </BottomSheet>
    );
  },
);
