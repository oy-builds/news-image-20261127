// news-image-20261127 — entry program.
//
// The front page is drawn once (see SOURCES.md) and shipped as
// entry.png. This program's only job is to place an exact copy of
// that image at $MAKEFUN_OUTPUT_DIR/entry.png (default /output)
// and to refuse to finish unless the copy is byte-for-byte
// identical to the file in this repository. Standard library only.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the repository root from this file's own location so the
// program works no matter which directory it is launched from.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const shippedImage = join(repoRoot, "entry.png");

// The grader sets MAKEFUN_OUTPUT_DIR; fall back to /output so a
// plain local run behaves the same way.
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
const deliveredImage = join(outputDir, "entry.png");

// Hash a file's bytes so two files can be compared exactly.
function fingerprint(filePath: string): string {
  const bytes = readFileSync(filePath);
  return createHash("sha256").update(bytes).digest("hex");
}

// The shipped image must exist and be a real file before we copy it.
const shippedInfo = statSync(shippedImage);
if (!shippedInfo.isFile() || shippedInfo.size === 0) {
  throw new Error(`shipped image missing or empty: ${shippedImage}`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(shippedImage, deliveredImage);

// Prove the delivery: same bytes, same size, same hash — or fail.
const deliveredInfo = statSync(deliveredImage);
if (deliveredInfo.size !== shippedInfo.size) {
  throw new Error(
    `size mismatch after copy: shipped ${shippedInfo.size} bytes, ` +
      `delivered ${deliveredInfo.size} bytes`,
  );
}
if (fingerprint(shippedImage) !== fingerprint(deliveredImage)) {
  throw new Error("entry.png copy failed the byte-for-byte check");
}

console.log(`entry.png written to ${deliveredImage} (${deliveredInfo.size} bytes, verified)`);
