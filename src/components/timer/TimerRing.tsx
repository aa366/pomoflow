import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { formatTimer } from "../../lib/timer";

type TimerRingProps = {
  secondsLeft: number;
  durationSeconds: number;
  accent: string;
  track: string;
  text: string;
  muted: string;
  label: string;
};

export function TimerRing({ secondsLeft, durationSeconds, accent, track, text, muted, label }: TimerRingProps) {
  const circumference = 678.58;
  const elapsed = durationSeconds - secondsLeft;
  const progress = durationSeconds === 0 ? 0 : Math.min(1, Math.max(0, elapsed / durationSeconds));

  return (
    <View className="h-[248px] w-[248px] items-center justify-center">
      <Svg width={248} height={248} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx="124" cy="124" r="108" fill="none" stroke={track} strokeWidth="10" opacity={0.45} />
        <Circle
          cx="124"
          cy="124"
          r="108"
          fill="none"
          stroke={accent}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </Svg>
      <Text className="text-[56px] font-bold tabular-nums" style={{ color: text }}>{formatTimer(secondsLeft)}</Text>
      <Text className="mt-1 text-sm" style={{ color: muted }}>{label}</Text>
    </View>
  );
}
