import path from "path";
import { fileURLToPath } from "url";

export const getPublicDir = (url) => {
  const __filename = fileURLToPath(url);
  const __dirname = path.dirname(__filename);
  const publicDir = path.join(__dirname, "public");

  return publicDir;
};

export const clamp = (x, min, max) => Math.max(min, Math.min(max, Number(x)));

export const hsvToRgb = (h, s, v) => {
  // h: 0..360, s: 0..1, v: 0..1
  const c = v * s;
  const hh = (h % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let r1 = 0,
    g1 = 0,
    b1 = 0;

  if (0 <= hh && hh < 1) [r1, g1, b1] = [c, x, 0];
  else if (1 <= hh && hh < 2) [r1, g1, b1] = [x, c, 0];
  else if (2 <= hh && hh < 3) [r1, g1, b1] = [0, c, x];
  else if (3 <= hh && hh < 4) [r1, g1, b1] = [0, x, c];
  else if (4 <= hh && hh < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  const m = v - c;

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
};
