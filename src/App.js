import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const API = "https://nhl-shot-predictor.onrender.com";
const neonGreen = "#39FF14";
const neonBlue = "#00D4FF";
const card = "#0d1f35";
const border = "#1a3a5c";

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [player, setPlayer] = useState(null);
  const [opponent, setOpponent] = useState(null);
  const [isHome, setIsHome] = useState(true);
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [teams, setTeams] = useState([]);
  const [showTeams, setShowTeams] = useState(false);

  useEffect(() => {
    axios.get(`${API}/teams`).then(res => setTeams(res.data));
  }, []);

  const searchPlayers = async (q) => {
    setQuery(q);
    if (q.length < 2) return setSuggestions([]);
    try {
      const res = await axios.get(`${API}/search/${q}`);
      setSuggestions(res.data || []);
    } catch (e) {
      console.error(e);
      setSuggestions([]);
    }
  };

  const selectPlayer = (p) => {
    setPlayer(p);
    setQuery(p.name);
    setSuggestions([]);
  };

  const selectTeam = (t) => {
    setOpponent(t);
    setShowTeams(false);
  };

  const predict = async () => {
    if (!player || !opponent) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/predict`, {
        player_id: player.id,
        opponent_abbrev: opponent.abbrev,
        home_road_flag: isHome ? "H" : "R",
      });
      setPrediction(res.data.predicted_shots);
      const hist = await axios.get(`${API}/history/${player.id}`);
      setHistory(hist.data.games);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      color: "white",
      fontFamily: "monospace",
      padding: "40px 20px",
      background: "radial-gradient(ellipse at 50% 30%, #0a1628 0%, #050d1a 60%, #000 100%)",
      position: "relative"
    }}>

      {/* Hockey rink background */}
      <div style={{
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
        zIndex: 0, opacity: 0.07, pointerEvents: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'%3E%3Crect width='800' height='400' fill='none' stroke='%2300D4FF' stroke-width='3' rx='60'/%3E%3Ccircle cx='400' cy='200' r='60' fill='none' stroke='%2300D4FF' stroke-width='2'/%3E%3Cline x1='400' y1='0' x2='400' y2='400' stroke='%2300D4FF' stroke-width='1'/%3E%3Ccircle cx='400' cy='200' r='6' fill='%2300D4FF'/%3E%3Ccircle cx='160' cy='130' r='20' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3Ccircle cx='160' cy='270' r='20' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3Ccircle cx='640' cy='130' r='20' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3Ccircle cx='640' cy='270' r='20' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3Crect x='3' y='150' width='60' height='100' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3Crect x='737' y='150' width='60' height='100' fill='none' stroke='%2300D4FF' stroke-width='1.5'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}/>

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, color: neonBlue, letterSpacing: 4, margin: 0 }}>🏒 NHL SHOT PREDICTOR</h1>
          <p style={{ color: "#4a7fa5", marginTop: 8 }}>Machine learning predictions for shots on goal</p>
        </div>

        <div style={{ maxWidth: 600, margin: "0 auto 40px" }}>

          {/* Player search */}
          <div style={{ position: "relative", marginBottom: 12 }}>
            <input
              value={query}
              onChange={(e) => searchPlayers(e.target.value)}
              placeholder="Search player..."
              style={{
                width: "100%", padding: "14px 20px", fontSize: 16,
                background: card, border: `1px solid ${border}`,
                color: "white", borderRadius: 8, outline: "none",
                boxSizing: "border-box"
              }}
            />
            {suggestions.length > 0 && (
              <div style={{
                position: "absolute", top: "100%", left: 0, right: 0,
                background: card, border: `1px solid ${border}`,
                borderRadius: 8, zIndex: 10, marginTop: 4
              }}>
                {suggestions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => selectPlayer(s)}
                    style={{
                      padding: "12px 20px", cursor: "pointer",
                      borderBottom: `1px solid ${border}`,
                      display: "flex", alignItems: "center", gap: 12
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#112240"}
                    onMouseLeave={(e) => e.currentTarget.style.background = card}
                  >
                    <img src={s.headshot} alt={s.name} style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }} />
                    <div>
                      <div style={{ fontWeight: "bold" }}>{s.name}</div>
                      <div style={{ fontSize: 12, color: "#4a7fa5" }}>{s.team} · {s.position}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Team dropdown + Home/Away */}
          <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1, position: "relative" }}>
              <div
                onClick={() => setShowTeams(!showTeams)}
                style={{
                  padding: "14px 20px", fontSize: 16,
                  background: card, border: `1px solid ${border}`,
                  color: opponent ? "white" : "#4a7fa5",
                  borderRadius: 8, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 10
                }}
              >
                {opponent ? (
                  <>
                    <img src={opponent.logo} alt={opponent.name} style={{ width: 24, height: 24, objectFit: "contain" }} />
                    <span>{opponent.name}</span>
                  </>
                ) : (
                  <span>Select opponent team...</span>
                )}
              </div>

              {showTeams && (
                <div style={{
                  position: "absolute", top: "100%", left: 0, right: 0,
                  background: card, border: `1px solid ${border}`,
                  borderRadius: 8, zIndex: 10, marginTop: 4,
                  maxHeight: 300, overflowY: "auto"
                }}>
                  {teams.map((t) => (
                    <div
                      key={t.abbrev}
                      onClick={() => selectTeam(t)}
                      style={{
                        padding: "10px 20px", cursor: "pointer",
                        borderBottom: `1px solid ${border}`,
                        display: "flex", alignItems: "center", gap: 12
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#112240"}
                      onMouseLeave={(e) => e.currentTarget.style.background = card}
                    >
                      <img src={t.logo} alt={t.name} style={{ width: 28, height: 28, objectFit: "contain" }} />
                      <div>
                        <div style={{ fontWeight: "bold", fontSize: 14 }}>{t.name}</div>
                        <div style={{ fontSize: 11, color: "#4a7fa5" }}>{t.abbrev}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsHome(!isHome)}
              style={{
                padding: "14px 24px", fontSize: 14, fontFamily: "monospace",
                background: isHome ? neonGreen : "#1a3a5c",
                color: isHome ? "black" : "white",
                border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold"
              }}
            >
              {isHome ? "🏠 HOME" : "✈️ AWAY"}
            </button>
          </div>

          <button
            onClick={predict}
            disabled={loading}
            style={{
              width: "100%", padding: "16px",
              fontSize: 16, fontFamily: "monospace", fontWeight: "bold",
              background: neonBlue, color: "black",
              border: "none", borderRadius: 8, cursor: "pointer",
              letterSpacing: 2
            }}
          >
            {loading ? "PREDICTING..." : "PREDICT SHOTS →"}
          </button>
        </div>

        {/* Player Card + Prediction */}
        {player && prediction !== null && (
          <div style={{
            maxWidth: 600, margin: "0 auto 40px",
            background: card, borderRadius: 12, padding: 32,
            border: `1px solid ${border}`,
            boxShadow: `0 0 40px rgba(0, 212, 255, 0.1)`
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
              <img
                src={player.headshot}
                alt={player.name}
                style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: `2px solid ${neonBlue}` }}
              />
              <div>
                <div style={{ fontSize: 22, fontWeight: "bold" }}>{player.name}</div>
                <div style={{ color: "#4a7fa5", marginTop: 4 }}>{player.team} · {player.position}</div>
              </div>
            </div>

            <div style={{
              textAlign: "center", padding: "24px 0",
              borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}`,
              marginBottom: 24
            }}>
              <div style={{ color: "#4a7fa5", fontSize: 12, letterSpacing: 2, marginBottom: 8 }}>PREDICTED SHOTS ON GOAL</div>
              <div style={{ fontSize: 72, fontWeight: "bold", color: neonGreen, lineHeight: 1 }}>{prediction}</div>
              {opponent && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 8 }}>
                  <img src={opponent.logo} alt={opponent.name} style={{ width: 24, height: 24, objectFit: "contain" }} />
                  <span style={{ color: "#4a7fa5", fontSize: 12 }}>vs {opponent.name} · {isHome ? "Home" : "Away"}</span>
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div>
                <div style={{ color: "#4a7fa5", fontSize: 12, letterSpacing: 2, marginBottom: 16 }}>LAST {history.length} GAMES</div>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={history}>
                    <XAxis dataKey="date" hide />
                    <YAxis hide domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 8 }}
                      labelStyle={{ color: "#4a7fa5" }}
                    />
                    <Bar dataKey="shots" radius={[4, 4, 0, 0]}>
                      {history.map((_, i) => (
                        <Cell key={i} fill={neonBlue} opacity={0.6 + (i / history.length) * 0.4} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}