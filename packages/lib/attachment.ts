/**
 * Nilai header HTTP hanya boleh Latin-1. Nama berkas Arab/Rusia membuat
 * Headers.set() melempar TypeError, jadi karakter non-ASCII di-percent-encode.
 * Nama ASCII (en, id) tidak berubah.
 */
export const headerFilename = (filename: string): string =>
  filename
    .toWellFormed()
    .replace(/[^\x20-\x7e]+/g, (text) => encodeURIComponent(text));

/** Content-Disposition dengan filename* (RFC 5987) untuk nama non-ASCII. */
export const contentDisposition = (filename: string): string => {
  const safe = headerFilename(filename);
  if (safe === filename) return `attachment; filename="${filename}"`;
  const encoded = encodeURIComponent(filename.toWellFormed()).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${safe}"; filename*=UTF-8''${encoded}`;
};

export const setAttachmentHeaders = (headers: Headers, filename: string) => {
  headers.set("Content-Disposition", contentDisposition(filename));
  headers.set("Access-Control-Expose-Headers", "Filename");
  headers.set("Filename", headerFilename(filename));
};
