export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

export function generateUniqueId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function sanitizeFilename(filename, fallback = "document") {
  if (!filename) return fallback;
  // Remove path separators and control characters
  const clean = filename
    .replace(/[/\\]/g, '')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[^\w\s\.-]/g, '_')
    .trim();
  return clean || fallback;
}

export function downloadBlob(blob, filename) {
  const safeName = sanitizeFilename(filename, "output.pdf");
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  a.remove();
}

export async function parseApiError(response, defaultMsg = "Gagal memproses dokumen.") {
  try {
    if (response.status === 413) {
      return "Ukuran file melebihi batas maksimum 50 MB.";
    }
    if (response.status === 429) {
      return "Terlalu banyak permintaan. Harap tunggu beberapa saat.";
    }
    if (response.status === 504 || response.status === 408) {
      return "Proses konversi melebihi batas waktu (timeout). Coba gunakan file yang lebih kecil.";
    }
    
    const data = await response.json();
    if (data && typeof data.detail === 'string' && data.detail.length < 200) {
      return data.detail;
    }
  } catch {
    // If response is not JSON or parsing fails
  }
  return defaultMsg;
}

export function parsePageRange(inputStr, maxPages) {
  if (!inputStr || !inputStr.trim()) return [];
  const parts = inputStr.split(',');
  const pages = new Set();

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const from = Math.max(1, Math.min(start, end));
        const to = Math.min(maxPages, Math.max(start, end));
        for (let i = from; i <= to; i++) pages.add(i);
      }
    } else {
      const page = parseInt(part, 10);
      if (!isNaN(page) && page >= 1 && page <= maxPages) {
        pages.add(page);
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}
