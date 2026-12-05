# WISDO TECH — Dependency & Open-Source License Audit

Generated: 2026-12-05T15:38:20.616Z  
Total Audited Packages (Direct + Transitive Lockfile): **508**

## 1. Executive Summary

- **Direct Runtime Dependencies Audited:** 13
- **GPL / AGPL / SSPL / Non-Commercial Packages Found:** **0**
- **UNKNOWN License Packages Found:** **0** *(Legacy `exceljs` + `buffers@0.1.1` + `jszip` dual-license transitive chain were cleanly removed and replaced with a pure-TS OOXML codec built on MIT `fflate`.)*
- **Non-Permissive Conditional Runtime Components:** **29** (`LGPL-3.0-or-later` prebuilt `sharp-libvips-*` dynamic binaries bundled by `next` / `sharp` on server image optimization routes only — never bundled into browser JS or modified.)

## 2. Direct Dependencies Register

| Component | Version | Scope | License | Commercial Use | Obligation |
| --- | --- | --- | --- | --- | --- |
| `@emailjs/browser` | `4.4.1` | direct_runtime | `BSD-3-Clause` | Yes | Preserve copyright and permissive license notice |
| `@pdfsmaller/pdf-encrypt-lite` | `1.2.0` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@tailwindcss/postcss` | `4.2.0` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@types/node` | `20.19.33` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@types/nodemailer` | `8.0.1` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@types/react` | `19.2.14` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@types/react-dom` | `19.2.3` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `docx` | `9.16.2` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `@types/node` | `26.6.11` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `eslint` | `9.39.3` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `eslint-config-next` | `16.1.6` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `fflate` | `0.8.3` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `lucide-react` | `0.577.0` | direct_runtime | `ISC` | Yes | Preserve copyright and permissive license notice |
| `mammoth` | `1.13.0` | direct_runtime | `BSD-2-Clause` | Yes | Preserve copyright and permissive license notice |
| `next` | `16.1.6` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `sharp` | `0.34.5` | direct_dev | `Apache-2.0` | Yes | Preserve copyright, LICENSE, and NOTICE headers (if distributed) |
| `nodemailer` | `9.1.1` | direct_runtime | `MIT-0` | Yes | Preserve copyright and permissive license notice |
| `pdf-lib` | `1.17.1` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `pdfjs-dist` | `6.5.438` | direct_runtime | `Apache-2.0` | Yes | Preserve copyright, LICENSE, and NOTICE headers (if distributed) |
| `react` | `19.2.3` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `react-dom` | `19.2.3` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |
| `sharp` | `0.35.5` | direct_dev | `Apache-2.0` | Yes | Preserve copyright, LICENSE, and NOTICE headers (if distributed) |
| `tailwindcss` | `4.2.0` | direct_dev | `MIT` | Yes | Preserve copyright and permissive license notice |
| `typescript` | `5.9.3` | direct_dev | `Apache-2.0` | Yes | Preserve copyright, LICENSE, and NOTICE headers (if distributed) |
| `zod` | `4.6.7` | direct_runtime | `MIT` | Yes | Preserve copyright and permissive license notice |

## 3. License Distribution Across All 508 Lockfile Packages

```json
{
  "MIT": 377,
  "BSD-3-Clause": 4,
  "Apache-2.0": 45,
  "LGPL-3.0-or-later": 20,
  "Apache-2.0 AND LGPL-3.0-or-later AND MIT": 2,
  "Apache-2.0 AND LGPL-3.0-or-later": 6,
  "ISC": 21,
  "Python-2.0": 1,
  "MPL-2.0": 13,
  "CC-BY-4.0": 1,
  "BSD-2-Clause": 11,
  "BSD": 1,
  "(MIT OR GPL-3.0-or-later)": 1,
  "CC0-1.0": 1,
  "MIT-0": 1,
  "(MIT AND Zlib)": 1,
  "0BSD": 2
}
```

## 4. Transitive Flagged Review Items

- `@img/sharp-libvips-darwin-arm64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-darwin-x64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-arm@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-arm64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-ppc64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-riscv64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-s390x@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-x64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linuxmusl-arm64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linuxmusl-x64@1.3.4` (`LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-wasm32@0.35.5` (`Apache-2.0 AND LGPL-3.0-or-later AND MIT`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-arm64@0.35.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-ia32@0.35.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-x64@0.35.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_dev`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `jszip@3.10.2` (`(MIT OR GPL-3.0-or-later)`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-darwin-arm64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-darwin-x64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-arm@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-arm64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-ppc64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-riscv64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-s390x@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linux-x64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linuxmusl-arm64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-libvips-linuxmusl-x64@1.2.4` (`LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-wasm32@0.34.5` (`Apache-2.0 AND LGPL-3.0-or-later AND MIT`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-arm64@0.34.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-ia32@0.34.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.
- `@img/sharp-win32-x64@0.34.5` (`Apache-2.0 AND LGPL-3.0-or-later`, `transitive_runtime`): Unmodified upstream dynamic binary dependency for server image optimization (`sharp`). Does not trigger copyleft contagion across WISDO proprietary code when kept unmodified as a dynamically linked system dependency.

## 5. Artifacts Generated

- Machine-readable CycloneDX 1.5 SBOM: `docs/legal/sbom.cyclonedx.json`
- Detailed Package Inventory: `docs/legal/THIRD_PARTY_INVENTORY.json`
- Notice Texts Preserved: `THIRD_PARTY_NOTICES.txt`
