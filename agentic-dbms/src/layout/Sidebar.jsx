import { useSchemaStore } from "../state/schemaStore";

function Sidebar() {
  const tables = useSchemaStore((s) => s.tables);

  return (
    <div
      style={{
        width: "260px",
        background: "#121214",
        borderRight: "1px solid #2a2a2e",
        padding: "12px",
      }}
    >
      <h3 style={{ margin: "0 0 12px 0" }}>EXPLORER</h3>

      <div style={{ fontSize: 13, color: "#9a9a9a" }}>TABLES</div>

      <ul style={{ listStyle: "none", padding: 0, marginTop: 8 }}>
        {tables.map((t) => (
          <li
            key={t.id}
            style={{
              padding: "6px 8px",
              borderRadius: 4,
            }}
          >
            {t.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;
