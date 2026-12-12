let pdfjsPromise: Promise<any> | null = null;

const PDFJS_VERSION = '4.10.38';
const PDFJS_BASE = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}`;

export async function getPdfJs(): Promise<any> {
  if (!pdfjsPromise) {
    // Load the prebuilt browser ESM build directly rather than jsDelivr's `+esm`
    // rebundle, which injects a Node `process` shim that tricks pdfjs-dist into
    // using NodeCanvasFactory (calling `process.getBuiltinModule` in the browser).
    const cdnUrl = `${PDFJS_BASE}/build/pdf.min.mjs`;
    pdfjsPromise = import(/* @vite-ignore */ cdnUrl)
      .then((mod) => {
        const lib = mod.default || mod;
        lib.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}/build/pdf.worker.min.mjs`;
        return lib;
      })
      .catch((err) => {
        pdfjsPromise = null;
        throw err;
      });
  }
  return pdfjsPromise;
}
