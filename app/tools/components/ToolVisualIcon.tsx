"use client";

import React from "react";
import {
  ArrowLeftRight,
  Braces,
  Combine,
  Crop,
  FileCode2,
  FileEdit,
  FileSpreadsheet,
  FileText,
  Grid,
  Image as ImageIcon,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  RotateCw,
  Scissors,
  Stamp,
  Unlock,
} from "lucide-react";

interface ToolVisualStyle {
  bg: string;
  fg: string;
  render: (className: string) => React.ReactNode;
}

const TOOL_VISUALS: Record<string, ToolVisualStyle> = {
  "merge-pdf": {
    bg: "bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/20",
    fg: "text-white",
    render: (c) => <Combine className={c} />,
  },
  "split-pdf": {
    bg: "bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/20",
    fg: "text-white",
    render: (c) => <Scissors className={c} />,
  },
  "compress-pdf": {
    bg: "bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/20",
    fg: "text-white",
    render: (c) => <Minimize2 className={c} />,
  },
  "pdf-editor": {
    bg: "bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-500/20",
    fg: "text-white",
    render: (c) => <FileEdit className={c} />,
  },
  "rotate-pdf": {
    bg: "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-indigo-500/20",
    fg: "text-white",
    render: (c) => <RotateCw className={c} />,
  },
  "organize-pdf": {
    bg: "bg-gradient-to-br from-sky-500 to-blue-600 shadow-sky-500/20",
    fg: "text-white",
    render: (c) => <Grid className={c} />,
  },
  "protect-pdf": {
    bg: "bg-gradient-to-br from-slate-700 to-slate-900 shadow-slate-700/20",
    fg: "text-white",
    render: (c) => <Lock className={c} />,
  },
  "unlock-pdf": {
    bg: "bg-gradient-to-br from-teal-500 to-emerald-600 shadow-teal-500/20",
    fg: "text-white",
    render: (c) => <Unlock className={c} />,
  },
  "pdf-to-word": {
    bg: "bg-gradient-to-br from-blue-600 to-indigo-700 shadow-blue-600/20",
    fg: "text-white",
    render: (c) => <FileText className={c} />,
  },
  "pdf-to-excel": {
    bg: "bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/20",
    fg: "text-white",
    render: (c) => <FileSpreadsheet className={c} />,
  },
  "pdf-to-image": {
    bg: "bg-gradient-to-br from-purple-500 to-indigo-600 shadow-purple-500/20",
    fg: "text-white",
    render: (c) => <ImageIcon className={c} />,
  },
  "word-to-pdf": {
    bg: "bg-gradient-to-br from-sky-600 to-blue-700 shadow-sky-600/20",
    fg: "text-white",
    render: (c) => <Layers className={c} />,
  },
  "image-to-pdf": {
    bg: "bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-purple-500/20",
    fg: "text-white",
    render: (c) => <Layers className={c} />,
  },
  "image-converter": {
    bg: "bg-gradient-to-br from-cyan-500 to-sky-600 shadow-cyan-500/20",
    fg: "text-white",
    render: (c) => <ArrowLeftRight className={c} />,
  },
  "image-cropper": {
    bg: "bg-gradient-to-br from-pink-500 to-rose-600 shadow-pink-500/20",
    fg: "text-white",
    render: (c) => <Crop className={c} />,
  },
  "image-resizer": {
    bg: "bg-gradient-to-br from-teal-500 to-cyan-600 shadow-teal-500/20",
    fg: "text-white",
    render: (c) => <Maximize2 className={c} />,
  },
  "image-compressor": {
    bg: "bg-gradient-to-br from-amber-500 to-yellow-500 shadow-amber-500/20",
    fg: "text-white",
    render: (c) => <Minimize2 className={c} />,
  },
  "image-watermark": {
    bg: "bg-gradient-to-br from-fuchsia-500 to-pink-600 shadow-fuchsia-500/20",
    fg: "text-white",
    render: (c) => <Stamp className={c} />,
  },
  "csv-to-excel": {
    bg: "bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-500/20",
    fg: "text-white",
    render: (c) => <FileSpreadsheet className={c} />,
  },
  "excel-to-csv": {
    bg: "bg-gradient-to-br from-teal-500 to-emerald-600 shadow-teal-500/20",
    fg: "text-white",
    render: (c) => <FileCode2 className={c} />,
  },
  "json-to-csv": {
    bg: "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20",
    fg: "text-white",
    render: (c) => <Braces className={c} />,
  },
  "xml-to-json": {
    bg: "bg-gradient-to-br from-sky-500 to-indigo-600 shadow-sky-500/20",
    fg: "text-white",
    render: (c) => <FileCode2 className={c} />,
  },
};

export function ToolVisualIcon({
  slug,
  size = "md",
}: {
  slug: string;
  size?: "sm" | "md" | "lg";
}) {
  const style = TOOL_VISUALS[slug] ?? {
    bg: "bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-500/20",
    fg: "text-white",
    render: (c: string) => <FileText className={c} />,
  };

  const boxClass =
    size === "sm"
      ? "w-8 h-8 rounded-lg"
      : size === "lg"
        ? "w-14 h-14 rounded-2xl shadow-md"
        : "w-10 h-10 rounded-xl shadow-xs";

  const glyphClass =
    size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";

  return (
    <span
      className={`${boxClass} ${style.bg} ${style.fg} inline-flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {style.render(glyphClass)}
    </span>
  );
}
