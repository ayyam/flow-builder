import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { FlowNode, NodeType } from "../types";

const NODE_COLORS: Record<NodeType, string> = {
  trigger: "#10b981",
  message: "#3b82f6",
  condition: "#f59e0b",
  action: "#8b5cf6",
  end: "#ef4444",
};

const NODE_ICONS: Record<NodeType, string> = {
  trigger: "⚡",
  message: "💬",
  condition: "◆",
  action: "⚙",
  end: "⏹",
};

interface FlowNodeData extends FlowNode {
  isSelected: boolean;
  hasErrors: boolean;
  onSelect: (id: string) => void;
}

const FlowNodeComponent = memo(({ data }: NodeProps<FlowNodeData>) => {
  const color = NODE_COLORS[data.type];
  const icon = NODE_ICONS[data.type];

  return (
    <div
      onClick={() => data.onSelect(data.id)}
      style={{
        background: data.isSelected
          ? `linear-gradient(135deg, ${color}22, ${color}11)`
          : "rgba(15,15,20,0.95)",
        border: `1.5px solid ${data.isSelected ? color : data.hasErrors ? "#ef4444" : "#2a2a35"}`,
        borderRadius: 9,
        width: "clamp(96px, 14vw, 130px)",
        maxWidth: "60vw",
        cursor: "pointer",
        boxShadow: data.isSelected
          ? `0 0 0 2px ${color}44, 0 8px 32px ${color}22`
          : data.hasErrors
            ? "0 0 0 2px #ef444422"
            : "0 4px 20px rgba(0,0,0,0.4)",
        transition: "all 0.15s ease",
        fontFamily: "'DM Mono', monospace",
        position: "relative",
        overflow: "visible",
      }}
    >
      {data.is_start && (
        <div
          style={{
            position: "absolute",
            top: -10,
            left: 12,
            background: "#10b981",
            color: "#000",
            fontSize: 9,
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: 20,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          START
        </div>
      )}
      {data.hasErrors && (
        <div
          style={{
            position: "absolute",
            top: -10,
            right: 12,
            background: "#ef4444",
            color: "#fff",
            fontSize: 9,
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: 20,
          }}
        >
          ⚠ Error
        </div>
      )}

      <div style={{ padding: "8px 10px 7px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              background: `${color}22`,
              border: `1px solid ${color}55`,
              borderRadius: 6,
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
            }}
          >
            {icon}
          </span>
          <div>
            <div
              style={{
                fontSize: 9,
                color,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
                lineHeight: 1,
              }}
            >
              {data.type}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#e8e8f0",
                fontWeight: 500,
                marginTop: 1,
              }}
            >
              {data.name || "Unnamed"}
            </div>
          </div>
        </div>
        {data.description && (
          <div
            style={{
              fontSize: 9,
              color: "#666880",
              lineHeight: 1.5,
              borderTop: "1px solid #1e1e28",
              paddingTop: 5,
              marginTop: 4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {data.description}
          </div>
        )}
        {data.edges.length > 0 && (
          <div
            style={{ marginTop: 5, display: "flex", flexWrap: "wrap", gap: 3 }}
          >
            {data.edges.map((edge) => (
              <span
                key={edge.id}
                style={{
                  fontSize: 7,
                  background: "#1a1a24",
                  border: "1px solid #2a2a38",
                  borderRadius: 4,
                  padding: "1px 4px",
                  color: "#888aaa",
                  maxWidth: 70,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                → {edge.condition || "…"}
              </span>
            ))}
          </div>
        )}
      </div>

      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: color,
          border: `2px solid #0d0d14`,
          width: 10,
          height: 10,
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: color,
          border: `2px solid #0d0d14`,
          width: 10,
          height: 10,
        }}
      />
    </div>
  );
});

export default FlowNodeComponent;
