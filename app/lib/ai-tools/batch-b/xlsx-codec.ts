import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { FILE_SECURITY_LIMITS } from "../security/file-validator";

function xmlEscape(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlUnescape(val: string): string {
  return val
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function colIndexToLetter(zeroIndex: number): string {
  let n = zeroIndex;
  let letters = "";
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

function colLettersToZeroIndex(letters: string): number {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

/**
 * Generates a valid multi-sheet OOXML (.xlsx) workbook using fflate (MIT license, zero extra deps).
 */
export function buildXlsxWorkbookBytes(
  sheets: { name: string; rows: string[][] }[]
): Uint8Array {
  const safeSheets =
    sheets.length > 0 ? sheets : [{ name: "Sheet1", rows: [[""]] }];

  const files: Record<string, Uint8Array> = {};

  // [Content_Types].xml
  const sheetOverrides = safeSheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("");
  files["[Content_Types].xml"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      sheetOverrides +
      `</Types>`
  );

  files["_rels/.rels"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`
  );

  const sheetDefs = safeSheets
    .map(
      (s, i) =>
        `<sheet name="${xmlEscape(s.name.replace(/[\\/*?:[\]]/g, "_").slice(0, 31) || `Sheet${i + 1}`)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join("");
  files["xl/workbook.xml"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets>${sheetDefs}</sheets>` +
      `</workbook>`
  );

  const relsDefs = safeSheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join("");
  files["xl/_rels/workbook.xml.rels"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relsDefs}</Relationships>`
  );

  safeSheets.forEach((sheet, idx) => {
    const rowXml = sheet.rows
      .map((cells, rIdx) => {
        const rNum = rIdx + 1;
        const cellsXml = cells
          .map((val, cIdx) => {
            const ref = `${colIndexToLetter(cIdx)}${rNum}`;
            return `<c r="${ref}" t="inlineStr"><is><t>${xmlEscape(val ?? "")}</t></is></c>`;
          })
          .join("");
        return `<row r="${rNum}">${cellsXml}</row>`;
      })
      .join("");

    files[`xl/worksheets/sheet${idx + 1}.xml`] = strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<sheetData>${rowXml}</sheetData>` +
        `</worksheet>`
    );
  });

  const zipped = zipSync(files, { level: 6 });
  const copy = new Uint8Array(zipped.byteLength);
  copy.set(zipped);
  return copy;
}

/**
 * Safely reads sheets and cell values from an .xlsx workbook via fflate + XXE checks.
 */
export function parseXlsxWorkbookBytes(
  bytes: Uint8Array,
  fileName: string
): { name: string; rows: string[][] }[] {
  if (bytes.byteLength > FILE_SECURITY_LIMITS.maxFileSizeBytes) {
    throw new Error(`"${fileName}" exceeds 25 MB browser safety cap.`);
  }

  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes, {
      filter: (info) =>
        info.originalSize <= FILE_SECURITY_LIMITS.maxBatchTotalBytes &&
        info.name.endsWith(".xml"),
    });
  } catch {
    throw new Error(`"${fileName}" is not a valid .xlsx archive.`);
  }

  // Decode sharedStrings if present
  const sharedStrings: string[] = [];
  if (entries["xl/sharedStrings.xml"]) {
    const sstXml = strFromU8(entries["xl/sharedStrings.xml"]);
    if (/<!\s*(DOCTYPE|ENTITY)/i.test(sstXml)) {
      throw new Error("Unsafe DTD/ENTITY blocked inside workbook.");
    }
    const siMatches = sstXml.match(/<si\b[^>]*>[\s\S]*?<\/si>/g) ?? [];
    for (const si of siMatches) {
      const textParts = Array.from(si.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g)).map(
        (m) => xmlUnescape(m[1])
      );
      sharedStrings.push(textParts.join(""));
    }
  }

  // Read sheet names from xl/workbook.xml
  const orderedNames: string[] = [];
  if (entries["xl/workbook.xml"]) {
    const wbXml = strFromU8(entries["xl/workbook.xml"]);
    for (const m of wbXml.matchAll(/<sheet\b[^>]*name="([^"]+)"/g)) {
      orderedNames.push(xmlUnescape(m[1]));
    }
  }

  const sheetPaths = Object.keys(entries)
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = Number(a.match(/(\d+)/)?.[1] ?? 0);
      const nb = Number(b.match(/(\d+)/)?.[1] ?? 0);
      return na - nb;
    });

  if (sheetPaths.length === 0) {
    throw new Error(`"${fileName}" contains no readable worksheets.`);
  }

  return sheetPaths.map((sheetPath, idx) => {
    const xml = strFromU8(entries[sheetPath]);
    if (/<!\s*(DOCTYPE|ENTITY)/i.test(xml)) {
      throw new Error("Unsafe DTD/ENTITY blocked inside worksheet.");
    }

    const parsedRows: string[][] = [];
    const rowMatches = xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g);
    for (const rm of rowMatches) {
      const rowContent = rm[1];
      const rowArr: string[] = [];
      const cellMatches = rowContent.matchAll(
        /<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g
      );
      for (const cm of cellMatches) {
        const attrs = cm[1] ?? "";
        const body = cm[2] ?? "";
        const refMatch = attrs.match(/r="([A-Z]+)\d+"/);
        const colIdx = refMatch ? colLettersToZeroIndex(refMatch[1]) : rowArr.length;
        const typeMatch = attrs.match(/t="([^"]+)"/);
        const cellType = typeMatch ? typeMatch[1] : "";

        let val = "";
        if (cellType === "s") {
          const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
          const sIdx = Number(vMatch?.[1] ?? -1);
          val = sharedStrings[sIdx] ?? "";
        } else if (cellType === "inlineStr") {
          val = Array.from(body.matchAll(/<t(?:\s+[^>]*)?>([\s\S]*?)<\/t>/g))
            .map((m) => xmlUnescape(m[1]))
            .join("");
        } else if (cellType === "str" || cellType === "b") {
          const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
          val = vMatch ? xmlUnescape(vMatch[1]) : "";
        } else {
          const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
          val = vMatch ? xmlUnescape(vMatch[1]) : "";
        }

        while (rowArr.length <= colIdx) rowArr.push("");
        rowArr[colIdx] = val;
      }
      if (rowArr.some((c) => c.length > 0)) {
        parsedRows.push(rowArr);
      }
    }

    return {
      name: orderedNames[idx] ?? `Sheet${idx + 1}`,
      rows: parsedRows,
    };
  });
}
