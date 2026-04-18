# This is the Flask app, moved for Vercel compatibility
import json
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import (
    Flask, render_template, jsonify, request
)
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), "../data", "content.json")

SMTP_EMAIL    = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
NOTIFY_EMAIL  = os.getenv("NOTIFY_EMAIL")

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

    # Send email notification
    try:
        msg = MIMEMultipart()
        msg["From"]    = SMTP_EMAIL
        msg["To"]      = NOTIFY_EMAIL
        msg["Subject"] = f"Nuevo contacto web: {data.get('nombre')}"
        msg["Reply-To"] = data.get("email")

        body = (
            f"Nombre: {data.get('nombre')}\n"
            f"Email: {data.get('email')}\n"
            f"Teléfono: {data.get('telefono', 'No proporcionado')}\n"
            f"Servicio: {data.get('servicio', 'No especificado')}\n"
            f"\nMensaje:\n{data.get('mensaje')}\n"
        )
        msg.attach(MIMEText(body, "plain", "utf-8"))

        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.send_message(msg)

        print("[CONTACTO] Email enviado correctamente")
    except Exception as e:
        print(f"[CONTACTO] Error enviando email: {e}")

    return jsonify({"ok": True, "message": "¡Mensaje recibido! Te contactaremos pronto."})

if __name__ == "__main__":
    app.run(debug=True)
