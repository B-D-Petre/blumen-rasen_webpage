import json
import os
from flask import (
    Flask, render_template, jsonify, request
)

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "content.json")


# ── Helpers ───────────────────────────────────────────────────────────────────
def load_content():
    with open(DATA_FILE, encoding="utf-8") as f:
        return json.load(f)


# ── Public routes ─────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/content")
def get_content():
    """Return the full site content JSON used by the front-end SPA."""
    return jsonify(load_content())


@app.route("/api/contact", methods=["POST"])
def contact():
    """Handle contact form submissions."""
    data = request.get_json(silent=True) or {}
    required = ["nombre", "email", "mensaje"]
    if not all(data.get(field) for field in required):
        return jsonify({"ok": False, "message": "Por favor completa todos los campos requeridos."}), 400

    # TODO: integrate email / CRM sending here
    print(f"[CONTACTO] De: {data.get('nombre')} <{data.get('email')}> | "
          f"Servicio: {data.get('servicio', 'N/A')} | Mensaje: {data.get('mensaje')}")

    return jsonify({"ok": True, "message": "¡Mensaje recibido! Te contactaremos pronto."})

if __name__ == "__main__":
    app.run(debug=True)
