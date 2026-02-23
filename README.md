# Flow Builder

A visual flow builder for constructing conversational and automation flows. Built with React, TypeScript, ReactFlow, and Zustand.

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

```bash
npm run build
npx vercel --prod
```

Or connect the repo on [vercel.com](https://vercel.com) — it auto-detects Create React App.

## Features

**Canvas**
- Add nodes by clicking toolbar buttons or drag-and-drop from toolbar onto canvas
- Drag nodes freely; positions are persisted in state
- Draw edges by dragging from a node's right handle to another node's left handle
- Edge labels show the transition condition
- Start node is visually marked with a green "START" badge
- Delete selected node with the `Delete` or `Backspace` key

**Node Types**
| Type | Purpose |
|------|---------|
| Trigger | Entry point — initiates the flow |
| Message | Sends a response to the user |
| Condition | Branches flow based on evaluated logic |
| Action | Executes a backend operation (API call, DB write, etc.) |
| End | Terminal node — flow stops here |

**Node Sidebar** (click any node)
- Edit node ID (validated for uniqueness and format)
- Edit name, description, and prompt
- Set as start node
- Add / edit / remove outgoing transitions with condition text, target node, and optional key-value parameters

**JSON Preview** (right panel)
- Live-generated JSON schema as you build
- Syntax highlighted
- Copy to clipboard or download as `.json`
- Import JSON to reconstruct a flow on the canvas

**Validation**
- Unique node IDs enforced
- Name, description, and prompt are required
- Start node must exist
- Edge conditions and targets are required
- Disconnected nodes are flagged
- Inline error messages in sidebar, error count in JSON panel

## Schema

```ts
interface FlowSchema {
  version: "1.0";
  name: string;
  description: string;
  start_node_id: string;
  nodes: FlowNode[];
}

interface FlowNode {
  id: string;           // snake_case identifier
  type: NodeType;       // trigger | message | condition | action | end
  name: string;
  description: string;
  prompt: string;
  edges: FlowEdge[];
}

interface FlowEdge {
  id: string;
  to_node_id: string;
  condition: string;
  parameters?: Record<string, string>;
}
```

## Design Decisions

- **Zustand + Immer** for predictable, mutation-friendly state — avoids Redux boilerplate while keeping state updates readable.
- **ReactFlow** for the canvas — handles drag, zoom, edge routing, and handles out of the box.
- **Derived validation** — `validate()` runs as a pure selector on every render, so errors are always in sync with state without side effects.
- **No CSS framework** — all styles are inline React style objects with a consistent design token set, making the component portable and self-contained.
- **DM Mono** typeface — chosen for its technical character that suits a flow-builder tool aesthetic.
