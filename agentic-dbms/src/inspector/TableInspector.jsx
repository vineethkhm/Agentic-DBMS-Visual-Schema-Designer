import { useEffect, useState } from "react";

function TableInspector({ table, onSave }) {
  if (!table || !table.columns) return null;

  const [name, setName] = useState(table.name);
  const [columns, setColumns] = useState([]);

  // Reset when table changes
  useEffect(() => {
    setName(table.name);
    setColumns(table.columns.map((c) => ({ ...c })));
  }, [table]);

  const updateColumn = (i, key, value) => {
    const copy = [...columns];
    copy[i] = { ...copy[i], [key]: value };
    setColumns(copy);
  };

  const handleSave = () => {
    const column_changes = table.columns.map((oldCol, i) => ({
      old_name: oldCol.name,
      new_name: columns[i].name,
      old_type: oldCol.type,
      new_type: columns[i].type,
    }));

    onSave({
      old_table: table.name,
      new_table: name,
      column_changes,
    });
  };

  return (
    <div
      style={{
        width: 300,
        background: "#0b0b0c",
        borderLeft: "1px solid #2a2a2e",
        padding: 12,
      }}
    >
      <h3>Table Inspector</h3>

      <label>Table Name</label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: "100%", marginBottom: 12 }}
      />

      {columns.map((col, i) => (
        <div key={i} style={{ marginBottom: 8 }}>
          <input
            value={col.name}
            onChange={(e) => updateColumn(i, "name", e.target.value)}
            style={{ width: "60%" }}
          />
          <select
            value={col.type}
            onChange={(e) => updateColumn(i, "type", e.target.value)}
            style={{ width: "38%", marginLeft: 4 }}
          >
            <option value="INT">INT</option>
            <option value="BIGINT">BIGINT</option>
            <option value="VARCHAR">VARCHAR</option>
            <option value="TEXT">TEXT</option>
            <option value="NUMERIC">NUMERIC</option>
            <option value="DATE">DATE</option>
            <option value="BOOLEAN">BOOLEAN</option>
          </select>
        </div>
      ))}

      <button
        onClick={handleSave}
        style={{
          marginTop: 12,
          width: "100%",
          padding: 6,
          background: "#180cf9",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        Save Changes
      </button>
    </div>
  );
}

export default TableInspector;