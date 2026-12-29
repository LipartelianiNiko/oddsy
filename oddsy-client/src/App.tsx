import { useEffect, useRef, useState } from "react";
import "./App.css";
import type { Move } from "./types/game";
import { createGame, playMove } from "./services/gameServices";
import { verifyHmac } from "./verifyHmac";
import SettingsDialog from "./components/SettingsDialog";

function App() {
  const playingRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [moves, setMoves] = useState<Move[]>([]);
  const [gameId, setGameId] = useState<string | null>(null);
  const [currentHmac, setCurrentHmac] = useState<string | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [score, setScore] = useState({
    user: 0,
    computer: 0,
    draws: 0,
  });

  useEffect(() => {
    let ignore = false;

    createGame()
      .then((data) => {
        if (ignore) return;
        setMoves(data.moves);
        setGameId(data.gameId);
        console.log("game id:"+data.gameId)
        setCurrentHmac(data.hmac);
        console.log("current HMAC:"+data.hmac)
      })
      .catch((error) => {
        console.error("Failed to create game:", error);
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleMoveClick(moveId: string) {
    if (playingRef.current || !gameId || !currentHmac) return;

    playingRef.current = true;
    setIsPlaying(true);

    try {
      const result = await playMove(gameId, moveId);

      if (!verifyHmac(result, currentHmac)) {
        console.error("HMAC verification failed!");
        return;
      }

      setCurrentHmac(result.nextHmac);
      console.log("new HMAC:"+ currentHmac)
      setWinner(result.winner);
      setScore((prev) => ({
        user: prev.user + (result.winner === "User" ? 1 : 0),
        computer: prev.computer + (result.winner === "Computer" ? 1 : 0),
        draws: prev.draws + (result.winner === "Draw" ? 1 : 0),
      }));
    } catch (error) {
      console.error("Failed to play move:", error);
    } finally {
      playingRef.current = false;
      setIsPlaying(false);
    }
  }

  return (
    <main className="app">
      <header className="header">
        <h1>ODDSY</h1>
        <p>A game of chance and strategy.</p>
      </header>

      <section className="score">
        <h2>Score</h2>

        <div>
          <span>You: <strong>{score.user}</strong></span>
          <span>Computer: <strong>{score.computer}</strong></span>
          <span>Draws: <strong>{score.draws}</strong></span>
        </div>
      </section>

      {winner && (
        <div className="result">
          {winner === "User"
            ? "You win!"
            : winner === "Computer"
              ? "Computer wins!"
              : "Draw!"}
        </div>
      )}

      <section className="game">
        <h2>Available moves</h2>

        <div className="moves">
          {moves.map((move) => (
            <button
              key={move.id}
              className="move-button"
              onClick={() => handleMoveClick(move.id)}
              disabled={!gameId || !currentHmac || isPlaying}
            >
              {move.name}
            </button>
          ))}
        </div>
      </section>

      <button onClick={() => setSettingsOpen(true)} disabled={isPlaying}>
        Settings
      </button>

      {settingsOpen && gameId && (
        <SettingsDialog
          gameId={gameId}
          moves={moves}
          onClose={() => setSettingsOpen(false)}
          onSave={setMoves}
          onHmacChange={setCurrentHmac}
        />
      )}
    </main>
  );
}

export default App;