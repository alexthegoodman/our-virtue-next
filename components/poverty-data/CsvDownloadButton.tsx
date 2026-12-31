"use client";

interface CsvDownloadButtonProps {
  filename: string;
  columns: string[];
  rows: string[][];
  label?: string;
  className?: string;
}

export default function CsvDownloadButton({
  filename,
  columns,
  rows,
  label = "Download CSV",
  className,
}: CsvDownloadButtonProps) {
  const handleDownload = () => {
    const escapeCell = (value: string) => {
      const needsQuotes = /[",\n\r]/.test(value);
      const escaped = value.replace(/"/g, '""');
      return needsQuotes ? `"${escaped}"` : escaped;
    };

    const lines = [
      columns.map(escapeCell).join(","),
      ...rows.map((r) => r.map((cell) => escapeCell(String(cell ?? ""))).join(",")),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <button type="button" onClick={handleDownload} className={className}>
      {label}
    </button>
  );
}
