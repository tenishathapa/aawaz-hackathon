// Generates PWA placeholder icons from the Awaaz brand tokens.
// Colors are derived from the OKLCH design tokens in app/globals.css.
// Run: node scripts/generate-icons.mjs

import { deflateSync } from "node:zlib"
import { writeFileSync, mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"

const OUT_DIR = fileURLToPath(new URL("../public", import.meta.url))
const SS = 4 // supersampling factor

// --- OKLCH -> sRGB (from app/globals.css tokens) ---
function oklchToRgb(L, C, H) {
  const hr = (H * Math.PI) / 180
  const a = C * Math.cos(hr)
  const b = C * Math.sin(hr)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b
  const l = l_ ** 3
  const m = m_ ** 3
  const s = s_ ** 3
  const toGamma = (c) => {
    c = Math.max(0, Math.min(1, c))
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
  }
  return [
    Math.round(toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) * 255),
    Math.round(toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) * 255),
    Math.round(toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) * 255),
  ]
}

const TEAL = oklchToRgb(0.48, 0.115, 190) // --primary
const ORANGE = oklchToRgb(0.67, 0.165, 28) // --accent
const WHITE = [255, 255, 255]

console.log("primary:", "#" + TEAL.map((c) => c.toString(16).padStart(2, "0")).join(""))
console.log("accent:", "#" + ORANGE.map((c) => c.toString(16).padStart(2, "0")).join(""))

// --- shape tests (normalized coords, y down) ---
function roundedRectContains(x, y, left, top, w, h, r) {
  const rx = Math.min(Math.max(x, left + r), left + w - r)
  const ry = Math.min(Math.max(y, top + r), top + h - r)
  const dx = x - rx
  const dy = y - ry
  return dx * dx + dy * dy <= r * r
}

function shieldContains(x, y) {
  const top = 0.2
  const barBottom = 0.3
  const bottom = 0.78
  const barLeft = 0.28
  const barRight = 0.72
  if (y < top || y > bottom) return false
  if (y <= barBottom) {
    return roundedRectContains(x, y, barLeft, top, barRight - barLeft, barBottom - top, 0.05)
  }
  const t = (y - barBottom) / (bottom - barBottom)
  const inset = 0.22 * t * t
  return x >= barLeft + inset && x <= barRight - inset
}

function circleContains(x, y, cx, cy, r) {
  const dx = x - cx
  const dy = y - cy
  return dx * dx + dy * dy <= r * r
}

function sparkleContains(u, v) {
  return Math.abs(u) ** 0.6 + Math.abs(v) ** 0.6 <= 1
}

// --- renderer ---
function renderIcon(size, maskable) {
  const W = size * SS
  const img = new Uint8Array(W * W * 4)
  for (let py = 0; py < W; py++) {
    for (let px = 0; px < W; px++) {
      const x = px / W
      const y = py / W
      const inBg = maskable
        ? true
        : roundedRectContains(x * W, y * W, 0, 0, W, W, 0.225 * W)
      if (!inBg) continue

      let [r, g, b] = TEAL

      let cx = x
      let cy = y
      if (maskable) {
        const s = 0.78
        cx = (x - 0.5) * s + 0.5
        cy = (y - 0.5) * s + 0.5
      }

      if (shieldContains(cx, cy)) {
        r = 255
        g = 255
        b = 255
      }
      if (circleContains(cx, cy, 0.79, 0.21, 0.115)) {
        ;[r, g, b] = ORANGE
        const su = (cx - 0.79) / 0.09
        const sv = (cy - 0.21) / 0.09
        if (sparkleContains(su, sv)) {
          r = 255
          g = 255
          b = 255
        }
      }

      const idx = (py * W + px) * 4
      img[idx] = r
      img[idx + 1] = g
      img[idx + 2] = b
      img[idx + 3] = 255
    }
  }

  const out = new Uint8Array(size * size * 4)
  const n = SS * SS
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let dy = 0; dy < SS; dy++) {
        for (let dx = 0; dx < SS; dx++) {
          const idx = ((y * SS + dy) * size * SS + (x * SS + dx)) * 4
          r += img[idx]
          g += img[idx + 1]
          b += img[idx + 2]
          a += img[idx + 3]
        }
      }
      const o = (y * size + x) * 4
      out[o] = Math.round(r / n)
      out[o + 1] = Math.round(g / n)
      out[o + 2] = Math.round(b / n)
      out[o + 3] = Math.round(a / n)
    }
  }
  return out
}

// --- PNG encoder ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, "ascii")
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crc])
}

function encodePng(size, rgba) {
  const source = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0 // filter: none
    source.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

mkdirSync(OUT_DIR, { recursive: true })

const outputs = [
  ["icon-192x192.png", 192, false],
  ["icon-512x512.png", 512, false],
  ["icon-512x512-maskable.png", 512, true],
  ["apple-touch-icon.png", 180, false],
]

for (const [name, size, maskable] of outputs) {
  const png = encodePng(size, renderIcon(size, maskable))
  writeFileSync(`${OUT_DIR}/${name}`, png)
  console.log(`wrote public/${name} (${(png.length / 1024).toFixed(1)} KB)`)
}
