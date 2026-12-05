import { sanitizeFilename } from "../security/file-validator";
import { buildXlsxWorkbookBytes, parseXlsxWorkbookBytes } from "./xlsx-codec";

export interface SpreadsheetSheetPreview {
  name: string;
  rowCount: number;
  columnCount: number;
  rows: string[][];
}

const FORMULA_PREFIX_RE = /^[=+\-@]/;

export function escapeCsvCell(raw: string, guardFormulas = true): string {
  const safeVal = guardFormulas && FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safeVal)) {
    return `"${safeVal.replace(/"/g, '""')}"`;
  }
  return safeVal;
}

export function parseCsvText(csvText: string): string[][] {
  const clean = csvText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

export async function csvTextToXlsxBuffer(
  csvText: string,
  fileName: string,
  options?: { guardFormulas?: boolean }
): Promise<{
  outputName: string;
  bytes: Uint8Array;
  rowCount: number;
  columnCount: number;
}> {
  const rows = parseCsvText(csvText);
  if (rows.length === 0) {
    throw new Error("CSV file appears empty—no rows detected.");
  }

  const guard = options?.guardFormulas ?? true;
  let maxCols = 0;
  const cleanRows = rows.map((row) => {
    maxCols = Math.max(maxCols, row.length);
    return row.map((cell) =>
      guard && FORMULA_PREFIX_RE.test(cell) ? `'${cell}` : cell
    );
  });

  const bytes = buildXlsxWorkbookBytes([{ name: "Sheet1", rows: cleanRows }]);
  const baseName = sanitizeFilename(fileName).replace(/\.csv$/i, "");

  return {
    outputName: sanitizeFilename(`${baseName}.xlsx`),
    bytes,
    rowCount: cleanRows.length,
    columnCount: maxCols,
  };
}

export async function inspectAndConvertXlsxToCsv(
  xlsxBytes: Uint8Array,
  fileName: string,
  options?: { sheetIndex?: number; guardFormulas?: boolean }
): Promise<{
  outputName: string;
  csvText: string;
  bytes: Uint8Array;
  sheetNames: string[];
  activeSheetName: string;
  rowCount: number;
}> {
  const worksheets = parseXlsxWorkbookBytes(xlsxBytes, fileName);
  const sheetNames = worksheets.map((ws) => ws.name);
  const targetIdx = Math.min(
    Math.max(0, options?.sheetIndex ?? 0),
    worksheets.length - 1
  );
  const sheet = worksheets[targetIdx];
  const guard = options?.guardFormulas ?? true;
  const csvLines = sheet.rows.map((r) =>
    r.map((cell) => escapeCsvCell(cell, guard)).join(",")
  );

  const csvText = csvLines.join("\r\n");
  const baseName = sanitizeFilename(fileName).replace(/\.(xlsx|xlsm|xls)$/i, "");
  const outBytes = new TextEncoder().encode(csvText);

  return {
    outputName: sanitizeFilename(`${baseName}.csv`),
    csvText,
    bytes: outBytes,
    sheetNames,
    activeSheetName: sheet.name,
    rowCount: csvLines.length,
  };
}

function flattenObject(
  val: unknown,
  prefix = "",
  out: Record<string, string> = {}
): Record<string, string> {
  if (val === null || val === undefined) {
    if (prefix) out[prefix] = "";
    return out;
  }
  if (typeof val !== "object") {
    out[prefix || "value"] = String(val);
    return out;
  }
  if (Array.isArray(val)) {
    val.forEach((item, idx) => {
      const nextKey = prefix ? `${prefix}.${idx}` : String(idx);
      flattenObject(item, nextKey, out);
    });
    if (val.length === 0 && prefix) out[prefix] = "";
    return out;
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0 && prefix) {
    out[prefix] = "";
    return out;
  }
  for (const [k, v] of entries) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    flattenObject(v, nextKey, out);
  }
  return out;
}

export function jsonTextToCsv(
  jsonText: string,
  fileName: string,
  options?: { guardFormulas?: boolean }
): {
  outputName: string;
  csvText: string;
  bytes: Uint8Array;
  rowCount: number;
  columnCount: number;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Invalid JSON syntax—please verify brackets and quotes.");
  }

  const records = Array.isArray(parsed) ? parsed : [parsed];
  if (records.length === 0) {
    throw new Error("JSON array contains zero records.");
  }

  const flattened = records.map((item) => flattenObject(item));
  const headerSet = new Set<string>();
  for (const row of flattened) {
    for (const k of Object.keys(row)) headerSet.add(k);
  }
  const headers = Array.from(headerSet);
  const guard = options?.guardFormulas ?? true;

  const lines = [
    headers.map((h) => escapeCsvCell(h, guard)).join(","),
    ...flattened.map((row) =>
      headers.map((h) => escapeCsvCell(row[h] ?? "", guard)).join(",")
    ),
  ];

  const csvText = lines.join("\r\n");
  const baseName = sanitizeFilename(fileName).replace(/\.json$/i, "");

  return {
    outputName: sanitizeFilename(`${baseName}.csv`),
    csvText,
    bytes: new TextEncoder().encode(csvText),
    rowCount: flattened.length,
    columnCount: headers.length,
  };
}

interface XmlNode {
  tag: string;
  attributes: Record<string, string>;
  children: XmlNode[];
  text: string;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function parseAttributes(attrText: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(attrText)) !== null) {
    attrs[m[1]] = decodeXmlEntities(m[2] ?? m[3] ?? "");
  }
  return attrs;
}

function xmlNodeToJsonValue(node: XmlNode): unknown {
  const result: Record<string, unknown> = {};
  const attrKeys = Object.keys(node.attributes);
  if (attrKeys.length > 0) {
    result["@attributes"] = node.attributes;
  }
  if (node.children.length === 0) {
    if (attrKeys.length === 0) return node.text;
    if (node.text) result["#text"] = node.text;
    return result;
  }
  for (const child of node.children) {
    const val = xmlNodeToJsonValue(child);
    if (child.tag in result) {
      const existing = result[child.tag];
      if (Array.isArray(existing)) {
        existing.push(val);
      } else {
        result[child.tag] = [existing, val];
      }
    } else {
      result[child.tag] = val;
    }
  }
  if (node.text) {
    result["#text"] = node.text;
  }
  return result;
}

/**
 * Strict XXE-safe XML to JSON parser.
 * Rejects DOCTYPE and ENTITY declarations before tokenization.
 */
export function xmlTextToJson(
  xmlText: string,
  fileName: string
): {
  outputName: string;
  jsonText: string;
  bytes: Uint8Array;
} {
  if (/<!\s*(DOCTYPE|ENTITY)/i.test(xmlText)) {
    throw new Error(
      "External DTD/ENTITY declarations are blocked for security (XXE prevention)."
    );
  }

  const stripped = xmlText
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  if (!stripped.startsWith("<")) {
    throw new Error("Input is not valid XML.");
  }

  const stack: XmlNode[] = [];
  let root: XmlNode | null = null;
  const tokenRe = /<(\/?)([A-Za-z_][\w:.-]*)([^>]*?)(\/?)>|([^<]+)/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(stripped)) !== null) {
    if (match[5] !== undefined) {
      const text = decodeXmlEntities(match[5].trim());
      if (text && stack.length > 0) {
        const cur = stack[stack.length - 1];
        cur.text = cur.text ? `${cur.text} ${text}` : text;
      }
      continue;
    }

    const isClosing = match[1] === "/";
    const tagName = match[2];
    const attrPart = match[3] ?? "";
    const isSelfClosing = match[4] === "/";

    if (isClosing) {
      const popped = stack.pop();
      if (!popped || popped.tag !== tagName) {
        throw new Error(`Malformed XML: unexpected closing tag </${tagName}>.`);
      }
    } else {
      const node: XmlNode = {
        tag: tagName,
        attributes: parseAttributes(attrPart),
        children: [],
        text: "",
      };
      if (stack.length > 0) {
        stack[stack.length - 1].children.push(node);
      } else if (!root) {
        root = node;
      } else {
        throw new Error("XML document must have a single root element.");
      }
      if (!isSelfClosing) {
        stack.push(node);
      }
    }
  }

  if (stack.length > 0 || !root) {
    throw new Error("Malformed or incomplete XML document.");
  }

  const outputObj = { [root.tag]: xmlNodeToJsonValue(root) };
  const jsonText = JSON.stringify(outputObj, null, 2);
  const baseName = sanitizeFilename(fileName).replace(/\.xml$/i, "");

  return {
    outputName: sanitizeFilename(`${baseName}.json`),
    jsonText,
    bytes: new TextEncoder().encode(jsonText),
  };
}
