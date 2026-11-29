import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'media-uploads');
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3MB limit

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
};

function ensureUploadDir(): void {
  if (!UPLOAD_DIR.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid upload directory path');
  }
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function hasValidMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === '.png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === '.jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function saveUploadedMediaDataUrl(dataUrl: string): {
  filename: string;
  publicUrl: string;
  bytes: number;
  mimeType: string;
} {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    throw new Error('Invalid image payload. Only PNG, JPEG, or WebP files are permitted.');
  }
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl.trim());
  if (!match) {
    throw new Error('Unsupported image format. Allowed formats: PNG, JPG, JPEG, WebP.');
  }
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error('Unsupported image MIME type.');
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image file must be under 3 MB.');
  }
  if (!hasValidMagicBytes(buffer, ext)) {
    throw new Error('Uploaded file signature does not match a valid PNG, JPEG, or WebP image.');
  }

  ensureUploadDir();
  const safeName = `media-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, safeName);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid destination path.');
  }

  fs.writeFileSync(targetPath, buffer);
  return {
    filename: safeName,
    publicUrl: `/media-uploads/${safeName}`,
    bytes: buffer.length,
    mimeType,
  };
}

export function resolveUploadedMediaFile(filename: string): { filePath: string; mimeType: string } | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return null;
  ensureUploadDir();
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;

  const ext = path.extname(filename).toLowerCase();
  const mimeType =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.jpg' ? 'image/jpeg' : '';
  if (!mimeType) return null;
  return { filePath: resolved, mimeType };
}

export function deleteUploadedMediaFile(publicUrl: string): boolean {
  if (!publicUrl.startsWith('/media-uploads/')) return false;
  const filename = publicUrl.slice('/media-uploads/'.length);
  const resolved = resolveUploadedMediaFile(filename);
  if (!resolved) return false;
  try {
    fs.unlinkSync(resolved.filePath);
    return true;
  } catch {
    return false;
  }
}

export function getMediaStorageStats(): { fileCount: number; totalBytes: number } {
  ensureUploadDir();
  try {
    const entries = fs.readdirSync(UPLOAD_DIR);
    let totalBytes = 0;
    let fileCount = 0;
    for (const name of entries) {
      const p = path.resolve(UPLOAD_DIR, name);
      if (p.startsWith(UPLOAD_DIR + path.sep)) {
        const st = fs.statSync(p);
        if (st.isFile()) {
          fileCount += 1;
          totalBytes += st.size;
        }
      }
    }
    return { fileCount, totalBytes };
  } catch {
    return { fileCount: 0, totalBytes: 0 };
  }
}
