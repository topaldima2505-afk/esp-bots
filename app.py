
from flask import Flask, request, jsonify, send_from_directory
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "orders.db"

app = Flask(__name__)

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product TEXT NOT NULL,
            username TEXT NOT NULL,
            status TEXT DEFAULT 'Ожидает'
        )
    """)
    conn.commit()
    conn.close()

@app.route("/")
def home():
    return send_from_directory(str(BASE_DIR), "index.html")

@app.route("/<path:filename>")
def files(filename):
    return send_from_directory(str(BASE_DIR), filename)

@app.route("/api/order", methods=["POST"])
def create_order():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Нет данных"}), 400

    product = data.get("product", "").strip()
    username = data.get("username", "").strip()

    if not product or not username:
        return jsonify({"error": "Заполни все поля"}), 400

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.execute(
        "INSERT INTO orders (product, username) VALUES (?, ?)",
        (product, username)
    )

    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "order_id": order_id,
        "status": "Ожидает"
    })

if __name__ == "__main__":
    init_db()
    print("ESP BOTS SERVER ЗАПУЩЕН!")
    app.run(debug=True)
