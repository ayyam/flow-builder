import React, { useState } from "react";
import { NodeType } from "../types";
import { useFlowStore } from "../store/flowStore";

const NODE_TYPES: { type: NodeType; icon: string; label: string; color: string }[] = [
  { type: "trigger", icon: "⚡", label: "Trigger", color: "#10b981" },
  { type: "message", icon: "💬", label: "Message", color: "#3b82f6" },
  { type: "condition", icon: "◆", label: "Condition", color: "#f59e0b" },
  { type: "action", icon: "⚙", label: "Action", color: "#8b5cf6" },
  { type: "end", icon: "⏹", label: "End", color: "#ef4444" },
];

interface ToolbarProps {
  onAddNode: (type: NodeType) => void;
}

export function Toolbar({ onAddNode }: ToolbarProps) {
  const { flowName, flowDescription, setFlowMeta, nodes } = useFlowStore();
  const [editingMeta, setEditingMeta] = useState(false);
  const [localName, setLocalName] = useState(flowName);
  const [localDesc, setLocalDesc] = useState(flowDescription);

  const saveMeta = () => {
    setFlowMeta(localName || "My Flow", localDesc);
    setEditingMeta(false);
  };

  return (
    <header
      style={{
        height: 54,
        background: "rgba(8,8,13,0.98)",
        borderBottom: "1px solid #1a1a24",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 16,
        zIndex: 100,
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
        <div
          style={{
            width: 28,
            height: 28,
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
          }}
        >
          ◈
        </div>
        {editingMeta ? (
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              autoFocus
              style={{
                background: "#0d0d14",
                border: "1px solid #3b82f6",
                borderRadius: 6,
                color: "#e8e8f0",
                padding: "4px 8px",
                fontSize: 13,
                fontFamily: "'DM Mono', monospace",
                width: 140,
                outline: "none",
              }}
              onKeyDown={(e) => e.key === "Enter" && saveMeta()}
            />
            <input
              value={localDesc}
              onChange={(e) => setLocalDesc(e.target.value)}
              placeholder="description"
              style={{
                background: "#0d0d14",
                border: "1px solid #2a2a38",
                borderRadius: 6,
                color: "#888aaa",
                padding: "4px 8px",
                fontSize: 12,
                fontFamily: "'DM Mono', monospace",
                width: 200,
                outline: "none",
              }}
              onKeyDown={(e) => e.key === "Enter" && saveMeta()}
            />
            <button
              onClick={saveMeta}
              style={{
                background: "#3b82f6",
                border: "none",
                borderRadius: 6,
                color: "#fff",
                fontSize: 12,
                padding: "4px 10px",
                cursor: "pointer",
                fontFamily: "'DM Mono', monospace",
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <div
            style={{ cursor: "pointer" }}
            onClick={() => { setLocalName(flowName); setLocalDesc(flowDescription); setEditingMeta(true); }}
          >
            <div style={{ fontSize: 13, color: "#e8e8f0", fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>
              {flowName}
            </div>
          </div>
        )}
      </div>

      <div style={{ width: 1, height: 24, background: "#1a1a24" }} />

      <div style={{ display: "flex", gap: 6 }}>
        {NODE_TYPES.map(({ type, icon, label, color }) => (
          <button
            key={type}
            onClick={() => onAddNode(type)}
            title={`Add ${label} node`}
            style={{
              background: `${color}11`,
              border: `1px solid ${color}33`,
              borderRadius: 8,
              color,
              fontSize: 12,
              padding: "5px 12px",
              cursor: "pointer",
              fontFamily: "'DM Mono', monospace",
              display: "flex",
              alignItems: "center",
              gap: 5,
              transition: "all 0.12s",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = `${color}22`;
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${color}66`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = `${color}11`;
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${color}33`;
            }}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ fontSize: 11, color: "#333444", fontFamily: "'DM Mono', monospace" }}>
        {nodes.length} node{nodes.length !== 1 ? "s" : ""}
      </div>
    </header>
  );
}
