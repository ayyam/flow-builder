import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuidv4 } from "uuid";
import { FlowStore, FlowNode, FlowEdge, NodeType, ValidationError, FlowSchema } from "../types";

const NODE_DEFAULTS: Record<NodeType, { name: string; prompt: string; description: string }> = {
  trigger: { name: "Trigger", prompt: "Entry point of the flow", description: "Starts the flow when conditions are met" },
  message: { name: "Message", prompt: "Send a message to the user", description: "Sends a text response" },
  condition: { name: "Condition", prompt: "Evaluate a condition", description: "Branches flow based on logic" },
  action: { name: "Action", prompt: "Execute an action", description: "Performs a backend operation" },
  end: { name: "End", prompt: "Flow terminates here", description: "Terminal node" },
};

export const useFlowStore = create<FlowStore>()(
  immer((set, get) => ({
    nodes: [],
    startNodeId: null,
    selectedNodeId: null,
    flowName: "My Flow",
    flowDescription: "A conversational flow",

    setFlowMeta: (name, description) =>
      set((state) => {
        state.flowName = name;
        state.flowDescription = description;
      }),

    addNode: (type, position) =>
      set((state) => {
        const id = `${type}_${uuidv4().slice(0, 8)}`;
        const defaults = NODE_DEFAULTS[type];
        const node: FlowNode = {
          id,
          type,
          name: defaults.name,
          description: defaults.description,
          prompt: defaults.prompt,
          edges: [],
          position,
          is_start: state.nodes.length === 0,
        };
        if (state.nodes.length === 0) {
          state.startNodeId = id;
        }
        state.nodes.push(node);
        state.selectedNodeId = id;
      }),

    updateNode: (id, updates) =>
      set((state) => {
        const idx = state.nodes.findIndex((n) => n.id === id);
        if (idx === -1) return;
        Object.assign(state.nodes[idx], updates);
      }),

    deleteNode: (id) =>
      set((state) => {
        state.nodes = state.nodes.filter((n) => n.id !== id);
        state.nodes.forEach((n) => {
          n.edges = n.edges.filter((e) => e.to_node_id !== id);
        });
        if (state.startNodeId === id) {
          state.startNodeId = state.nodes[0]?.id ?? null;
          if (state.startNodeId) {
            const n = state.nodes.find((n) => n.id === state.startNodeId);
            if (n) n.is_start = true;
          }
        }
        if (state.selectedNodeId === id) state.selectedNodeId = null;
      }),

    setStartNode: (id) =>
      set((state) => {
        state.nodes.forEach((n) => { n.is_start = n.id === id; });
        state.startNodeId = id;
      }),

    setSelectedNode: (id) =>
      set((state) => {
        state.selectedNodeId = id;
      }),

    addEdge: (fromNodeId, edge) =>
      set((state) => {
        const node = state.nodes.find((n) => n.id === fromNodeId);
        if (!node) return;
        node.edges.push({ ...edge, id: uuidv4().slice(0, 8) });
      }),

    updateEdge: (nodeId, edgeId, updates) =>
      set((state) => {
        const node = state.nodes.find((n) => n.id === nodeId);
        if (!node) return;
        const edge = node.edges.find((e) => e.id === edgeId);
        if (!edge) return;
        Object.assign(edge, updates);
      }),

    deleteEdge: (nodeId, edgeId) =>
      set((state) => {
        const node = state.nodes.find((n) => n.id === nodeId);
        if (!node) return;
        node.edges = node.edges.filter((e) => e.id !== edgeId);
      }),

    importFlow: (schema, positions) =>
      set((state) => {
        state.flowName = schema.name;
        state.flowDescription = schema.description;
        state.startNodeId = schema.start_node_id;
        state.selectedNodeId = null;
        state.nodes = schema.nodes.map((n) => ({
          ...n,
          position: positions[n.id] ?? { x: Math.random() * 600, y: Math.random() * 400 },
          is_start: n.id === schema.start_node_id,
          type: (n as any).type ?? "message",
        }));
      }),

    validate: (): ValidationError[] => {
      const { nodes, startNodeId } = get();
      const errors: ValidationError[] = [];
      const ids = new Set<string>();

      if (!startNodeId || !nodes.find((n) => n.id === startNodeId)) {
        errors.push({ field: "start_node", message: "A start node must be designated" });
      }

      nodes.forEach((node) => {
        if (ids.has(node.id)) {
          errors.push({ nodeId: node.id, field: "id", message: `Duplicate node ID: ${node.id}` });
        }
        ids.add(node.id);

        if (!node.name?.trim()) {
          errors.push({ nodeId: node.id, field: "name", message: "Node name is required" });
        }
        if (!node.description?.trim()) {
          errors.push({ nodeId: node.id, field: "description", message: "Description is required" });
        }
        if (!node.prompt?.trim()) {
          errors.push({ nodeId: node.id, field: "prompt", message: "Prompt is required" });
        }

        node.edges.forEach((edge) => {
          if (!edge.condition?.trim()) {
            errors.push({ nodeId: node.id, edgeId: edge.id, field: "condition", message: "Edge condition is required" });
          }
          if (!edge.to_node_id) {
            errors.push({ nodeId: node.id, edgeId: edge.id, field: "to_node_id", message: "Edge target is required" });
          } else if (!nodes.find((n) => n.id === edge.to_node_id)) {
            errors.push({ nodeId: node.id, edgeId: edge.id, field: "to_node_id", message: `Target node "${edge.to_node_id}" not found` });
          }
        });
      });

      const reachable = new Set<string>();
      const visit = (id: string) => {
        if (reachable.has(id)) return;
        reachable.add(id);
        const node = nodes.find((n) => n.id === id);
        node?.edges.forEach((e) => visit(e.to_node_id));
      };
      if (startNodeId) visit(startNodeId);

      nodes.forEach((node) => {
        if (!reachable.has(node.id)) {
          errors.push({ nodeId: node.id, field: "connectivity", message: `Node "${node.name}" is disconnected from the flow` });
        }
      });

      return errors;
    },
  }))
);

export const buildSchema = (store: Pick<FlowStore, "nodes" | "startNodeId" | "flowName" | "flowDescription">): FlowSchema => ({
  version: "1.0",
  name: store.flowName,
  description: store.flowDescription,
  start_node_id: store.startNodeId ?? "",
  nodes: store.nodes.map(({ position, is_start, ...rest }) => rest),
});
