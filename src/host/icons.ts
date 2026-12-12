// Hand-drawn 24px stroke icons (Lucide-style geometry). No icon dependency:
// paths are inlined so they inherit `currentColor` and render identically on
// every platform — unlike emoji, which vary by OS and stay multicolour when
// the surrounding tab is active.

export const ICONS = {
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  login: '<path d="M14 3h3a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-3"/><path d="m10 16 4-4-4-4"/><path d="M14 12H3"/>',
  chart: '<path d="M3 21h18"/><path d="M6 21v-6"/><path d="M12 21V8"/><path d="M18 21v-9"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3.5 6h.01"/><path d="M3.5 12h.01"/><path d="M3.5 18h.01"/>',
  chat: '<path d="M20 15.5A2.5 2.5 0 0 1 17.5 18H8l-4 3.5V6a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 6z"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  bag: '<path d="M5.5 7h13l1 13.2a.9.9 0 0 1-.9 1H5.4a.9.9 0 0 1-.9-1z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',

  colors: '<circle cx="9" cy="9.5" r="5"/><circle cx="15" cy="9.5" r="5"/><circle cx="12" cy="15" r="5"/>',
  surface: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
  shape: '<path d="M4 20V11a7 7 0 0 1 7-7h9"/>',
  elevation: '<rect x="3" y="3" width="12" height="12" rx="3"/><path d="M8 21h9a4 4 0 0 0 4-4V8"/>',
  type: '<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  motion: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  density: '<path d="M4 4h16"/><path d="M4 20h16"/><path d="M12 9v6"/><path d="m9.5 11.5 2.5-2.5 2.5 2.5"/><path d="m9.5 12.5 2.5 2.5 2.5-2.5"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/>',

  sliders: '<path d="M4 7h9"/><path d="M17 7h3"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  download: '<path d="M12 3v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 20h15"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><ellipse cx="12" cy="12" rx="4" ry="8.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/><path d="m5.2 5.2 1.4 1.4"/><path d="m17.4 17.4 1.4 1.4"/><path d="m18.8 5.2-1.4 1.4"/><path d="m6.6 17.4-1.4 1.4"/>',
  moon: '<path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a7 7 0 0 0 9.7 9.7z"/>',
  replay: '<path d="M3.5 12a8.5 8.5 0 1 0 2.9-6.4"/><path d="M3.5 4.5V9H8"/>',
  chevron: '<path d="m6 9.5 6 6 6-6"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  wand: '<path d="M14.5 4.5 19.5 9.5"/><path d="M4 20 15.5 8.5a2.1 2.1 0 0 1 3 3L7 23"/>',
  sparkles: '<path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3z"/><path d="M18.5 16.5 19.3 18.7 21.5 19.5 19.3 20.3 18.5 22.5 17.7 20.3 15.5 19.5 17.7 18.7z"/>',
  send: '<path d="M4 12 20.5 4.5 16 20.5l-4-6.5z"/><path d="M12 14 20.5 4.5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3.5 3.5L16 12l4 4"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7 7.5 20h9L17.5 7"/><path d="M10 11v5M14 11v5"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M11.5 10.5 21 11l-.5 3-2.5.5-.5 2.5-2.5.5-.5-2.5"/>',
  rules: '<path d="M12 3.5v17"/><path d="M5 7h14"/><path d="m5 7-2.5 5.5a3 3 0 0 0 5 0z"/><path d="m19 7-2.5 5.5a3 3 0 0 0 5 0z"/><path d="M7.5 19.5h9"/>',
  close: '<path d="m6 6 12 12"/><path d="m18 6-12 12"/>',
  expand: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  collapse: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M16 3v3a2 2 0 0 0 2 2h3"/><path d="M8 21v-3a2 2 0 0 0-2-2H3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
  dot: '<circle cx="12" cy="12" r="2"/>',
} as const

export type IconName = keyof typeof ICONS