from sqlalchemy import inspect, text
from db import engine


def normalize_type(sqlalchemy_type: str) -> str:
    t = sqlalchemy_type.upper()
    if "INT" in t:
        return "INT"
    if "CHAR" in t:
        return "VARCHAR"
    if "TEXT" in t:
        return "TEXT"
    if "NUMERIC" in t or "DECIMAL" in t:
        return "NUMERIC"
    if "DATE" in t:
        return "DATE"
    if "BOOL" in t:
        return "BOOLEAN"
    return t


def get_schema():
    inspector = inspect(engine)

    tables = []
    foreign_keys = []

    # ---------------- DB TABLES ----------------
    for table in inspector.get_table_names():
        if table == "__ui_foreign_keys":
            continue

        columns = inspector.get_columns(table)

        tables.append({
            "name": table,
            "columns": [
                {
                    "name": col["name"],
                    "type": normalize_type(str(col["type"]))
                }
                for col in columns
            ]
        })

        # real DB FKs (if any)
        for fk in inspector.get_foreign_keys(table):
            if not fk.get("referred_table"):
                continue

            for local, remote in zip(
                fk["constrained_columns"],
                fk["referred_columns"]
            ):
                foreign_keys.append({
                    "fromTable": table,
                    "fromColumn": local,
                    "toTable": fk["referred_table"],
                    "toColumn": remote,
                })

    # ---------------- UI FKs ----------------
    with engine.begin() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS __ui_foreign_keys (
                id SERIAL PRIMARY KEY,
                from_table TEXT NOT NULL,
                from_column TEXT NOT NULL,
                to_table TEXT NOT NULL,
                to_column TEXT NOT NULL
            )
        """))

        rows = conn.execute(
            text("SELECT from_table, from_column, to_table, to_column FROM __ui_foreign_keys")
        ).fetchall()

        for r in rows:
            foreign_keys.append({
                "fromTable": r.from_table,
                "fromColumn": r.from_column,
                "toTable": r.to_table,
                "toColumn": r.to_column,
            })

    return {
        "tables": tables,
        "foreignKeys": foreign_keys
    }
