from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

from game_content import TEAM_ROUNDS

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "game.db")


# --------------------------------------------------
# Database Setup
# --------------------------------------------------

def init_db():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    # Teams table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS teams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            players TEXT,
            current_round INTEGER DEFAULT 1
        )
    """)

    # Unified team_rounds table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS team_rounds (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            team_name TEXT,
            round_number INTEGER,
            question TEXT,
            answer TEXT,
            hint TEXT,
            password TEXT
        )
    """)

    conn.commit()
    conn.close()


def seed_team_rounds():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    for row in TEAM_ROUNDS:
        cursor.execute("""
            INSERT OR IGNORE INTO team_rounds
            (team_name, round_number, question, answer, hint, password)
            VALUES (?, ?, ?, ?, ?, ?)
        """, row)

    conn.commit()
    conn.close()


# --------------------------------------------------
# API Routes
# --------------------------------------------------

@app.route("/api/start", methods=["POST"])
def start_game():
    data = request.json
    team = data.get("team")
    players = data.get("players")

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT OR IGNORE INTO teams (name, players, current_round)
        VALUES (?, ?, 1)
    """, (team, players))

    conn.commit()
    conn.close()

    return jsonify({"message": "Team registered"})


@app.route("/api/teams", methods=["GET"])
def get_teams():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    cursor.execute("SELECT name, players, current_round FROM teams")
    rows = cursor.fetchall()
    conn.close()

    teams = [
        {"name": row[0], "players": row[1], "current_round": row[2]}
        for row in rows
    ]

    return jsonify(teams)


@app.route("/api/validate-password", methods=["POST"])
def validate_password():
    data = request.json
    team = data.get("team")
    round_number = data.get("round")
    password = data.get("password")

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT password FROM team_rounds
        WHERE team_name = ? AND round_number = ?
    """, (team, round_number))

    row = cursor.fetchone()
    conn.close()

    if row and row[0] == password:
        return jsonify({"valid": True})

    return jsonify({"valid": False})


@app.route("/api/question", methods=["GET"])
def get_question():
    team = request.args.get("team")
    qr_round = int(request.args.get("round"))

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    cursor.execute("SELECT current_round FROM teams WHERE name = ?", (team,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Team not started"}), 404

    current_round = row[0]

    if qr_round != current_round:
        conn.close()
        return jsonify({"error": "Invalid round access"}), 403

    cursor.execute("""
        SELECT question, hint FROM team_rounds
        WHERE team_name = ? AND round_number = ?
    """, (team, qr_round))

    data = cursor.fetchone()
    conn.close()

    if not data:
        return jsonify({"error": "Question not found"}), 404

    return jsonify({
        "round": qr_round,
        "question": data[0],
        "hint": data[1]
    })


@app.route("/api/answer", methods=["POST"])
def check_answer():
    data = request.json
    team = data.get("team")
    answer = data.get("answer")

    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()

    cursor.execute("SELECT current_round FROM teams WHERE name = ?", (team,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Team not found"}), 404

    current_round = row[0]

    cursor.execute("""
        SELECT answer FROM team_rounds
        WHERE team_name = ? AND round_number = ?
    """, (team, current_round))

    correct_row = cursor.fetchone()

    if correct_row and answer.lower() == correct_row[0].lower():
        cursor.execute("""
            UPDATE teams
            SET current_round = current_round + 1
            WHERE name = ?
        """, (team,))
        conn.commit()
        conn.close()
        return jsonify({"correct": True})

    conn.close()
    return jsonify({"correct": False})


@app.route("/api/reset", methods=["POST"])
def reset_game():
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM teams")
    conn.commit()
    conn.close()

    return jsonify({"message": "Game reset"})


# --------------------------------------------------

if __name__ == "__main__":
    init_db()
    seed_team_rounds()
    app.run(debug=True)