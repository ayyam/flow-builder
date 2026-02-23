import React, { useCallback, useMemo } from "react";
import { Toolbar } from "./components/Toolbar";
import { Canvas } from "./components/Canvas";
import { NodeSidebar } from "./components/NodeSidebar";
import { JsonPreview } from "./components/JsonPreview";
import { useFlowStore, buildSchema } from "./store/flowStore";
import { FlowSchema, NodeType } from "./types";

export default function App() {
  const store = useFlowStore();
  const { addNode, validate, importFlow } = store;

  const errors = useMemo(() => validate(), [
    store.nodes,
    store.startNodeId,
    store.flowName,
    store.flowDescription,
  ]);

  const schema = useMemo(
    () => buildSchema(store),
    [store.nodes, store.startNodeId, store.flowName, store.flowDescription]
  );

  const handleAddNode = useCallback(
    (type: NodeType, position?: { x: number; y: number }) => {
      addNode(type, position ?? { x: 120 + Math.random() * 300, y: 100 + Math.random() * 200 });
    },
    [addNode]
  );

  const handleImport = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as FlowSchema;
        const positions: Record<string, { x: number; y: number }> = {};
        const cols = 3;
        (parsed.nodes ?? []).forEach((n, i) => {
          positions[n.id] = { x: (i % cols) * 280 + 80, y: Math.floor(i / cols) * 200 + 80 };
        });
        importFlow(parsed, positions);
      } catch {
        alert("Failed to parse JSON");
      }
    },
    [importFlow]
  );

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#08080d",
        overflow: "hidden",
      }}
    >
      <Toolbar onAddNode={handleAddNode} />

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <Canvas errors={errors} onAddNode={handleAddNode} />
        <NodeSidebar errors={errors} />
        <JsonPreview schema={schema} errors={errors} onImport={handleImport} />
      </div>
    </div>
  );
}
