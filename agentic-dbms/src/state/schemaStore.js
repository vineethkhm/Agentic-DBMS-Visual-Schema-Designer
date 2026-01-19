import { create } from "zustand";

export const useSchemaStore = create((set) => ({
  tables: [],
  foreignKeys: [],
  selectedTableId: null,

  // 🔁 Load schema but PRESERVE existing positions
  setSchema: (tables, foreignKeys = []) =>
    set((state) => ({
      tables: tables.map((t) => {
        const existing = state.tables.find((x) => x.id === t.name);
        return {
          id: t.name,
          name: t.name,
          columns: t.columns,
          position: existing
            ? existing.position
            : t.position || { x: 200, y: 200 },
        };
      }),
      foreignKeys,
      selectedTableId: null,
    })),

  // ✅ Persist node drag positions
  setTablesPositions: (changes) =>
    set((state) => ({
      tables: state.tables.map((t) => {
        const change = changes.find((c) => c.id === t.id);
        return change ? { ...t, position: change.position } : t;
      }),
    })),

  addForeignKey: (fk) =>
    set((state) => ({
      foreignKeys: [...state.foreignKeys, fk],
    })),

  setSelectedTable: (id) => set({ selectedTableId: id }),
}));
