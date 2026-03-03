import json
import os
from functools import wraps
from flask import (
    Flask, render_template, jsonify, request,
    session, redirect, url_for, flash
)
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)

# ── Secret key (change before deploying to production) ────────────────────────
app.secret_key = "verde-flor-secret-key-CHANGE-IN-PRODUCTION"

# ── Admin credentials (change before deploying to production) ─────────────────
ADMIN_USERNAME     = "admin"
ADMIN_PASSWORD_HASH = generate_password_hash("floradmin2026")

DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "content.json")


# ── Helpers ───────────────────────────────────────────────────────────────────
def load_content():
    with open(DATA_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_content(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("admin_logged_in"):
            return redirect(url_for("admin_login"))
        return f(*args, **kwargs)
    return decorated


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


# ── Admin routes ──────────────────────────────────────────────────────────────
@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    if session.get("admin_logged_in"):
        return redirect(url_for("admin_dashboard"))

    error = None
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        if username == ADMIN_USERNAME and check_password_hash(ADMIN_PASSWORD_HASH, password):
            session["admin_logged_in"] = True
            return redirect(url_for("admin_dashboard"))
        error = "Usuario o contraseña incorrectos."

    return render_template("admin/login.html", error=error)


@app.route("/admin/logout")
def admin_logout():
    session.clear()
    return redirect(url_for("admin_login"))


@app.route("/admin")
@login_required
def admin_dashboard():
    return render_template("admin/dashboard.html")


@app.route("/admin/api/content")
@login_required
def admin_get_content():
    """Return full content for the admin editor."""
    return jsonify(load_content())


@app.route("/admin/api/save", methods=["POST"])
@login_required
def admin_save_section():
    """
    Update a specific section of content.json.
    Body: { "path": ["pages", "inicio"], "data": { ...updated section... } }
    """
    payload = request.get_json(silent=True)
    if not payload or "path" not in payload or "data" not in payload:
        return jsonify({"ok": False, "message": "Datos inválidos."}), 400

    path = payload["path"]   # e.g. ["pages", "inicio"]
    data = payload["data"]

    try:
        content = load_content()
        node = content
        for key in path[:-1]:
            node = node[key]
        node[path[-1]] = data
        save_content(content)
        return jsonify({"ok": True, "message": "Cambios guardados correctamente."})
    except (KeyError, TypeError) as e:
        return jsonify({"ok": False, "message": f"Error al guardar: {e}"}), 500


if __name__ == "__main__":
    app.run(debug=True)
