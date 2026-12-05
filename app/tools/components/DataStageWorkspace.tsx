"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  RotateCcw,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  csvTextToXlsxBuffer,
  inspectAndConvertXlsxToCsv,
  jsonTextToCsv,
  xmlTextToJson,
} from "../../lib/ai-tools/batch-b/data-processor";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
} from "../../lib/ai-tools/security/file-validator";
import { ToolVisualIcon } from "./ToolVisualIcon";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DataStageWorkspace({ tool }: { tool: AIToolDefinition }) {
  const isExcelInput = tool.slug === "excel-to-csv";
  const isXmlInput = tool.slug === "xml-to-json";
  const isJsonInput = tool.slug === "json-to-csv";

  const [fileName, setFileName] = useState<string>("");
  const [textInput, setTextInput] = useState<string>("");
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheetIdx, setSelectedSheetIdx] = useState<number>(0);
  const [guardFormulas, setGuardFormulas] = useState<boolean>(true);
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{
    outputName: string;
    bytes: Uint8Array;
    downloadUrl: string;
    previewText?: string;
    summaryLine: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (trackedUrlRef.current) {
        URL.revokeObjectURL(trackedUrlRef.current);
      }
    };
  }, []);

  const clearResultUrl = () => {
    if (trackedUrlRef.current) {
      URL.revokeObjectURL(trackedUrlRef.current);
      trackedUrlRef.current = null;
    }
    setResult(null);
  };

  const resetAll = () => {
    clearResultUrl();
    setFileName("");
    setTextInput("");
    setRawBytes(null);
    setSheetNames([]);
    setSelectedSheetIdx(0);
    setErrorMsg(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileSelected = async (file: File) => {
    setErrorMsg(null);
    clearResultUrl();

    if (file.size > FILE_SECURITY_LIMITS.maxFileSizeBytes) {
      setErrorMsg(`"${sanitizeFilename(file.name)}" exceeds 25 MB limit.`);
      return;
    }

    const safeName = sanitizeFilename(file.name);
    setFileName(safeName);

    if (isExcelInput) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const preview = await inspectAndConvertXlsxToCsv(bytes, safeName, {
          sheetIndex: 0,
          guardFormulas,
        });
        setRawBytes(bytes);
        setSheetNames(preview.sheetNames);
        setSelectedSheetIdx(0);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not read .xlsx file. Note: legacy binary .xls workbooks should be saved as .xlsx first."
        );
      }
      return;
    }

    const text = await file.text();
    setTextInput(text);
  };

  const handleConvert = async () => {
    setErrorMsg(null);
    clearResultUrl();
    setProcessing(true);

    try {
      const targetName =
        fileName ||
        (isJsonInput
          ? "data.json"
          : isXmlInput
            ? "feed.xml"
            : "spreadsheet.csv");

      if (tool.slug === "csv-to-excel") {
        const res = await csvTextToXlsxBuffer(textInput, targetName, {
          guardFormulas,
        });
        const copy = new Uint8Array(res.bytes.byteLength);
        copy.set(res.bytes);
        const blob = new Blob([copy], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = URL.createObjectURL(blob);
        trackedUrlRef.current = url;
        setResult({
          outputName: res.outputName,
          bytes: copy,
          downloadUrl: url,
          summaryLine: `${res.rowCount} rows × ${res.columnCount} columns converted to Excel (.xlsx)`,
        });
      } else if (tool.slug === "excel-to-csv" && rawBytes) {
        const res = await inspectAndConvertXlsxToCsv(rawBytes, targetName, {
          sheetIndex: selectedSheetIdx,
          guardFormulas,
        });
        const copy = new Uint8Array(res.bytes.byteLength);
        copy.set(res.bytes);
        const blob = new Blob([copy], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        trackedUrlRef.current = url;
        setResult({
          outputName: res.outputName,
          bytes: copy,
          downloadUrl: url,
          previewText: res.csvText.slice(0, 3000),
          summaryLine: `Sheet "${res.activeSheetName}" · ${res.rowCount} rows exported to UTF-8 CSV`,
        });
      } else if (tool.slug === "json-to-csv") {
        const res = jsonTextToCsv(textInput, targetName, { guardFormulas });
        const copy = new Uint8Array(res.bytes.byteLength);
        copy.set(res.bytes);
        const blob = new Blob([copy], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        trackedUrlRef.current = url;
        setResult({
          outputName: res.outputName,
          bytes: copy,
          downloadUrl: url,
          previewText: res.csvText.slice(0, 3000),
          summaryLine: `${res.rowCount} records · ${res.columnCount} columns exported to CSV`,
        });
      } else if (tool.slug === "xml-to-json") {
        const res = xmlTextToJson(textInput, targetName);
        const copy = new Uint8Array(res.bytes.byteLength);
        copy.set(res.bytes);
        const blob = new Blob([copy], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        trackedUrlRef.current = url;
        setResult({
          outputName: res.outputName,
          bytes: copy,
          downloadUrl: url,
          previewText: res.jsonText.slice(0, 3000),
          summaryLine: `Valid XML converted to formatted JSON`,
        });
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Conversion failed."
      );
    } finally {
      setProcessing(false);
    }
  };

  const hasStagedData = isExcelInput
    ? Boolean(rawBytes)
    : textInput.trim().length > 0;

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept={
          isExcelInput
            ? ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : isXmlInput
              ? ".xml,application/xml,text/xml"
              : isJsonInput
                ? ".json,application/json"
                : ".csv,text/csv"
        }
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.currentTarget.value = "";
          if (picked) void handleFileSelected(picked);
        }}
        className="hidden"
        id="wisdo-data-file-input"
      />

      {errorMsg && (
        <div
          role="alert"
          className="max-w-3xl mx-auto rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-start justify-between gap-3 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-700 font-semibold hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {result ? (
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-sm p-7 sm:p-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Conversion complete!
                </h2>
                <p className="text-xs text-slate-600">
                  {result.outputName} · {result.summaryLine} ·{" "}
                  {formatBytes(result.bytes.byteLength)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={result.downloadUrl}
                download={result.outputName}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download {result.outputName}</span>
              </a>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Over</span>
              </button>
            </div>
          </div>

          {result.previewText && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Output Preview</span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(result.previewText ?? "");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 text-[#2563EB] font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? "Copied" : "Copy Text"}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs overflow-x-auto max-h-64 font-mono">
                {result.previewText}
              </pre>
            </div>
          )}
        </div>
      ) : !hasStagedData ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleFileSelected(dropped);
          }}
          className={`max-w-3xl mx-auto rounded-3xl border-2 border-dashed p-8 sm:p-14 text-center transition-all ${
            dragActive
              ? "border-[#2563EB] bg-blue-50/70"
              : "border-slate-300 bg-white hover:border-blue-400 shadow-sm"
          }`}
        >
          <div className="flex justify-center mb-4">
            <ToolVisualIcon slug={tool.slug} size="lg" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {tool.name}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
            {tool.tagline}
          </p>

          <div className="mt-7">
            <label
              htmlFor="wisdo-data-file-input"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-bold shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              <Upload className="w-5 h-5" />
              <span>
                Select {isExcelInput ? "Excel (.xlsx)" : isXmlInput ? "XML" : isJsonInput ? "JSON" : "CSV"} file
              </span>
            </label>
          </div>

          {!isExcelInput && (
            <div className="mt-6 max-w-xl mx-auto text-left">
              <label
                htmlFor="wisdo-paste-data"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1"
              >
                Or paste {isXmlInput ? "XML" : isJsonInput ? "JSON" : "CSV"} directly
              </label>
              <textarea
                id="wisdo-paste-data"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  isJsonInput
                    ? '[{"name":"Cotton Kurta","price":950}]'
                    : isXmlInput
                      ? "<invoice><item>Shirt</item><amount>950</amount></invoice>"
                      : "Item,Price,Stock\nCotton Shirt,899,42"
                }
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-800"
              />
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-slate-500">
            <span>Formats: {tool.acceptedFormats.join(", ")}</span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Browser-local · Formula &amp; XXE safe
            </span>
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <FileCode2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {fileName || `Pasted ${tool.shortName} Input`}
                </h1>
                <p className="text-xs text-slate-500">Ready to convert in-browser</p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Clear
            </button>
          </div>

          {isExcelInput && sheetNames.length > 0 && (
            <div>
              <label
                htmlFor="sheet-select"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Worksheet to Export
              </label>
              <select
                id="sheet-select"
                value={selectedSheetIdx}
                onChange={(e) => setSelectedSheetIdx(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-slate-50"
              >
                {sheetNames.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isXmlInput && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={guardFormulas}
                onChange={(e) => setGuardFormulas(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>
                Neutralize leading formula characters (=, +, -, @) for Excel safety
              </span>
            </label>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={() => void handleConvert()}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            {processing ? "Converting..." : `Run ${tool.shortName} →`}
          </button>
        </div>
      )}
    </div>
  );
}
