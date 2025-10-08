export default function Instructions({ onClose }) {
  return (
    <div className="instructions">
      <h2>📜 How to Play</h2>
      <ul>
        <li>🎮 <strong>Move:</strong> Use <kbd>Arrow Keys</kbd> or swipe on mobile D-pad.</li>
        <li>💎 <strong>Collect Items:</strong> Walk over them to gain points.</li>
        <li>⚔️ <strong>Enemies:</strong> Avoid or defeat them — they reduce your health.</li>
        <li>👑 <strong>Boss:</strong> Reach and defeat the boss to win the dungeon.</li>
        <li>🪜 <strong>Ladders:</strong> Climb to reach new levels or escape danger.</li>
      </ul>
      <p>Stay alive, score high, and conquer the dungeon!</p>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
