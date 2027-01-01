import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { DateTimePicker, type DateTimePickerEvent } from "@expo/ui/community/datetime-picker";
import { forwardRef, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { SessionType } from "../../types/app";
import { accents } from "../../theme/theme";

type ManualLogSheetProps = {
  sessionTypes: SessionType[];
  typeId: string;
  hoursText: string;
  minutesText: string;
  note: string;
  selectedDate: Date;
  error: string;
  surfaceColor: string;
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  onAccentText: string;
  onTypeChange: (id: string) => void;
  onHoursChange: (value: string) => void;
  onMinutesChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onDateChange: (value: Date) => void;
  onSave: () => void;
};

export const ManualLogSheet = forwardRef<BottomSheet, ManualLogSheetProps>(
  function ManualLogSheet(props, ref) {
    const snapPoints = useMemo(() => ["92%"], []);
    const [showPicker, setShowPicker] = useState(false);

    function onPickerChange(_: DateTimePickerEvent, date?: Date) {
      setShowPicker(false);
      if (date) {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (date <= today) props.onDateChange(date);
      }
    }

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        backdropComponent={(backdropProps) => (
          <BottomSheetBackdrop {...backdropProps} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
        )}
        backgroundStyle={{ backgroundColor: props.surfaceColor }}
        handleIndicatorStyle={{ backgroundColor: props.mutedColor }}
      >
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        >
          <Text className="mb-4 text-xl font-bold" style={{ color: props.textColor }}>Log Session</Text>

          <Text className="mb-2 text-xs" style={{ color: props.mutedColor }}>Date</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowPicker(true)}
            className="mb-4 h-12 items-center justify-center rounded-xl border"
            style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}
          >
            <Text className="text-sm font-semibold" style={{ color: accents.amber }}>
              {new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(props.selectedDate)}
            </Text>
          </Pressable>
          {showPicker ? (
            <DateTimePicker
              value={props.selectedDate}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={onPickerChange}
            />
          ) : null}

          <Text className="mb-2 text-xs" style={{ color: props.mutedColor }}>Session type</Text>
          {props.sessionTypes.length === 0 ? (
            <View className="mb-4 h-12 items-center justify-center rounded-xl border" style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}>
              <Text className="text-sm" style={{ color: props.mutedColor }}>There is no session type to select</Text>
            </View>
          ) : (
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
                  <Text className="max-w-[120px] text-sm" numberOfLines={1} ellipsizeMode="tail" style={{ color: props.typeId === item.id ? item.color : props.textColor }}>{item.name}</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
          )}

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="mb-1 text-xs" style={{ color: props.mutedColor }}>Hours</Text>
              <TextInput
                value={props.hoursText}
                onChangeText={props.onHoursChange}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={props.mutedColor}
                className="h-12 rounded-xl border px-3 text-center"
                style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
              />
            </View>
            <View className="flex-1">
              <Text className="mb-1 text-xs" style={{ color: props.mutedColor }}>Minutes</Text>
              <TextInput
                value={props.minutesText}
                onChangeText={props.onMinutesChange}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={props.mutedColor}
                className="h-12 rounded-xl border px-3 text-center"
                style={{ borderColor: props.outlineColor, color: props.textColor, backgroundColor: props.containerColor }}
              />
            </View>
          </View>
          <TextInput
            value={props.note}
            onChangeText={props.onNoteChange}
            placeholder="What did you accomplish?"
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
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);
