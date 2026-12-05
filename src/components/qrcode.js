/**
 * Minimal, zero-dependency, offline ISO/IEC 18004 QR Code SVG generator.
 * Supports Byte mode, Error Correction Level L, Versions 1–10 (up to 271 UTF-8 bytes).
 * Runs 100% locally in the browser — zero network requests, total privacy.
 */

// Error Correction Level L table for Versions 1..10:
// [totalDataCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW]
const VERSION_TABLE_L = [
  null,
  [19, 7, 1, 19, 0, 0],     // V1  (21x21, cap 17 bytes)
  [34, 10, 1, 34, 0, 0],    // V2  (25x25, cap 32 bytes)
  [55, 15, 1, 55, 0, 0],    // V3  (29x29, cap 53 bytes)
  [80, 20, 1, 80, 0, 0],    // V4  (33x33, cap 78 bytes)
  [108, 26, 1, 108, 0, 0],  // V5  (37x37, cap 106 bytes)
  [136, 18, 2, 68, 0, 0],   // V6  (41x41, cap 134 bytes)
  [156, 20, 2, 78, 0, 0],   // V7  (45x45, cap 154 bytes)
  [194, 24, 2, 97, 0, 0],   // V8  (49x49, cap 192 bytes)
  [232, 30, 2, 116, 0, 0],  // V9  (53x53, cap 230 bytes)
  [274, 18, 2, 68, 2, 69],  // V10 (57x57, cap 271 bytes)
];

const ALIGNMENT_POS = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// Version information bits (18-bit BCH) for versions >= 7
const VERSION_INFO_BITS = {
  7: 0x07c94,
  8: 0x085bc,
  9: 0x09a99,
  10: 0x0a4d3,
};

// Format info strings for EC level L (bits 01) and masks 0..7 (already XOR'd with 0x5412)
const FORMAT_INFO_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

// GF(256) tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeECC(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    const totalDataCW = VERSION_TABLE_L[v][0];
    const countBits = v <= 9 ? 8 : 16;
    const totalBits = totalDataCW * 8;
    if (4 + countBits + byteLen * 8 <= totalBits) return v;
  }
  return null;
}

function encodeDataCodewords(bytes, version) {
  const [totalDataCW, ecPerBlock, g1Blocks, g1CW, g2Blocks, g2CW] = VERSION_TABLE_L[version];
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Mode indicator: Byte = 0100
  pushBits(0b0100, 4);
  // Character count
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  // Payload bytes
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  const totalDataBits = totalDataCW * 8;
  // Terminator up to 4 zero bits
  const term = Math.min(4, totalDataBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  // Byte alignment
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCWs = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataCWs.push(b);
  }
  // Pad alternating 0xEC, 0x11
  let padIdx = 0;
  while (dataCWs.length < totalDataCW) {
    dataCWs.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  // Split into RS blocks
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (let i = 0; i < g1Blocks; i++) {
    const blk = dataCWs.slice(offset, offset + g1CW);
    offset += g1CW;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeECC(blk, ecPerBlock));
  }
  for (let i = 0; i < g2Blocks; i++) {
    const blk = dataCWs.slice(offset, offset + g2CW);
    offset += g2CW;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeECC(blk, ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const finalCWs = [];
  const maxDataLen = Math.max(g1CW, g2CW);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) finalCWs.push(blk[i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      finalCWs.push(ec[i]);
    }
  }

  return finalCWs;
}

function buildMatrix(version, codewords) {
  const size = version * 4 + 17;
  // 0 = light, 1 = dark, -1 = unassigned
  const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    mat[r][c] = dark ? 1 : 0;
    isFunc[r][c] = 1;
  };

  // Finder patterns + separators
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr;
        const c = c0 + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCore));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const centers = ALIGNMENT_POS[version];
  for (const r of centers) {
    for (const c of centers) {
      if (isFunc[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(r + dr, c + dc, dist !== 1);
        }
      }
    }
  }

  // Dark module
  setFunc(size - 8, 8, true);

  // Reserve format info strips
  for (let i = 0; i <= 8; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }

  // Version info blocks (versions >= 7)
  if (version >= 7) {
    const vBits = VERSION_INFO_BITS[version];
    for (let i = 0; i < 18; i++) {
      const bit = Boolean((vBits >>> i) & 1);
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  // Place data bits in zigzag columns
  const allBits = [];
  for (const cw of codewords) {
    for (let i = 7; i >= 0; i--) allBits.push((cw >>> i) & 1);
  }

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunc[row][c]) {
          mat[row][c] = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate all 8 mask patterns and choose lowest penalty
  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r, _c) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  let bestMat = null;
  let bestScore = Infinity;

  for (let m = 0; m < 8; m++) {
    const trial = mat.map((row) => new Int8Array(row));
    const fn = maskFns[m];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) {
          trial[r][c] ^= 1;
        }
      }
    }
    applyFormatInfo(trial, size, FORMAT_INFO_L[m]);
    const score = computePenalty(trial, size);
    if (score < bestScore) {
      bestScore = score;
      bestMat = trial;
    }
  }

  return bestMat;
}

function applyFormatInfo(mat, size, bits) {
  const bit = (i) => (bits >>> i) & 1;
  // Horizontal strip around top-left & top-right
  const hCols = [0, 1, 2, 3, 4, 5, 7, 8, size - 8, size - 7, size - 6, size - 5, size - 4, size - 3, size - 2, size - 1];
  // Vertical strip around bottom-left & top-left
  // Standard bit mapping: bit 14 is MSB placed at (8,0) and (size-1,8)
  const topLeftH = [0, 1, 2, 3, 4, 5, 7, 8];
  for (let i = 0; i < 8; i++) mat[8][topLeftH[i]] = bit(14 - i);
  for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = bit(14 - i);

  for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = bit(7 - i);
  const topLeftV = [8, 7, 5, 4, 3, 2, 1, 0];
  for (let i = 0; i < 8; i++) mat[topLeftV[i]][8] = bit(7 - i);
  void hCols;
}

function computePenalty(mat, size) {
  let score = 0;
  // Rule 1: adjacent runs >= 5
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      } else {
        run = 1;
      }
    }
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        score += 3;
      }
    }
  }
  // Rule 4: dark ratio balance
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (mat[r][c] === 1) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

/**
 * Generates an inline SVG string for the given UTF-8 text (up to 271 bytes).
 */
export function renderQrCodeSvg(text, { pixelSize = 196, quietZone = 3 } = {}) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const version = chooseVersion(bytes.length);
  if (!version) return '';

  const cws = encodeDataCodewords(bytes, version);
  const mat = buildMatrix(version, cws);
  const size = mat.length;
  const total = size + quietZone * 2;

  let pathD = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (mat[r][c] === 1) {
        pathD += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pixelSize}" height="${pixelSize}" role="img" aria-label="קוד QR להמשך במכשיר אחר" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF" rx="2"/><path d="${pathD}" fill="#1F1D1A"/></svg>`;
}
