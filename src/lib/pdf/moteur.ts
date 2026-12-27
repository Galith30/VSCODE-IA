/**
 * Charge pdf.js seulement quand un PDF est choisi. La lecture se fait à part, dans
 * un « worker » : la page ne se fige pas. La version « legacy » marche aussi avec
 * des navigateurs un peu anciens.
 */
export async function chargerMoteur() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  return pdfjs;
}
