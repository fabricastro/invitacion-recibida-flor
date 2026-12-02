// Copies the browser build of ExcelJS into public/vendor (loaded on demand by /admin only).
import { copyFileSync, mkdirSync } from "node:fs";

const files = [["node_modules/exceljs/dist/exceljs.min.js", "public/vendor/exceljs.min.js"]];
mkdirSync("public/vendor", { recursive: true });
for (const [from, to] of files) copyFileSync(from, to);
console.log(`vendored ${files.length} file(s)`);
