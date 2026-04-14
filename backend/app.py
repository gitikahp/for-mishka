import json
import os
import sqlite3
import uuid
from pathlib import Path

from flask import Flask, g, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_FOLDER = BASE_DIR / "uploads"
UPLOAD_FOLDER.mkdir(exist_ok=True)
DB_PATH = BASE_DIR / "scrapbooks.db"

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp", "svg"}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB
app.config["MAX_CONTENT_LENGTH"] = MAX_CONTENT_LENGTH


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(str(DB_PATH))
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(exception):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(str(DB_PATH))
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS scrapbooks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL DEFAULT 'Untitled Scrapbook',
            occasion TEXT DEFAULT '',
            recipient TEXT DEFAULT '',
            data TEXT NOT NULL DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """
    )
    db.commit()
    db.close()


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/api/scrapbooks", methods=["POST"])
def create_scrapbook():
    body = request.get_json(silent=True) or {}
    scrapbook_id = str(uuid.uuid4())
    title = body.get("title", "Untitled Scrapbook")
    occasion = body.get("occasion", "")
    recipient = body.get("recipient", "")
    data = json.dumps(body.get("data", {}))

    db = get_db()
    db.execute(
        "INSERT INTO scrapbooks (id, title, occasion, recipient, data) VALUES (?, ?, ?, ?, ?)",
        (scrapbook_id, title, occasion, recipient, data),
    )
    db.commit()
    return jsonify({"id": scrapbook_id}), 201


@app.route("/api/scrapbooks/<scrapbook_id>", methods=["GET"])
def get_scrapbook(scrapbook_id: str):
    db = get_db()
    row = db.execute("SELECT * FROM scrapbooks WHERE id = ?", (scrapbook_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Not found"}), 404
    return jsonify(
        {
            "id": row["id"],
            "title": row["title"],
            "occasion": row["occasion"],
            "recipient": row["recipient"],
            "data": json.loads(row["data"]),
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }
    )


@app.route("/api/scrapbooks/<scrapbook_id>", methods=["PUT"])
def update_scrapbook(scrapbook_id: str):
    body = request.get_json(silent=True) or {}
    db = get_db()

    row = db.execute("SELECT id FROM scrapbooks WHERE id = ?", (scrapbook_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Not found"}), 404

    title = body.get("title")
    occasion = body.get("occasion")
    recipient = body.get("recipient")
    data = body.get("data")

    updates = []
    params = []
    if title is not None:
        updates.append("title = ?")
        params.append(title)
    if occasion is not None:
        updates.append("occasion = ?")
        params.append(occasion)
    if recipient is not None:
        updates.append("recipient = ?")
        params.append(recipient)
    if data is not None:
        updates.append("data = ?")
        params.append(json.dumps(data))

    if updates:
        updates.append("updated_at = CURRENT_TIMESTAMP")
        params.append(scrapbook_id)
        db.execute(
            f"UPDATE scrapbooks SET {', '.join(updates)} WHERE id = ?",
            params,
        )
        db.commit()

    return jsonify({"ok": True})


@app.route("/api/scrapbooks", methods=["GET"])
def list_scrapbooks():
    db = get_db()
    rows = db.execute(
        "SELECT id, title, occasion, recipient, created_at, updated_at FROM scrapbooks ORDER BY updated_at DESC"
    ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.route("/api/upload", methods=["POST"])
def upload_image():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    file = request.files["file"]
    if file.filename is None or file.filename == "":
        return jsonify({"error": "No file selected"}), 400
    if not allowed_file(file.filename):
        return jsonify({"error": "File type not allowed"}), 400

    ext = file.filename.rsplit(".", 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    safe_name = secure_filename(filename)
    file.save(str(UPLOAD_FOLDER / safe_name))
    return jsonify({"url": f"/api/images/{safe_name}"}), 201


@app.route("/api/images/<filename>")
def serve_image(filename: str):
    safe = secure_filename(filename)
    return send_from_directory(str(UPLOAD_FOLDER), safe)


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
