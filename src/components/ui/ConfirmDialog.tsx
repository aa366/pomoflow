import { Modal, Pressable, Text, View } from "react-native";

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  surfaceColor: string;
  containerColor: string;
  outlineColor: string;
  textColor: string;
  mutedColor: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <Modal
      transparent
      visible={props.visible}
      animationType="fade"
      onRequestClose={props.onCancel}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close confirmation"
        className="flex-1 items-center justify-center bg-black/50 px-5"
        onPress={props.onCancel}
      >
        <Pressable
          accessibilityViewIsModal
          className="w-full max-w-md rounded-2xl border p-5"
          style={{
            backgroundColor: props.surfaceColor,
            borderColor: props.outlineColor,
          }}
          onPress={(event) => event.stopPropagation()}
        >
          <Text className="text-xl font-bold" style={{ color: props.textColor }}>
            {props.title}
          </Text>
          <Text className="mt-3 text-sm" style={{ color: props.mutedColor }}>
            {props.message}
          </Text>
          <View className="mt-5 flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={props.onCancel}
              className="h-12 flex-1 items-center justify-center rounded-xl border"
              style={{ borderColor: props.outlineColor, backgroundColor: props.containerColor }}
            >
              <Text className="font-semibold" style={{ color: props.textColor }}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={props.onConfirm}
              className="h-12 flex-1 items-center justify-center rounded-xl"
              style={{ backgroundColor: "#DC2626" }}
            >
              <Text className="font-bold text-white">
                {props.confirmLabel ?? "Delete"}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
