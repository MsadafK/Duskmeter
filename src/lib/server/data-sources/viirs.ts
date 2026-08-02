import { open, readdir, stat } from "fs/promises";
import { createReadStream, createWriteStream, existsSync } from "fs";
import { createGunzip } from "zlib";
import { pipeline } from "stream/promises";
import path from "path";
import db from "$lib/server/db";

const DATA_DIR = path.join(process.cwd(), "data", "viirs");

export interface ViirsYearlyValue {
  year: number;
  avg_radiance: number;
  sample_count: number;
}

export interface ViirsFetchResult {
  yearly_values: ViirsYearlyValue[];
  source: "file" | "synthetic" | "mixed";
  errors: string[];
  availableYears: number[];
}

interface TiffMeta {
  width: number;
  height: number;
  bitsPerSample: number;
  sampleFormat: number;
  compression: number;
  samplesPerPixel: number;
  rowsPerStrip: number;
  stripOffsets: number[];
  stripByteCounts: number[];
  pixelScaleX: number;
  pixelScaleY: number;
  originX: number;
  originY: number;
  littleEndian: boolean;
  isTiled: boolean;
}

const YEAR_RE = /VNL_npp_(\d{4})_/;

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function prand(seed: number, i: number): number {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function generateSyntheticViirs(
  lat: number,
  lon: number,
  type: string,
  endYear: number = new Date().getFullYear()
): ViirsYearlyValue[] {
  const seed = hashString(`${lat.toFixed(4)},${lon.toFixed(4)},${type}`);
  const base =
    type === "observatory" ? 0.05 + prand(seed, 1) * 0.3 :
    type === "dark_sky_park" ? 0.02 + prand(seed, 2) * 0.15 :
    0.1 + prand(seed, 3) * 2.0;
  const drift = 0.005 + prand(seed, 4) * 0.015;

  const values: ViirsYearlyValue[] = [];
  for (let year = 2012; year <= endYear; year++) {
    const noise = 1 + (prand(seed, year) - 0.5) * 0.08;
    const value = base * Math.pow(1 + drift, year - 2012) * noise;
    values.push({
      year,
      avg_radiance: Math.round(value * 10000) / 10000,
      sample_count: Math.round(3 + prand(seed, year + 100) * 9),
    });
  }
  return values;
}

async function readTypeValue(
  fd: any,
  type: number,
  count: number,
  valueField: Buffer,
  littleEndian: boolean,
  readU16: (b: Buffer, o: number) => number,
  readU32: (b: Buffer, o: number) => number,
  readF64: (b: Buffer, o: number) => number
): Promise<number[]> {
  return readTypeValueCore(fd, type, count, valueField, littleEndian, readU16, readU32, undefined, readF64, 4);
}

async function readTypeValueBig(
  fd: any,
  type: number,
  count: number,
  valueField: Buffer,
  rawValue: number,
  littleEndian: boolean,
  readU16: (b: Buffer, o: number) => number,
  readU32: (b: Buffer, o: number) => number,
  readU64: (b: Buffer, o: number) => number,
  readF64: (b: Buffer, o: number) => number
): Promise<number[]> {
  return readTypeValueCore(fd, type, count, valueField, littleEndian, readU16, readU32, readU64, readF64, 8, rawValue);
}

async function readTypeValueCore(
  fd: any,
  type: number,
  count: number,
  valueField: Buffer,
  littleEndian: boolean,
  readU16: (b: Buffer, o: number) => number,
  readU32: (b: Buffer, o: number) => number,
  readU64: ((b: Buffer, o: number) => number) | undefined,
  readF64: (b: Buffer, o: number) => number,
  inlineSize: number,
  rawValue?: number
): Promise<number[]> {
  const typeSize = (t: number): number =>
    t === 1 || t === 2 ? 1 : t === 3 ? 2 : t === 4 || t === 13 ? 4 : t === 12 ? 8 : t === 16 ? 8 : 0;

  const size = typeSize(type);
  const totalBytes = size * count;
  const values: number[] = [];

  if (totalBytes <= inlineSize) {
    for (let j = 0; j < count; j++) {
      if (type === 1) values.push(valueField[j]);
      else if (type === 3) values.push(readU16(valueField, j * 2));
      else if (type === 4 || type === 13) values.push(readU32(valueField, j * 4));
      else if (type === 16 && readU64) values.push(readU64(valueField, j * 8));
      else if (type === 12) values.push(readF64(valueField, j * 8));
      else values.push(0);
    }
    return values;
  }

  const offset = inlineSize === 8 && rawValue != null
    ? rawValue
    : (littleEndian ? valueField.readUInt32LE(0) : valueField.readUInt32BE(0));

  if (offset < 0 || !Number.isSafeInteger(offset)) {
    throw new Error(`Invalid TIFF tag offset: ${offset}`);
  }

  const buf = Buffer.alloc(totalBytes);
  await fd.read(buf, 0, buf.length, offset);
  for (let j = 0; j < count; j++) {
    if (type === 1) values.push(buf[j]);
    else if (type === 3) values.push(readU16(buf, j * 2));
    else if (type === 4 || type === 13) values.push(readU32(buf, j * 4));
    else if (type === 16 && readU64) values.push(readU64(buf, j * 8));
    else if (type === 12) values.push(readF64(buf, j * 8));
    else values.push(0);
  }
  return values;
}

export async function parseTiffMeta(tifPath: string): Promise<TiffMeta> {
  const fd = await open(tifPath, "r");
  try {
    const header = Buffer.alloc(16);
    await fd.read(header, 0, 16, 0);

    let littleEndian: boolean;
    if (header[0] === 0x49 && header[1] === 0x49) littleEndian = true;
    else if (header[0] === 0x4d && header[1] === 0x4d) littleEndian = false;
    else throw new Error("Not a valid TIFF file");

    const isBigTiff = header[2] === 0x2b && header[3] === 0x00;

    const readU16 = (b: Buffer, o: number) =>
      littleEndian ? b.readUInt16LE(o) : b.readUInt16BE(o);
    const readU32 = (b: Buffer, o: number) =>
      littleEndian ? b.readUInt32LE(o) : b.readUInt32BE(o);

    let readU64_num: (b: Buffer, o: number) => number;
    if (littleEndian) {
      readU64_num = (b, o) => Number(b.readBigUInt64LE(o));
    } else {
      readU64_num = (b, o) => Number(b.readBigUInt64BE(o));
    }

    const readF64 = (b: Buffer, o: number) =>
      littleEndian ? b.readDoubleLE(o) : b.readDoubleBE(o);

    let ifdOffset: number;
    let count: number;
    let entrySize: number;
    let readCount: (b: Buffer, o: number) => number;
    let readOffset: (b: Buffer, o: number) => number;
    let readValueField: (b: Buffer, o: number) => number;

    if (isBigTiff) {
      const offsetSize = header[4];
      if (offsetSize !== 8) throw new Error(`Unsupported BigTIFF offset size: ${offsetSize} (expected 8)`);
      ifdOffset = readU64_num(header, 8);
      entrySize = 20;
      readCount = readU64_num;
      readOffset = readU64_num;
      readValueField = readU64_num;
    } else {
      ifdOffset = readU32(header, 4);
      entrySize = 12;
      readCount = readU32;
      readOffset = readU32;
      readValueField = readU32;
    }

    const countBuf = Buffer.alloc(isBigTiff ? 8 : 2);
    await fd.read(countBuf, 0, countBuf.length, ifdOffset);
    count = readCount(countBuf, 0);

    const headerBytes = isBigTiff ? 8 : 2;
    const entries = Buffer.alloc(count * entrySize);
    await fd.read(entries, 0, count * entrySize, ifdOffset + headerBytes);

    const tags: Record<number, number[]> = {};

    for (let i = 0; i < count; i++) {
      const e = entries.subarray(i * entrySize, i * entrySize + entrySize);
      const tag = readU16(e, 0);
      const type = readU16(e, 2);
      let cnt: number;
      let valueField: number;

      if (isBigTiff) {
        cnt = readU64_num(e, 4);
        valueField = readOffset(e, 12);
      } else {
        cnt = readU32(e, 4);
        valueField = readU32(e, 8);
      }

      const valueFieldBuf = e.subarray(isBigTiff ? 12 : 8, isBigTiff ? 20 : 12);
      tags[tag] = await readTypeValueBig(
        fd, type, cnt, valueFieldBuf, valueField,
        littleEndian, readU16, readU32, readU64_num, readF64
      );
    }

    const get = (tag: number, fallback: number[] = []): number[] => tags[tag] ?? fallback;

    const width = get(256, [0])[0];
    const height = get(257, [0])[0];
    const bitsPerSample = get(258, [32])[0];
    const compression = get(259, [1])[0];
    const samplesPerPixel = get(277, [1])[0];
    const rowsPerStrip = get(278, [height])[0];
    const sampleFormat = get(339, [1])[0];
    const pixelScale = get(33550, [0, 0, 0]);
    const tiepoint = get(33922, [0, 0, 0, 0, 0, 0]);

    const isTiled = (tags[322] ?? [0])[0] > 0;

    if (!width || !height) throw new Error("TIFF missing image dimensions");
    if (!pixelScale[0] || !pixelScale[1]) throw new Error("TIFF missing georeferencing (ModelPixelScale)");

    return {
      width,
      height,
      bitsPerSample,
      sampleFormat,
      compression,
      samplesPerPixel,
      rowsPerStrip,
      stripOffsets: get(273),
      stripByteCounts: get(279),
      pixelScaleX: pixelScale[0],
      pixelScaleY: Math.abs(pixelScale[1]),
      originX: tiepoint[3],
      originY: tiepoint[4],
      littleEndian,
      isTiled,
    };
  } finally {
    await fd.close();
  }
}

export async function readPixel(tifPath: string, lat: number, lon: number, existingMeta?: TiffMeta): Promise<number | null> {
  const meta = existingMeta ?? await parseTiffMeta(tifPath);
  if (meta.isTiled) throw new Error("Tiled GeoTIFF not supported — expected stripped layout");

  const col = Math.floor((lon - meta.originX) / meta.pixelScaleX);
  const row = Math.floor((meta.originY - lat) / meta.pixelScaleY);

  if (col < 0 || col >= meta.width || row < 0 || row >= meta.height) {
    throw new Error(`Coordinate (${lat}, ${lon}) outside image extent`);
  }

  const stripIndex = Math.floor(row / meta.rowsPerStrip);
  if (stripIndex >= meta.stripOffsets.length) {
    throw new Error("Strip index out of range");
  }

  const offset = meta.stripOffsets[stripIndex];
  const byteCount = meta.stripByteCounts[stripIndex];

  const fd = await open(tifPath, "r");
  try {
    const buf = Buffer.alloc(byteCount);
    await fd.read(buf, 0, byteCount, offset);

    let data: Buffer;
    if (meta.compression === 8 || meta.compression === 32946) {
      const { inflateSync } = await import("zlib");
      data = inflateSync(buf);
    } else if (meta.compression === 1) {
      data = buf;
    } else {
      throw new Error(`Unsupported TIFF compression: ${meta.compression}`);
    }

    const bps = meta.bitsPerSample / 8;
    const withinRow = row % meta.rowsPerStrip;
    const px = (withinRow * meta.width + col) * meta.samplesPerPixel * bps;

    if (meta.sampleFormat === 3) {
      const v = meta.littleEndian ? data.readFloatLE(px) : data.readFloatBE(px);
      return Number.isFinite(v) ? v : null;
    }
    if (meta.bitsPerSample === 16) {
      const v = meta.littleEndian ? data.readUInt16LE(px) : data.readUInt16BE(px);
      return v;
    }
    if (meta.bitsPerSample === 8) {
      return data[px];
    }
    return null;
  } finally {
    await fd.close();
  }
}

export async function ensureDecompressed(filePath: string): Promise<string> {
  const isServerless = process.env.VERCEL === "1" || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
  const base = path.basename(filePath).replace(/\.gz$/i, "");
  // The project dir is read-only on serverless — write temp output to /tmp.
  const tifPath = isServerless ? path.join("/tmp", base) : filePath.replace(/\.gz$/i, "");

  try {
    if (existsSync(tifPath)) {
      try {
        const [gzStat, tifStat] = await Promise.all([stat(filePath), stat(tifPath)]);
        if (tifStat.mtimeMs >= gzStat.mtimeMs) return tifPath;
      } catch {
        // fall through and re-decompress
      }
    }
    await pipeline(
      createReadStream(filePath),
      createGunzip(),
      createWriteStream(tifPath)
    );
    return tifPath;
  } catch (e: any) {
    throw new Error(`decompress failed: ${e.message}`);
  }
}

export async function readViirsFromFiles(
  lat: number,
  lon: number
): Promise<{ values: ViirsYearlyValue[]; availableYears: number[]; errors: string[] }> {
  const errors: string[] = [];
  const values: ViirsYearlyValue[] = [];
  const availableYears: number[] = [];

  let files: string[];
  try {
    files = await readdir(DATA_DIR);
  } catch {
    return { values, availableYears, errors: [`VIIRS data directory not found: ${DATA_DIR}`] };
  }

  const averageFiles = files.filter(f => /VNL_npp_\d{4}_.*\.average\.dat\.tif\.gz$/i.test(f));

  for (const file of averageFiles) {
    const yearMatch = file.match(YEAR_RE);
    if (!yearMatch) continue;
    const year = parseInt(yearMatch[1], 10);

    const filePath = path.join(DATA_DIR, file);
    try {
      const tifPath = await ensureDecompressed(filePath);
      const radiance = await readPixel(tifPath, lat, lon);

      if (radiance == null || !Number.isFinite(radiance) || radiance <= 0) {
        errors.push(`${year}: pixel value missing or zero at (${lat}, ${lon})`);
        continue;
      }

      let sampleCount = 1;
      const cvgFile = files.find(f =>
        f.includes(`VNL_npp_${year}_`) && /\.cf_cvg\.dat\.tif\.gz$/i.test(f)
      );
      if (cvgFile) {
        try {
          const cvgTif = await ensureDecompressed(path.join(DATA_DIR, cvgFile));
          const cvg = await readPixel(cvgTif, lat, lon);
          if (cvg != null && cvg > 0) sampleCount = Math.round(cvg);
        } catch (e: any) {
          errors.push(`${year}: cf_cvg read failed (${e.message})`);
        }
      }

      values.push({ year, avg_radiance: Math.round(radiance * 10000) / 10000, sample_count: sampleCount });
      availableYears.push(year);
    } catch (e: any) {
      errors.push(`${year}: ${e.message}`);
    }
  }

  values.sort((a, b) => a.year - b.year);
  return { values, availableYears, errors };
}

function fillMissingYears(
  realValues: ViirsYearlyValue[],
  lat: number,
  lon: number,
  type: string,
  endYear: number
): ViirsYearlyValue[] {
  const realByYear = new Map(realValues.map(v => [v.year, v]));
  const synthetic = generateSyntheticViirs(lat, lon, type, endYear);

  const filled: ViirsYearlyValue[] = [];
  for (const s of synthetic) {
    const real = realByYear.get(s.year);
    filled.push(real ?? s);
  }
  return filled;
}

export async function fetchViirsData(site: {
  lat: number;
  lon: number;
  type?: string;
  id?: string;
}): Promise<ViirsFetchResult> {
  const endYear = new Date().getFullYear();
  const errors: string[] = [];
  const availableYears: number[] = [];

  if (site.id) {
    const dbReadings = db.prepare(
      "SELECT year, avg_radiance, sample_count FROM viirs_readings WHERE site_id = ? ORDER BY year"
    ).all(site.id) as { year: number; avg_radiance: number; sample_count: number }[];

    if (dbReadings.length > 0) {
      const values: ViirsYearlyValue[] = dbReadings.map(r => ({
        year: r.year,
        avg_radiance: r.avg_radiance,
        sample_count: r.sample_count,
      }));
      for (const v of values) availableYears.push(v.year);
      const filled = fillMissingYears(values, site.lat, site.lon, site.type ?? "observatory", endYear);
      return { yearly_values: filled, source: availableYears.length === filled.length ? "file" : "mixed", errors, availableYears };
    }
  }

  const { values, availableYears: years, errors: fileErrors } = await readViirsFromFiles(site.lat, site.lon);
  errors.push(...fileErrors);

  if (values.length === 0) {
    const synthetic = generateSyntheticViirs(site.lat, site.lon, site.type ?? "observatory", endYear);
    return { yearly_values: synthetic, source: "synthetic", errors, availableYears: [] };
  }

  const filled = fillMissingYears(values, site.lat, site.lon, site.type ?? "observatory", endYear);
  return {
    yearly_values: filled,
    source: years.length === filled.length ? "file" : "mixed",
    errors,
    availableYears: years,
  };
}
