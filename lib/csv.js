/** Texto CSV para abrir no Excel em português: separado por ponto e vírgula e com BOM. */
const cell = (v) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // planilhas executariam isso como fórmula
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (header, rows) => `\ufeff${[header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n")}\r\n`;
