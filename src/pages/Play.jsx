import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

function Play() {
  const [searchParams] = useSearchParams();
  const team = searchParams.get("team");
  const roundFromQR = parseInt(searchParams.get("round")) || 1;

  const [players, setPlayers] = useState("");
  const [started, setStarted] = useState(false);

  const [password, setPassword] = useState("");
  const [passwordValid, setPasswordValid] = useState(false);

  const [questionData, setQuestionData] = useState(null);
  const [answer, setAnswer] = useState("");
  const [correct, setCorrect] = useState(null);

  // -----------------------------
  // Start Game (Round 1 Only)
  // -----------------------------
  const handleStart = async () => {
    const res = await fetch("http://127.0.0.1:5000/api/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team, players }),
    });

    if (res.ok) {
      setStarted(true);
      fetchQuestion();
    } else {
      alert("Failed to start game");
    }
  };

  // -----------------------------
  // Fetch Question
  // -----------------------------
  const fetchQuestion = async () => {
    const res = await fetch(
      `http://127.0.0.1:5000/api/question?team=${team}&round=${roundFromQR}`
    );

    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.error);
      return;
    }

    const data = await res.json();
    setQuestionData(data);
  };

  // -----------------------------
  // Validate Password (Round >1)
  // -----------------------------
  const handlePasswordSubmit = async () => {
    const res = await fetch(
      "http://127.0.0.1:5000/api/validate-password",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          team,
          round: roundFromQR,
          password,
        }),
      }
    );

    const data = await res.json();

    if (data.valid) {
      setPasswordValid(true);
      fetchQuestion();
    } else {
      setPassword("");
      alert("Incorrect password");
    }
  };

  // -----------------------------
  // Submit Answer
  // -----------------------------
  const handleAnswerSubmit = async () => {
    const res = await fetch(
      "http://127.0.0.1:5000/api/answer",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team, answer }),
      }
    );

    const data = await res.json();

    if (data.correct) {
      setCorrect(true);
    } else {
      setCorrect(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        <h1 style={styles.title}>Treasure Hunt</h1>
        <h3 style={styles.team}>Team: {team}</h3>

        {/* ROUND 1 START SCREEN */}
        {roundFromQR === 1 && !started && (
          <div style={styles.card}>
            <h2>Start Game</h2>
            <input
              type="text"
              placeholder="Enter player names"
              value={players}
              onChange={(e) => setPlayers(e.target.value)}
              style={styles.input}
            />
            <button onClick={handleStart} style={styles.button}>
              Start
            </button>
          </div>
        )}

        {/* PASSWORD SCREEN */}
        {roundFromQR > 1 && !passwordValid && (
          <div style={styles.card}>
            <h2>Unlock Round {roundFromQR}</h2>
            <input
              type="text"
              value={password}
              placeholder="Enter password"
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
            <button onClick={handlePasswordSubmit} style={styles.button}>
              Unlock
            </button>
          </div>
        )}

        {/* QUESTION SCREEN */}
        {((roundFromQR === 1 && started) || passwordValid) &&
          questionData && (
            <div style={styles.card}>
              <h2>Round {questionData.round}</h2>
              <p style={styles.question}>{questionData.question}</p>

              <input
                type="text"
                value={answer}
                placeholder="Enter answer"
                onChange={(e) => setAnswer(e.target.value)}
                style={styles.input}
              />

              <button onClick={handleAnswerSubmit} style={styles.button}>
                Submit
              </button>

              {correct === true && (
                <div style={styles.success}>
                  ✅ Correct!
                  <div style={styles.hintBox}>
                    <strong>Next Clue:</strong>
                    <p>{questionData.hint}</p>
                  </div>
                </div>
              )}

              {correct === false && (
                <div style={styles.error}>
                  ❌ Wrong answer. Try again.
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a, #020617)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  wrapper: {
    width: "100%",
    maxWidth: "500px",
    textAlign: "center",
    color: "white",
  },
  title: { marginBottom: "5px" },
  team: { marginBottom: "20px", color: "#38bdf8" },
  card: {
    background: "rgba(255,255,255,0.05)",
    padding: "25px",
    borderRadius: "12px",
    marginTop: "20px",
  },
  question: { marginBottom: "15px" },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "none",
  },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#22c55e",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    color: "white",
    fontWeight: "bold",
  },
  success: { marginTop: "15px", color: "#22c55e" },
  error: { marginTop: "15px", color: "#ef4444" },
  hintBox: {
    marginTop: "10px",
    padding: "10px",
    backgroundColor: "rgba(34,197,94,0.1)",
    borderRadius: "6px",
  },
};

export default Play;