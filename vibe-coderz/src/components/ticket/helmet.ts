// The Vibecoderzz helmet. The site, the loader and scripts/build-brand.mjs all draw from here.
export const box = "8 6 184 188";
export const shell =
  "M100 14C154 14 184 50 184 96C184 131 165 151 141 161L106 184Q100 188 94 184L59 161C35 151 16 131 16 96C16 50 46 14 100 14Z";
export const visor =
  "M42 78C64 64 136 64 158 78Q164 82 163 90C162 111 149 123 134 129L105 147Q100 150 95 147L66 129C51 123 38 111 37 90Q36 82 42 78Z";
export const eyes = [63, 123].map((x) => ({ x, y: 85, width: 14, height: 28, rx: 7 }));
// For icons of 48 pixels and less: a wider visor and bigger eyes.
export const small = {
  visor:
    "M34 75C60 58 140 58 166 75Q173 80 172 89C171 113 156 127 139 134L106 154Q100 158 94 154L61 134C44 127 29 113 28 89Q27 80 34 75Z",
  eyes: [58, 122].map((x) => ({ x, y: 81, width: 20, height: 36, rx: 10 })),
};
