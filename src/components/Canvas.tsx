import React, { useCallback, useEffect, useMemo, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  NodeChange,
  EdgeChange,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  MarkerType,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";
import { useFlowStore } from "../store/flowStore";
import { FlowNode, NodeType, ValidationError } from "../types";
import FlowNodeComponent from "./FlowNodeComponent";

const NODE_TYPES_MAP = { flowNode: FlowNodeComponent };

interface CanvasProps {
  errors: ValidationError[];
  onAddNode: (type: NodeType, position: { x: number; y: number }) => void;
}

function flowNodesToRF(nodes: FlowNode[], selectedId: string | null, errors: ValidationError[], onSelect: (id: string) => void): Node[] {
  return nodes.map((n) => ({
    id: n.id,
    type: "flowNode",
    position: n.position,
    data: {
      ...n,
      isSelected: n.id === selectedId,
      hasErrors: errors.some((e) => e.nodeId === n.id),
      onSelect,
    },
    draggable: true,
  }));
}

function flowEdgesToRF(nodes: FlowNode[]): Edge[] {
  const edges: Edge[] = [];
  nodes.forEach((node) => {
    node.edges.forEach((edge) => {
      if (!edge.to_node_id) return;
      edges.push({
        id: `${node.id}__${edge.id}`,
        source: node.id,
        target: edge.to_node_id,
        label: edge.condition,
        type: "smoothstep",
        animated: false,
        markerEnd: { type: MarkerType.ArrowClosed, color: "#3b82f6", width: 16, height: 16 },
        style: { stroke: "#3b82f655", strokeWidth: 1.5 },
        labelStyle: {
          fill: "#888aaa",
          fontSize: 10,
          fontFamily: "'DM Mono', monospace",
        },
        labelBgStyle: { fill: "#0d0d14", fillOpacity: 0.9 },
        labelBgPadding: [6, 4] as [number, number],
        labelBgBorderRadius: 4,
      });
    });
  });
  return edges;
}

export function Canvas({ errors, onAddNode }: CanvasProps) {
  const { nodes: flowNodes, selectedNodeId, setSelectedNode, updateNode, addEdge: storeAddEdge, deleteNode, deleteEdge: storeDeleteEdge, startNodeId } = useFlowStore();

  const onSelect = useCallback((id: string) => setSelectedNode(id), [setSelectedNode]);

  const rfNodes = useMemo(() => flowNodesToRF(flowNodes, selectedNodeId, errors, onSelect), [flowNodes, selectedNodeId, errors, onSelect]);
  const rfEdges = useMemo(() => flowEdgesToRF(flowNodes), [flowNodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(rfNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rfEdges);

  useEffect(() => { setNodes(rfNodes); }, [rfNodes]);
  useEffect(() => { setEdges(rfEdges); }, [rfEdges]);

  const onNodeDragStop = useCallback(
    (_: any, node: Node) => {
      updateNode(node.id, { position: node.position });
    },
    [updateNode]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      storeAddEdge(connection.source, {
        to_node_id: connection.target,
        condition: "default",
        parameters: {},
      });
    },
    [storeAddEdge]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("nodeType") as NodeType;
      if (!type) return;
      const bounds = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
      onAddNode(type, {
        x: e.clientX - bounds.left - 90,
        y: e.clientY - bounds.top - 40,
      });
    },
    [onAddNode]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && e.target === document.body) {
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT")) return;
        if (selectedNodeId) deleteNode(selectedNodeId);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedNodeId, deleteNode]);

  return (
    <div style={{ flex: 1, position: "relative" }} onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={onPaneClick}
        nodeTypes={NODE_TYPES_MAP}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        style={{ background: "transparent" }}
      >
        <Background
          color="#1e1e28"
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
        />
        <Controls
          style={{
            background: "#0d0d14",
            border: "1px solid #1e1e28",
            borderRadius: 10,
          }}
        />
        <MiniMap
          style={{ background: "#08080d", border: "1px solid #1e1e28" }}
          nodeColor={(n) => {
            const fn = flowNodes.find((fn) => fn.id === n.id);
            const colors: Record<string, string> = { trigger: "#10b981", message: "#3b82f6", condition: "#f59e0b", action: "#8b5cf6", end: "#ef4444" };
            return fn ? colors[fn.type] ?? "#555" : "#555";
          }}
          maskColor="rgba(0,0,0,0.7)"
        />

        {flowNodes.length === 0 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              pointerEvents: "none",
            }}
          >
            <div style={{ fontSize: 48, opacity: 0.15 }}>◈</div>
            <div style={{ fontSize: 14, color: "#333444", fontFamily: "'DM Mono', monospace", textAlign: "center" }}>
              Add nodes from the toolbar above<br />or drag node types onto the canvas
            </div>
          </div>
        )}
      </ReactFlow>
    </div>
  );
}
