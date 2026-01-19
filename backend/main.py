from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text
from typing import List, Optional

from db import engine
from agent import run_agent
from schema import get_schema

# ======================================================
# APP INIT (🔥 MUST BE FIRST)
# ======================================================

app = FastAPI()

# ======================================================
# CORS
# ======================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ======================================================
# AGENT EXECUTION
# ======================================================

class AgentRequest(BaseModel):
    prompt: str

@app.post("/agent/execute")
def execute_agent(req: AgentRequest):
    sql = run_agent(req.prompt)

    try:
        with engine.begin() as conn:
            conn.execute(text(sql))
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "sql": sql
        }

    return {
        "success": True,
        "sql": sql,
        "schema": get_schema()
    }

# ======================================================
# SCHEMA FETCH
# ======================================================

@app.get("/schema")
def read_schema():
    return get_schema()

# ======================================================
# ALTER TABLE
# ======================================================

class ColumnChange(BaseModel):
    old_name: str
    new_name: str
    old_type: str
    new_type: str

class AlterPayload(BaseModel):
    old_table: str
    new_table: Optional[str] = None
    column_changes: List[ColumnChange] = []

@app.post("/schema/alter")
def alter_schema(payload: AlterPayload):
    statements: List[str] = []
    table_name = payload.old_table

    if payload.new_table and payload.new_table != payload.old_table:
        statements.append(
            f'ALTER TABLE "{payload.old_table}" RENAME TO "{payload.new_table}";'
        )
        table_name = payload.new_table

    for col in payload.column_changes:
        if col.old_name != col.new_name:
            statements.append(
                f'ALTER TABLE "{table_name}" '
                f'RENAME COLUMN "{col.old_name}" TO "{col.new_name}";'
            )

        if col.old_type.lower() != col.new_type.lower():
            statements.append(
                f'''
                ALTER TABLE "{table_name}"
                ALTER COLUMN "{col.new_name}"
                TYPE {col.new_type}
                USING "{col.new_name}"::{col.new_type};
                '''
            )

    try:
        with engine.begin() as conn:
            for stmt in statements:
                conn.execute(text(stmt))
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "executed": statements
        }

    return {
        "success": True,
        "schema": get_schema()
    }

# ======================================================
# UI FOREIGN KEY (🔥 METADATA ONLY — SAFE)
# ======================================================

class ForeignKeyPayload(BaseModel):
    fromTable: str
    fromColumn: str
    toTable: str
    toColumn: str

@app.post("/schema/foreign-key")
def save_foreign_key(payload: ForeignKeyPayload):
    try:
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

            conn.execute(text("""
                INSERT INTO __ui_foreign_keys
                (from_table, from_column, to_table, to_column)
                VALUES (:ft, :fc, :tt, :tc)
            """), {
                "ft": payload.fromTable,
                "fc": payload.fromColumn,
                "tt": payload.toTable,
                "tc": payload.toColumn,
            })

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

    return {
        "success": True,
        "schema": get_schema()
    }
