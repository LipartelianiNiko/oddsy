import { useState } from "react";
import type { Move, MovesResponse } from "../types/game";
import { addMoves, deleteMoves, renameMove, rearrangeMoves } from "../services/gameServices";
import "./SettingsDialog.css";

type SettingsDialogProps = {
    gameId: string;
    moves: Move[];
    onClose: () => void;
    onSave: (moves: Move[]) => void;
    onHmacChange: (hmac: string) => void;
};

function SettingsDialog({ gameId, moves, onClose, onSave, onHmacChange }: SettingsDialogProps) {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [error, setError] = useState("");

    //sends change to backend and gives new list to parent
    async function update(request: Promise<Move[]>) {
        setError("");
        try {
            onSave(await request);
        } catch (err) {
            console.error(err);
            setError("Something went wrong. Please try again.");
        }
    }

    //add and delete make the computer pick again,so the hmac changes
    async function withNewHmac(request: Promise<MovesResponse>) {
        const data = await request;
        onHmacChange(data.hmac);
        console.log("new Hmac: "+data.hmac)
        return data.moves;
    }

    function handleRename(move: Move, newName: string) {
        setEditingId(null);
        const name = newName.trim();
        if (name && name !== move.name) update(renameMove(gameId, move.id, name));
    }

    function toggleSelected(id: string) {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    }

    async function handleDelete() {
        const [first, second] = selectedIds;
        await update(withNewHmac(deleteMoves(gameId, first, second)));
        setSelectedIds([]);
    }

    function handleDrop(targetIndex: number) {
        if (draggedIndex === null || draggedIndex === targetIndex) return;

        const ids = moves.map(m => m.id);
        const [draggedId] = ids.splice(draggedIndex, 1);
        ids.splice(targetIndex, 0, draggedId);
        update(rearrangeMoves(gameId, ids));
    }

    function beats(index: number) {
        const half = (moves.length - 1) / 2;
        const names = [];
        for (let i = 1; i <= half; i++) {
            names.push(moves[(index - i + moves.length) % moves.length].name);
        }
        return names.join(", ");
    }

    return (
        <div className="dialog-overlay" onClick={onClose}>
            <div className="settings-dialog" onClick={e => e.stopPropagation()}>
                <div className="dialog-header">
                    <div>
                        <h2>Game settings</h2>
                        <p>Changes are saved automatically</p>
                    </div>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>

                <div className="settings-content">
                    <div className="moves-heading">
                        <h3>Moves ({moves.length})</h3>
                        <span>Drag to reorder</span>
                    </div>

                    <div className="settings-moves">
                        {moves.map((move, index) => (
                            <div
                                className="settings-move"
                                key={move.id}
                                draggable={editingId !== move.id}
                                onDragStart={() => setDraggedIndex(index)}
                                onDragOver={e => e.preventDefault()}
                                onDrop={() => handleDrop(index)}
                                onDragEnd={() => setDraggedIndex(null)}
                            >
                                <span className="drag-handle">⠿</span>

                                <div className="move-info">
                                    {editingId === move.id ? (
                                        <input
                                            autoFocus
                                            defaultValue={move.name}
                                            onBlur={e => handleRename(move, e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === "Enter") e.currentTarget.blur();
                                            }}
                                        />
                                    ) : (
                                        <span className="move-name">{move.name}</span>
                                    )}
                                    <small className="beats" > Beats: {beats(index)}</small>
                                </div>

                                <div className="move-actions">
                                    <button title="Rename" onClick={() => setEditingId(move.id)}>✎</button>
                                    <button
                                        title="Select for deletion"
                                        className={selectedIds.includes(move.id) ? "selected" : ""}
                                        disabled={
                                            moves.length < 5 ||
                                            (selectedIds.length === 2 && !selectedIds.includes(move.id))
                                        }
                                        onClick={() => toggleSelected(move.id)}
                                    >×</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {error && <p className="error">{error}</p>}

                    {selectedIds.length > 0 && (
                        <button className="delete-button" disabled={selectedIds.length !== 2} onClick={handleDelete}>
                            Delete selected ({selectedIds.length}/2)
                        </button>
                    )}

                    <button className="add-moves-button" onClick={() => update(withNewHmac(addMoves(gameId)))}>
                        + Add two moves
                    </button>
                </div>

                <div className="dialog-footer">
                    <button className="save-button" onClick={onClose}>Done</button>
                </div>
            </div>
        </div>
    );
}

export default SettingsDialog;