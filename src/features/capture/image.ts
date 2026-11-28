// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Big photos are scaled down before they go into IndexedDB, so a 20 MB phone photo stays fast.
const MAX_BYTES = 3 * 1024 * 1024
const MAX_EDGE = 2000

export async function prepareImage(file: Blob): Promise<Blob> {
  if (file.size <= MAX_BYTES || file.type === 'image/svg+xml' || file.type === 'image/gif')
    return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b ?? file), 'image/jpeg', 0.85),
  )
}
