export type NodeType = "trigger" | "message" | "condition" | "action" | "end";

export interface FlowEdge {
  id: string;
  to_node_id: string;
  condition: string;
  parameters?: Record<string, string>;
}

export interface FlowNode {
  id: string;
  type: NodeType;
  name: string;
  description: string;
  prompt: string;
  edges: FlowEdge[];
  position: { x: number; y: number };
  is_start?: boolean;
}

export interface FlowSchema {
  version: "1.0";
  name: string;
  description: string;
  start_node_id: string;
  nodes: Omit<FlowNode, "position">[];
}

export interface ValidationError {
  nodeId?: string;
  edgeId?: string;
  field: string;
  message: string;
}

export interface FlowStore {
  nodes: FlowNode[];
  startNodeId: string | null;
  selectedNodeId: string | null;
  flowName: string;
  flowDescription: string;

  setFlowMeta: (name: string, description: string) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNode: (id: string, updates: Partial<Omit<FlowNode, "id">>) => void;
  deleteNode: (id: string) => void;
  setStartNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;

  addEdge: (fromNodeId: string, edge: Omit<FlowEdge, "id">) => void;
  updateEdge: (nodeId: string, edgeId: string, updates: Partial<Omit<FlowEdge, "id">>) => void;
  deleteEdge: (nodeId: string, edgeId: string) => void;

  importFlow: (schema: FlowSchema, positions: Record<string, { x: number; y: number }>) => void;
  validate: () => ValidationError[];
}
