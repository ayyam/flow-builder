import React, { useCallback, useEffect, useState } from "react";
import { useFlowStore } from "../store/flowStore";
import { FlowEdge, NodeType, ValidationError } from "../types";

const NODE_TYPES: NodeType[] = ["trigger", "message", "condition", "action", "end"];

const fieldStyle = {
  width: "100%",
  background: "#0d0d14",
  border: "1px solid #2a2a38",
  borderRadius: 8,
  color: "#e8e8f0",
  padding: "8px 10px",
  fontSize: 13,
  fontFamily: "'DM Mono', monospace",
  outline: "none",
  boxSizing: "border-box" as const,
  transition: "border-color 0.15s",
};

const errorFieldStyle = { ...fieldStyle, borderColor: "#ef4444" };

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  color: "#666880",
  textTransform: "uppercase",
  letterSpacing: "0.07em",
  fontWeight: 600,
  marginBottom: 4,
  display: "block",
};

const errorMsgStyle: React.CSSProperties = {
  fontSize: 11,
  color: "#ef4444",
  marginTop: 4,
};

interface NodeSidebarProps {
  errors: ValidationError[];
}

export function NodeSidebar({ errors }: NodeSidebarProps) {
  const { nodes, selectedNodeId, startNodeId, updateNode, deleteNode, setStartNode, addEdge, updateEdge, deleteEdge } = useFlowStore();
  const node = nodes.find((n) => n.id === selectedNodeId);

  const [localId, setLocalId] = useState("");
  const [idError, setIdError] = useState("");
  const [newParam, setNewParam] = useState<Record<string, { key: string; value: string }>>({});

  useEffect(() => {
    if (node) {
      setLocalId(node.id);
      setIdError("");
    }
  }, [node?.id]);

  const nodeErrors = useCallback(
    (field: string, edgeId?: string) =>
      errors.filter(
        (e) => e.nodeId === selectedNodeId && e.field === field && (edgeId ? e.edgeId === edgeId : !e.edgeId)
      ),
    [errors, selectedNodeId]
  );

  if (!node) {
    return (
      <aside
        style={{
          width: 320,
          background: "rgba(10,10,16,0.98)",
          borderLeft: "1px solid #1a1a24",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          color: "#333444",
          fontFamily: "'DM Mono', monospace",
          padding: 32,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 32 }}>◎</div>
        <div style={{ fontSize: 13, lineHeight: 1.6 }}>
          Click a node on the canvas to inspect and edit its properties
        </div>
      </aside>
    );
  }

  const handleIdCommit = () => {
    const trimmed = localId.trim();
    if (!trimmed) {
      setIdError("ID cannot be empty");
      return;
    }
    if (nodes.some((n) => n.id !== node.id && n.id === trimmed)) {
      setIdError("ID already in use");
      return;
    }
    if (!/^[a-z0-9_]+$/.test(trimmed)) {
      setIdError("Only lowercase letters, numbers, underscores");
      return;
    }
    setIdError("");
    if (trimmed !== node.id) {
      nodes.forEach((n) => {
        n.edges.forEach((e) => {
          if (e.to_node_id === node.id) {
            updateEdge(n.id, e.id, { to_node_id: trimmed });
          }
        });
      });
      if (startNodeId === node.id) setStartNode(trimmed);
      updateNode(node.id, { id: trimmed } as any);
    }
  };

  const addNewEdge = () => {
    addEdge(node.id, { to_node_id: "", condition: "", parameters: {} });
  };

  const otherNodes = nodes.filter((n) => n.id !== node.id);

  return (
    <aside
      style={{
        width: 340,
        background: "rgba(10,10,16,0.98)",
        borderLeft: "1px solid #1a1a24",
        overflowY: "auto",
        fontFamily: "'DM Mono', monospace",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid #1a1a24",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontSize: 13, color: "#e8e8f0", fontWeight: 600 }}>Node Properties</div>
        <button
          onClick={() => deleteNode(node.id)}
          style={{
            background: "transparent",
            border: "1px solid #ef444444",
            borderRadius: 6,
            color: "#ef4444",
            fontSize: 11,
            padding: "4px 10px",
            cursor: "pointer",
            fontFamily: "'DM Mono', monospace",
          }}
        >
          Delete
        </button>
      </div>

      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={labelStyle}>Node Type</label>
          <select
            value={node.type}
            onChange={(e) => updateNode(node.id, { type: e.target.value as NodeType })}
            style={fieldStyle}
          >
            {NODE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Node ID</label>
          <input
            value={localId}
            onChange={(e) => { setLocalId(e.target.value); setIdError(""); }}
            onBlur={handleIdCommit}
            onKeyDown={(e) => e.key === "Enter" && handleIdCommit()}
            style={idError ? errorFieldStyle : fieldStyle}
          />
          {idError && <div style={errorMsgStyle}>{idError}</div>}
          {nodeErrors("id").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
        </div>

        <div>
          <label style={labelStyle}>Name</label>
          <input
            value={node.name}
            onChange={(e) => updateNode(node.id, { name: e.target.value })}
            style={nodeErrors("name").length ? errorFieldStyle : fieldStyle}
          />
          {nodeErrors("name").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            value={node.description}
            onChange={(e) => updateNode(node.id, { description: e.target.value })}
            rows={2}
            style={{ ...( nodeErrors("description").length ? errorFieldStyle : fieldStyle), resize: "vertical" }}
          />
          {nodeErrors("description").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
        </div>

        <div>
          <label style={labelStyle}>Prompt</label>
          <textarea
            value={node.prompt}
            onChange={(e) => updateNode(node.id, { prompt: e.target.value })}
            rows={3}
            style={{ ...(nodeErrors("prompt").length ? errorFieldStyle : fieldStyle), resize: "vertical" }}
          />
          {nodeErrors("prompt").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
        </div>

        <div>
          <label style={labelStyle}>Start Node</label>
          <button
            onClick={() => setStartNode(node.id)}
            disabled={startNodeId === node.id}
            style={{
              background: startNodeId === node.id ? "#10b98122" : "transparent",
              border: `1px solid ${startNodeId === node.id ? "#10b981" : "#2a2a38"}`,
              borderRadius: 8,
              color: startNodeId === node.id ? "#10b981" : "#888aaa",
              fontSize: 12,
              padding: "6px 14px",
              cursor: startNodeId === node.id ? "default" : "pointer",
              fontFamily: "'DM Mono', monospace",
              width: "100%",
            }}
          >
            {startNodeId === node.id ? "✓ This is the start node" : "Set as start node"}
          </button>
        </div>
      </div>

      <div style={{ padding: "0 20px 16px", borderTop: "1px solid #1a1a24", paddingTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ ...labelStyle, marginBottom: 0 }}>Transitions ({node.edges.length})</span>
          <button
            onClick={addNewEdge}
            style={{
              background: "transparent",
              border: "1px solid #3b82f655",
              borderRadius: 6,
              color: "#3b82f6",
              fontSize: 11,
              padding: "4px 10px",
              cursor: "pointer",
              fontFamily: "'DM Mono', monospace",
            }}
          >
            + Add
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {node.edges.map((edge, idx) => (
            <EdgeCard
              key={edge.id}
              edge={edge}
              idx={idx}
              nodeId={node.id}
              otherNodes={otherNodes.map((n) => ({ id: n.id, name: n.name }))}
              errors={errors.filter((e) => e.nodeId === node.id && e.edgeId === edge.id)}
              onUpdate={(updates) => updateEdge(node.id, edge.id, updates)}
              onDelete={() => deleteEdge(node.id, edge.id)}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}

interface EdgeCardProps {
  edge: FlowEdge;
  idx: number;
  nodeId: string;
  otherNodes: { id: string; name: string }[];
  errors: ValidationError[];
  onUpdate: (updates: Partial<Omit<FlowEdge, "id">>) => void;
  onDelete: () => void;
}

function EdgeCard({ edge, idx, otherNodes, errors, onUpdate, onDelete }: EdgeCardProps) {
  const [paramsOpen, setParamsOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");

  const condError = errors.some((e) => e.field === "condition");
  const targetError = errors.some((e) => e.field === "to_node_id");

  const addParam = () => {
    if (!newKey.trim()) return;
    onUpdate({ parameters: { ...edge.parameters, [newKey]: newVal } });
    setNewKey("");
    setNewVal("");
  };

  const removeParam = (key: string) => {
    const p = { ...edge.parameters };
    delete p[key];
    onUpdate({ parameters: p });
  };

  return (
    <div
      style={{
        background: "#0d0d14",
        border: "1px solid #1e1e28",
        borderRadius: 8,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#555770", fontWeight: 600 }}>TRANSITION {idx + 1}</span>
        <button
          onClick={onDelete}
          style={{ background: "transparent", border: "none", color: "#555770", cursor: "pointer", fontSize: 14, padding: 0 }}
        >
          ×
        </button>
      </div>

      <div>
        <label style={{ ...labelStyle, fontSize: 10 }}>Condition</label>
        <input
          value={edge.condition}
          onChange={(e) => onUpdate({ condition: e.target.value })}
          placeholder='e.g. "user says yes"'
          style={{ ...(condError ? errorFieldStyle : fieldStyle), fontSize: 12, padding: "6px 8px" }}
        />
        {errors.filter((e) => e.field === "condition").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
      </div>

      <div>
        <label style={{ ...labelStyle, fontSize: 10 }}>Target Node</label>
        <select
          value={edge.to_node_id}
          onChange={(e) => onUpdate({ to_node_id: e.target.value })}
          style={{ ...(targetError ? errorFieldStyle : fieldStyle), fontSize: 12, padding: "6px 8px" }}
        >
          <option value="">— select node —</option>
          {otherNodes.map((n) => (
            <option key={n.id} value={n.id}>
              {n.name} ({n.id})
            </option>
          ))}
        </select>
        {errors.filter((e) => e.field === "to_node_id").map((e, i) => <div key={i} style={errorMsgStyle}>{e.message}</div>)}
      </div>

      <div>
        <button
          onClick={() => setParamsOpen((p) => !p)}
          style={{
            background: "transparent",
            border: "none",
            color: "#555770",
            fontSize: 11,
            cursor: "pointer",
            fontFamily: "'DM Mono', monospace",
            padding: 0,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          {paramsOpen ? "▾" : "▸"} Parameters ({Object.keys(edge.parameters ?? {}).length})
        </button>
        {paramsOpen && (
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
            {Object.entries(edge.parameters ?? {}).map(([k, v]) => (
              <div key={k} style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <input
                  value={k}
                  readOnly
                  style={{ ...fieldStyle, fontSize: 11, padding: "4px 6px", flex: 1 }}
                />
                <input
                  value={v}
                  onChange={(e) => onUpdate({ parameters: { ...edge.parameters, [k]: e.target.value } })}
                  style={{ ...fieldStyle, fontSize: 11, padding: "4px 6px", flex: 1 }}
                />
                <button
                  onClick={() => removeParam(k)}
                  style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 14 }}
                >
                  ×
                </button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 4 }}>
              <input
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="key"
                style={{ ...fieldStyle, fontSize: 11, padding: "4px 6px", flex: 1 }}
              />
              <input
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                placeholder="value"
                style={{ ...fieldStyle, fontSize: 11, padding: "4px 6px", flex: 1 }}
              />
              <button
                onClick={addParam}
                style={{
                  background: "#1a1a24",
                  border: "1px solid #2a2a38",
                  borderRadius: 6,
                  color: "#888aaa",
                  fontSize: 12,
                  cursor: "pointer",
                  padding: "4px 8px",
                }}
              >
                +
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
