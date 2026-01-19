import requests
import re

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL = "qwen2.5-coder:3b"

def clean_sql(text: str) -> str:
    """
    Remove markdown, code fences, and explanations.
    Return only raw SQL.
    """
    # Remove ```sql and ```
    text = re.sub(r"```sql", "", text, flags=re.IGNORECASE)
    text = re.sub(r"```", "", text)

    # Trim whitespace
    text = text.strip()

    # Optional: stop at first semicolon block
    # (prevents explanations after SQL)
    if ";" in text:
        parts = text.split(";")
        text = ";".join(parts[:-1]) + ";"

    return text.strip()

def run_agent(prompt: str):
    system_prompt = """
You are a PostgreSQL expert.
Return ONLY executable SQL.
Do NOT use markdown.
Do NOT explain.
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL,
            "prompt": system_prompt + "\nUser: " + prompt,
            "stream": False,
        },
        timeout=60,
    )

    raw = response.json()["response"]
    sql = clean_sql(raw)

    return sql
