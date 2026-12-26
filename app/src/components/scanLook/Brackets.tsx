import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';

interface BracketsProps {
  width: number;
  height: number;
  radius: number;
  /** The straight part of each corner. */
  arm?: number;
  stroke?: number;
}

/** Room around the corners for the glow. */
const PAD = 8;

/** Four glowing corners around their parent's box, like a camera's focus frame. */
export function Brackets({ width: w, height: h, radius, arm = 12, stroke = 3 }: BracketsProps) {
  const { colors } = useTheme();
  const r = Math.min(radius, w / 2, h / 2);
  // At most half of what is left of each side, so the corners never meet.
  const a = Math.min(arm, (w / 2 - r) / 2, (h / 2 - r) / 2);
  const d = [
    `M0 ${r + a}V${r}A${r} ${r} 0 0 1 ${r} 0H${r + a}`,
    `M${w - r - a} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${r + a}`,
    `M${w} ${h - r - a}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${w - r - a}`,
    `M${r + a} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${h - r - a}`,
  ].join('');
  return (
    <View style={[styles.box, { width: w + PAD * 2, height: h + PAD * 2 }]} pointerEvents="none">
      <Svg width={w + PAD * 2} height={h + PAD * 2} viewBox={`${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}`}>
        {/* The glow: the same line, wider and fainter underneath. */}
        <Path d={d} stroke={colors.scanBeam} strokeOpacity={0.16} strokeWidth={stroke * 4} strokeLinecap="round" fill="none" />
        <Path d={d} stroke={colors.scanBeam} strokeOpacity={0.28} strokeWidth={stroke * 2.2} strokeLinecap="round" fill="none" />
        <Path d={d} stroke={colors.scanBeam} strokeWidth={stroke} strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute', left: -PAD, top: -PAD } });
