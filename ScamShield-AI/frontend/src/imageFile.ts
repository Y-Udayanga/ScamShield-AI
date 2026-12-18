const MAX_BYTES = 2_000_000;

function isPng(bytes: Uint8Array) {
  return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
}

function isJpeg(bytes: Uint8Array) {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export function dataUrlBytes(value: string) {
  const encoded = value.slice(value.indexOf(",") + 1).replace(/=+$/, "");
  return Math.floor((encoded.length * 3) / 4);
}

function paint(bitmap: ImageBitmap, edge: number, quality: number) {
  const scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("image");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Shrink a screenshot on the device. The long edge stays large enough to read. */
export async function prepareScreenshot(file: File): Promise<string> {
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const allowedType = file.type === "" || file.type === "image/png" || file.type === "image/jpeg";
  if (!allowedType || (!isPng(header) && !isJpeg(header)) || file.size > 12_000_000) throw new Error("image");
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width < 32 || bitmap.height < 32) throw new Error("image");
    let edge = Math.min(1600, Math.max(bitmap.width, bitmap.height));
    let quality = 0.85;
    let output = "";
    for (let attempt = 0; attempt < 8; attempt += 1) {
      output = paint(bitmap, edge, quality);
      if (dataUrlBytes(output) <= MAX_BYTES) return output;
      if (quality > 0.62) quality = Math.round((quality - 0.08) * 100) / 100;
      else if (edge > 1100) edge = Math.round(edge * 0.85);
      else break;
    }
    throw new Error("image");
  } finally {
    bitmap.close();
  }
}
