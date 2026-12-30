import { useEffect, useRef, useState } from "react";
import "./App.css";
import type { Move, MoveResponse } from "./types/game";
import { createGame, playMove } from "./services/gameServices";
import { verifyHmac } from "./verifyHmac";
import SettingsDialog from "./components/SettingsDialog";

function App() {
  const [revealedResult, setRevealedResult] = useState<MoveResponse | null>(null);
  const [previousHmac, setPreviousHmac] = useState<string | null>(null);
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

      const isValid=verifyHmac(result, currentHmac);
      if (!isValid) {
        console.error("HMAC verification failed!");
        setWinner(null); 

        return;
      }

      setPreviousHmac(currentHmac);
      setRevealedResult(result);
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

      <div className="hmac-panel">
        <div className="hmac-row">
            <span>Current commitment</span>
            <code>{currentHmac ?? "Waiting..."}</code>
        </div>

        {revealedResult && (
            <>
                <div className="hmac-row">
                    <span>Previous commitment</span>
                    <code>{previousHmac}</code>
                </div>

                <div className="hmac-row">
                    <span>Previous reveal</span>
                    <code>{revealedResult.hmac}</code>
                </div>

                <div className="hmac-row">
                    <span>Revealed key</span>
                    <code>{revealedResult.key}</code>
                </div>

                <div className="hmac-row">
                    <span>Nonce</span>
                    <code>{revealedResult.nonce}</code>
                </div>

                <div className="hmac-row">
                    <span>Computer Move</span>
                    <code>{revealedResult.computerMove.name} ID:{revealedResult.computerMove.id}</code>
                </div>

                <div className="hmac-row">
                    <span>Verification</span>
                    <span className="verification">
                        {verifyHmac(revealedResult, previousHmac ?? "") ? "Valid" : "Invalid"}
                    </span>
                </div>
            </>
        )}
      </div>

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