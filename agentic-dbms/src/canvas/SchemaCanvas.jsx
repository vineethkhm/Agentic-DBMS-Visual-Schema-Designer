import React, { useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  ConnectionMode,
} from "reactflow";
import "reactflow/dist/style.css";

import TableNode from "./TableNode";
import { useSchemaStore } from "../state/schemaStore";

const nodeTypes = { table: TableNode };

function SchemaCanvasInner() {
  const tables = useSchemaStore((s) => s.tables);
  const foreignKeys = useSchemaStore((s) => s.foreignKeys);
  const setSelectedTable = useSchemaStore((s) => s.setSelectedTable);
  const addForeignKey = useSchemaStore((s) => s.addForeignKey);
  const setTablesPositions = useSchemaStore((s) => s.setTablesPositions);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // ===============================
  // TABLES → NODES (WITH FALLBACK)
  // ===============================
  useEffect(() => {
    setNodes(
      tables.map((t, i) => ({
        id: t.id,
        type: "table",

        // 🔥 FIX: fallback position (prevents stacking)
        position: t.position ?? {
          x: 200 + i * 280,
          y: 120,
        },

        data: {
          name: t.name,
          columns: t.columns,
        },
        draggable: true,
      }))
    );
  }, [tables, setNodes]);

  // ===============================
  // FOREIGN KEYS → EDGES
  // ===============================
  useEffect(() => {
    setEdges(
      foreignKeys.map((fk, i) => ({
        id: `fk-${i}`,
        source: fk.fromTable,
        target: fk.toTable,
        sourceHandle: `${fk.fromTable}.${fk.fromColumn}`,
        targetHandle: `${fk.toTable}.${fk.toColumn}`,
        type: "smoothstep",
        animated: true,
      }))
    );
  }, [foreignKeys, setEdges]);

  // ===============================
  // PERSIST NODE POSITIONS ON DRAG
  // ===============================
  const onNodesChangePersist = (changes) => {
    onNodesChange(changes);

    const moved = changes.filter(
      (c) => c.type === "position" && c.position
    );

    if (moved.length) {
      setTablesPositions(moved);
    }
  };

  // ===============================
  // CONNECT FOREIGN KEY
  // ===============================
  const onConnect = async (params) => {
    if (!params.source || !params.target) return;

    const fk = {
      fromTable: params.source,
      fromColumn: params.sourceHandle.split(".")[1],
      toTable: params.target,
      toColumn: params.targetHandle.split(".")[1],
    };

    // save FK to backend
    await fetch("http://localhost:8000/schema/foreign-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fk),
    });

    // save FK to store
    addForeignKey(fk);

    setEdges((eds) =>
      addEdge(
        {
          ...params,
          type: "smoothstep",
          animated: true,
        },
        eds
      )
    );
  };

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChangePersist}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      connectionMode={ConnectionMode.Loose}
      fitView
      style={{ background: "#1a1a1d" }}
      onNodeClick={(_, node) => setSelectedTable(node.id)}
    >
      <Background variant="dots" gap={16} size={1} color="#2a2a2e" />
      <Controls />
    </ReactFlow>
  );
}

export default function SchemaCanvas() {
  return (
    <ReactFlowProvider>
      <SchemaCanvasInner />
    </ReactFlowProvider>
  );
}
