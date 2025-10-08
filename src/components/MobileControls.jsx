export default function MobileControls ({ movePlayer }) {
  return (
    <div
      className='mobile-controls'
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginTop: '10px'
      }}
    >
      <button onClick={() => movePlayer(0, -1)}>⬆️</button>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          marginTop: '5px'
        }}
      >
        <button onClick={() => movePlayer(-1, 0)}>⬅️</button>
        <button onClick={() => movePlayer(1, 0)}>➡️</button>
      </div>
      <button onClick={() => movePlayer(0, 1)} style={{ marginTop: '5px' }}>
        ⬇️
      </button>
    </div>
  )
}
