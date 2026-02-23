import React, { useRef, useState } from "react";
import { FlowSchema } from "../types";
import { ValidationError } from "../types";

interface JsonPreviewProps {
  schema: FlowSchema;
  errors: ValidationError[];
  onImport: (raw: string) => void;
}

function syntaxHighlight(json: string): string {
  return json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        let cls = "json-number";
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? "json-key" : "json-string";
        } else if (/true|false/.test(match)) {
          cls = "json-boolean";
        } else if (/null/.test(match)) {
          cls = "json-null";
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
}

export function JsonPreview({ schema, errors, onImport }: JsonPreviewProps) {
  const [tab, setTab] = useState<"preview" | "import">("preview");
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const jsonStr = JSON.stringify(schema, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${schema.name.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    try {
      JSON.parse(importText);
      setImportError("");
      onImport(importText);
      setTab("preview");
      setImportText("");
    } catch (e: any) {
      setImportError(`Invalid JSON: ${e.message}`);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setImportText(text);
      setTab("import");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    background: "transparent",
    border: "none",
    borderBottom: active ? "2px solid #3b82f6" : "2px solid transparent",
    color: active ? "#e8e8f0" : "#555770",
    fontSize: 12,
    padding: "10px 16px",
    cursor: "pointer",
    fontFamily: "'DM Mono', monospace",
    transition: "color 0.15s",
  });

  return (
    <div
      style={{
        width: 360,
        background: "rgba(10,10,16,0.98)",
        borderLeft: "1px solid #1a1a24",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'DM Mono', monospace",
      }}
    >
      <div style={{ borderBottom: "1px solid #1a1a24", display: "flex", alignItems: "center" }}>
        <button style={tabStyle(tab === "preview")} onClick={() => setTab("preview")}>
          JSON
        </button>
        <button style={tabStyle(tab === "import")} onClick={() => setTab("import")}>
          Import
        </button>
        <div style={{ flex: 1 }} />
        {tab === "preview" && (
          <div style={{ display: "flex", gap: 4, padding: "0 10px" }}>
            <ActionBtn onClick={handleCopy} label={copied ? "✓" : "Copy"} />
            <ActionBtn onClick={handleDownload} label="↓" title="Download JSON" />
            <ActionBtn onClick={() => fileRef.current?.click()} label="↑" title="Import JSON file" />
            <input ref={fileRef} type="file" accept=".json" style={{ display: "none" }} onChange={handleFileImport} />
          </div>
        )}
      </div>

      {errors.length > 0 && (
        <div
          style={{
            background: "#ef444411",
            borderBottom: "1px solid #ef444433",
            padding: "10px 14px",
            fontSize: 11,
            color: "#ef4444",
            maxHeight: 120,
            overflowY: "auto",
          }}
        >
          {errors.map((e, i) => (
            <div key={i} style={{ marginBottom: 2 }}>
              ⚠ {e.nodeId ? `[${e.nodeId}] ` : ""}{e.message}
            </div>
          ))}
        </div>
      )}

      {tab === "preview" && (
        <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>
          <pre
            style={{ margin: 0, fontSize: 11.5, lineHeight: 1.65, color: "#888aaa" }}
            dangerouslySetInnerHTML={{ __html: syntaxHighlight(jsonStr) }}
          />
        </div>
      )}

      {tab === "import" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: 14, gap: 10 }}>
          <div style={{ fontSize: 11, color: "#555770" }}>
            Paste a valid flow JSON to reconstruct the canvas
          </div>
          <textarea
            value={importText}
            onChange={(e) => { setImportText(e.target.value); setImportError(""); }}
            style={{
              flex: 1,
              background: "#0d0d14",
              border: `1px solid ${importError ? "#ef4444" : "#2a2a38"}`,
              borderRadius: 8,
              color: "#e8e8f0",
              padding: 10,
              fontSize: 12,
              fontFamily: "'DM Mono', monospace",
              resize: "none",
              outline: "none",
            }}
            placeholder='{ "version": "1.0", ... }'
          />
          {importError && <div style={{ fontSize: 11, color: "#ef4444" }}>{importError}</div>}
          <button
            onClick={handleImport}
            style={{
              background: "#3b82f6",
              border: "none",
              borderRadius: 8,
              color: "#fff",
              fontSize: 13,
              padding: "10px",
              cursor: "pointer",
              fontFamily: "'DM Mono', monospace",
              fontWeight: 600,
            }}
          >
            Reconstruct Flow
          </button>
        </div>
      )}

      <style>{`
        .json-key { color: #7dd3fc; }
        .json-string { color: #86efac; }
        .json-number { color: #fbbf24; }
        .json-boolean { color: #a78bfa; }
        .json-null { color: #f87171; }
      `}</style>
    </div>
  );
}

function ActionBtn({ onClick, label, title }: { onClick: () => void; label: string; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: "transparent",
        border: "1px solid #2a2a38",
        borderRadius: 6,
        color: "#888aaa",
        fontSize: 11,
        padding: "4px 8px",
        cursor: "pointer",
        fontFamily: "'DM Mono', monospace",
        minWidth: 36,
      }}
    >
      {label}
    </button>
  );
}
