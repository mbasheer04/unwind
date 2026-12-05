import Svg, { Circle, Path } from 'react-native-svg';

export const ICONS = {
  back: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  phone: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2',
  call: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  watch: 'M9 7V3h6v4M9 17v4h6v-4M7 7h10v10H7zM12 10v2l1 1',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  bars: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  jar: 'M6 3h12v4a6 6 0 0 1-12 0zM9 21h6M12 13v8',
  music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z',
  pulse: 'M3 12h3l3-6 4 12 3-6h5',
  sun: 'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z',
  line: 'M3 12h4l2-5l4 10l2-5h6',
  chat: 'M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  check: 'M5 12.5l4.5 4.5L19 7',
  plus: 'M12 5v14M5 12h14',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, stroke = 1.8, color = '#231F33' }: { name: IconName; size?: number; stroke?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** The brand wave mark. */
export function Logo({ size = 28, bg = '#EEEAFB', stroke = 2.2 }: { size?: number; bg?: string; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx="16" cy="16" r="16" fill={bg} />
      <Path d="M6 16C8 9 11 9 13 16S18 21 20 16S24 14 26 16" fill="none" stroke="#5B4BB7" strokeWidth={stroke} strokeLinecap="round" />
    </Svg>
  );
}

/** White wave on transparent, used inside the purple mic buttons. */
export function Wave({ size = 48, stroke = 2.4 }: { size?: number; stroke?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Path d="M5 16C7.5 8.5 10.5 8.5 13 16S18 22 20.5 16S24.5 13.5 27 16" fill="none" stroke="#FFFFFF" strokeWidth={stroke} strokeLinecap="round" />
    </Svg>
  );
}
