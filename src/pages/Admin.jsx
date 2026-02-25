import { useEffect, useState } from "react";

function Admin() {
  const [teams, setTeams] = useState([]);

  const fetchTeams = async () => {
    const res = await fetch("http://127.0.0.1:5000/api/teams");
    const data = await res.json();
    setTeams(data);
  };

  useEffect(() => {
    fetchTeams();
    const interval = setInterval(fetchTeams, 3000);
    return () => clearInterval(interval);
  }, []);

  const isCompleted = (teamRound, roundNumber) => {
    return teamRound > roundNumber;
  };

  const handleRestart = async () => {
    await fetch("http://127.0.0.1:5000/api/reset", {
      method: "POST",
    });
    fetchTeams();
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          🎯 TREASURE HUNT CONTROL CENTER
        </h1>

        <button style={styles.restartButton} onClick={handleRestart}>
          🔁 Restart Game
        </button>
      </div>

      {teams.length === 0 ? (
        <div style={styles.emptyState}>
          🚫 No teams have started yet.
        </div>
      ) : (
        <div style={styles.grid}>
          {teams.map((team, index) => (
            <div key={index} style={styles.card}>
              <h2 style={styles.teamName}>{team.name}</h2>
              <div style={styles.players}>{team.players}</div>

              <div style={styles.roundRow}>
                {[1, 2, 3, 4].map((round) => (
                  <div key={round} style={styles.roundBlock}>
                    <span style={styles.roundLabel}>
                      R{round}
                    </span>

                    {isCompleted(team.current_round, round) ? (
                      <span style={styles.check}>✔</span>
                    ) : (
                      <span style={styles.pending}>●</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a, #020617)",
    padding: "40px",
    fontFamily: "'Orbitron', sans-serif",
    color: "white",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "40px",
  },
  title: {
    fontSize: "28px",
    letterSpacing: "2px",
  },
  restartButton: {
    padding: "10px 20px",
    backgroundColor: "#ef4444",
    border: "none",
    borderRadius: "6px",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  emptyState: {
    textAlign: "center",
    marginTop: "80px",
    fontSize: "18px",
    color: "#64748b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 0 20px rgba(0,255,150,0.08)",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  teamName: {
    marginBottom: "8px",
    fontSize: "20px",
    textAlign: "center",
    color: "#38bdf8",
  },
  players: {
    textAlign: "center",
    fontSize: "12px",
    color: "#94a3b8",
    marginBottom: "15px",
  },
  roundRow: {
    display: "flex",
    justifyContent: "space-between",
  },
  roundBlock: {
    textAlign: "center",
  },
  roundLabel: {
    display: "block",
    fontSize: "12px",
    marginBottom: "6px",
    color: "#94a3b8",
  },
  check: {
    color: "#22c55e",
    fontSize: "22px",
  },
  pending: {
    color: "#334155",
    fontSize: "22px",
  },
};

export default Admin;