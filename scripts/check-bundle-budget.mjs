import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const buildManifest = JSON.parse(
  readFileSync(".next/build-manifest.json", "utf8"),
);
const loadableManifest = JSON.parse(
  readFileSync(".next/react-loadable-manifest.json", "utf8"),
);

const routeBudgetBytes = {
  "/": 115 * 1024,
  "/resume-builder": 125 * 1024,
};

const initialFilesFor = (route) =>
  Array.from(
    new Set([
      ...(buildManifest.rootMainFiles ?? []),
      ...(buildManifest.pages["/_app"] ?? []),
      ...(buildManifest.pages[route] ?? []),
    ]),
  ).filter((file) => file.endsWith(".js"));

for (const [route, budget] of Object.entries(routeBudgetBytes)) {
  const files = initialFilesFor(route);
  const gzipBytes = files.reduce((total, file) => {
    const source = readFileSync(`.next/${file}`);
    return total + gzipSync(source).byteLength;
  }, 0);
  if (gzipBytes > budget) {
    throw new Error(
      `${route} initial JavaScript is ${gzipBytes} gzip bytes; budget is ${budget}.`,
    );
  }
  console.log(`${route}: ${gzipBytes} gzip bytes (${files.length} files)`);
}

const initialFiles = new Set(
  Object.keys(routeBudgetBytes).flatMap(initialFilesFor),
);
for (const boundary of [
  "ResumePdfRenderer",
  "pdfjs-dist",
  "-> ../../components/resumeBuilder/PdfPreview",
]) {
  const entry = Object.entries(loadableManifest).find(([key]) =>
    key.includes(boundary),
  );
  if (!entry) throw new Error(`Missing deferred PDF import for ${boundary}.`);
  const scripts = entry[1].files.filter((file) => file.endsWith(".js"));
  const leaked = scripts.filter((file) => initialFiles.has(file));
  if (!scripts.length || leaked.length) {
    throw new Error(
      `${boundary} must load on demand. Initial chunks: ${leaked.join(", ")}`,
    );
  }
  console.log(
    `${boundary} deferred across ${scripts.length} JavaScript chunks.`,
  );
}
