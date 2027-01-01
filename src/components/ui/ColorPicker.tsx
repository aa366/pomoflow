import { Slider } from "@expo/ui/community/slider";
import { useState } from "react";
import { Text, View } from "react-native";

type ColorPickerProps = {
  value: string;
  textColor: string;
  mutedColor: string;
  trackColor: string;
  onChange: (color: string) => void;
};

function toHex(channel: number) {
  return Math.round(channel).toString(16).padStart(2, "0").toUpperCase();
}

function parseHex(hex: string) {
  const normalized = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return { red: 99, green: 102, blue: 241 };
  return {
    red: Number.parseInt(normalized.slice(0, 2), 16),
    green: Number.parseInt(normalized.slice(2, 4), 16),
    blue: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

export function ColorPicker(props: ColorPickerProps) {
  const initial = parseHex(props.value);
  const [red, setRed] = useState(initial.red);
  const [green, setGreen] = useState(initial.green);
  const [blue, setBlue] = useState(initial.blue);

  function update(channel: "red" | "green" | "blue", value: number) {
    const next = { red, green, blue, [channel]: value };
    setRed(next.red);
    setGreen(next.green);
    setBlue(next.blue);
    props.onChange(`#${toHex(next.red)}${toHex(next.green)}${toHex(next.blue)}`.toUpperCase());
  }

  const selected = `#${toHex(red)}${toHex(green)}${toHex(blue)}`.toUpperCase();

  return (
    <View className="mb-3">
      <View className="mb-3 flex-row items-center gap-3">
        <View className="h-12 w-12 rounded-full border-2" style={{ backgroundColor: selected, borderColor: props.textColor }} />
        <View>
          <Text className="text-sm font-semibold" style={{ color: props.textColor }}>Selected color</Text>
          <Text className="mt-1 text-xs tabular-nums" style={{ color: props.mutedColor }}>{selected}</Text>
        </View>
      </View>

      {([
        { label: "Red", value: red, channel: "red", tint: "#EF4444" },
        { label: "Green", value: green, channel: "green", tint: "#22C55E" },
        { label: "Blue", value: blue, channel: "blue", tint: "#3B82F6" },
      ] as const).map((item) => (
        <View key={item.label} className="mb-2">
          <View className="mb-1 flex-row justify-between">
            <Text className="text-xs" style={{ color: props.textColor }}>{item.label}</Text>
            <Text className="text-xs tabular-nums" style={{ color: props.mutedColor }}>{item.value}</Text>
          </View>
          <Slider
            value={item.value}
            minimumValue={0}
            maximumValue={255}
            step={1}
            minimumTrackTintColor={item.tint}
            maximumTrackTintColor={props.trackColor}
            thumbTintColor={item.tint}
            onValueChange={(value) => update(item.channel, value)}
            style={{ height: 36, width: "100%" }}
          />
        </View>
      ))}
    </View>
  );
}
