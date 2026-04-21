# HR Workflow Designer

A visual drag-and-drop workflow builder for HR processes — onboarding, leave approval, document verification. Built as part of the Tredence Studio AI Agentic Platform engineering assessment.

**Live demo:** [workflow-studio.netlify.app](https://workflow-studio.netlify.app)

---

![HR Workflow Designer](public/assets/screenshot.png)

---

## Quick Start

```bash
npm install
npx msw init public/   # run once if mockServiceWorker.js is missing
npm run dev            # http://localhost:5173

npm run test           # unit tests (Vitest)
npm run test:e2e       # E2E tests (Playwright — needs dev server running)
npm run build          # production build
```

> MSW starts automatically in dev. No backend or separate API server needed.

---

## Features

| Feature | Details |
|---|---|
| **Drag-and-drop canvas** | React Flow canvas with 5 custom node types |
| **Node config forms** | Per-node panel with React Hook Form + Zod validation |
| **Dynamic form fields** | Automated Step loads actions from `/api/automations` and renders params dynamically |
| **Mock API** | MSW intercepts `GET /api/automations` and `POST /api/simulate` in-browser |
| **Workflow simulation** | Serializes graph → validates → sends to mock API → step-by-step execution log |
| **Graph validation** | DFS cycle detection + structural checks (missing Start/End, orphan nodes) |
| **Undo / Redo** | 50-step history via toolbar or ⌘Z / ⌘Y |
| **Theme switcher** | Light, Dark, and Midnight themes — persisted to localStorage |
| **Export / Import** | Download workflow as JSON, re-import any export |
| **Persistence** | Auto-saves to localStorage on every change |
| **Minimap + Controls** | Color-coded minimap, zoom and fit controls |
| **Unit tests** | Vitest — graph algorithms, Zustand store, Zod schemas, API client |
| **E2E tests** | Playwright — drag/drop/configure/simulate full flows |

---

## Architecture

```
src/
├── api/
│   ├── client.ts           # Typed fetch wrappers (fetchAutomations, simulateWorkflow)
│   ├── handlers.ts         # MSW request handlers — the mock backend
│   └── worker.ts           # MSW browser service worker setup
├── components/
│   ├── nodes/
│   │   ├── BaseNode.tsx    # Shared node shell (handles, accent stripe, validation state)
│   │   └── index.tsx       # StartNode, TaskNode, ApprovalNode, AutomatedNode, EndNode
│   ├── forms/
│   │   ├── schemas.ts      # Zod schemas for all 5 node types
│   │   ├── *Form.tsx       # Per-node config forms (Start/Task/Approval/Automated/End)
│   │   └── NodeConfigPanel.tsx  # Renders correct form for selected node
│   ├── sidebar/
│   │   ├── NodePalette.tsx      # Draggable node tiles + shortcuts reference
│   │   ├── WorkflowCanvas.tsx   # React Flow canvas + drag-drop handler
│   │   └── Topbar.tsx           # Undo/redo, export/import, theme switcher, sandbox toggle
│   ├── sandbox/
│   │   └── SandboxPanel.tsx     # Validate → simulate → execution log timeline
│   └── ui/                      # Button, Input, Select, Textarea, Toggle, KeyValueEditor
├── hooks/
│   ├── useAutomations.ts        # Fetches /api/automations with fallback data
│   ├── useSimulate.ts           # Validates graph then calls /api/simulate
│   └── useKeyboardShortcuts.ts  # ⌘Z / ⌘Y / Delete
├── store/
│   ├── workflowStore.ts         # Zustand — nodes, edges, undo/redo history, persistence
│   └── themeStore.ts            # Theme state + CSS variable application
├── types/
│   └── workflow.ts              # Discriminated union types for all node shapes
└── utils/
    ├── cn.ts                    # clsx + tailwind-merge helper
    └── graphValidation.ts       # hasCycle (DFS), validateWorkflow, topologicalOrder (Kahn's)
```

---

## Node Types

| Node | Purpose | Key Fields |
|---|---|---|
| **Start** | Workflow entry point | Title, metadata key-value pairs |
| **Task** | Human task | Title*, description, assignee, due date, custom fields |
| **Approval** | Sign-off step | Title*, approver role, auto-approve threshold |
| **Automated Step** | System action | Title*, action from API, dynamic params |
| **End** | Workflow completion | End message*, summary flag toggle |

---

## Mock API

Both endpoints are intercepted by MSW — no server needed.

### `GET /api/automations`
```json
[
  { "id": "send_email",      "label": "Send Email",        "params": ["to", "subject", "body"] },
  { "id": "generate_doc",    "label": "Generate Document", "params": ["template", "recipient"] },
  { "id": "send_slack",      "label": "Send Slack Message","params": ["channel", "message"] },
  { "id": "create_ticket",   "label": "Create JIRA Ticket","params": ["project", "summary", "assignee"] },
  { "id": "update_hris",     "label": "Update HRIS Record","params": ["employeeId", "field", "value"] },
  { "id": "schedule_meeting","label": "Schedule Meeting",  "params": ["title", "attendees", "duration"] }
]
```

### `POST /api/simulate`
Accepts `WorkflowGraph` JSON, runs Kahn's topological sort, returns step-by-step execution result with mock durations per node.

---

## Graph Validation

Runs on every canvas change and before simulation:

| Check | Severity |
|---|---|
| Workflow is empty | Error |
| No Start node | Error |
| More than one Start node | Error |
| No End node | Error |
| Cycle detected (DFS) | Error |
| Node with no incoming edge (non-Start) | Warning |
| Node with no outgoing edge (non-End) | Warning |

Errors shown in the topbar and highlighted on affected nodes.

---

## Design Decisions

**MSW over json-server** — intercepts `fetch` at Service Worker level. Same handlers run in browser (dev) and Node.js (Vitest tests) via `setupServer`. No port, no separate process, true test/prod parity.

**Zustand over Redux** — same patterns (selectors, subscriptions), fraction of the boilerplate. `subscribeWithSelector` gives efficient per-slice re-renders without reselect.

**Controller over register for the automation select** — `register()` binds on mount; when `automations` loads async after mount the select doesn't re-sync. `Controller` is fully reactive regardless of when options appear.

**Manual snapshots for undo/redo** — React Flow's built-in history doesn't track Zustand data (node titles, form fields etc.). We `JSON.parse(JSON.stringify(...))` the full `{nodes, edges}` state before every mutation and maintain a `past/future` stack — consistent undo across both canvas moves and form edits.

**Discriminated union for node data** — each node type has a `kind` field as the discriminant. TypeScript narrows correctly in every switch — no `any` casts, no runtime surprises. Adding a new node type means touching 8 predictable files.

---