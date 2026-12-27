// Required attribution for OpenStreetMap / OpenMapTiles / OpenFreeMap.
// Always visible while the world is showing map-derived data.
export function Attribution() {
  return (
    <div
      style={{
        position: 'absolute',
        right: 6,
        bottom: 2,
        fontSize: 10,
        lineHeight: 1.3,
        color: '#2b1a10',
        background: 'rgba(255,246,220,0.75)',
        padding: '1px 6px',
        borderRadius: 6,
        pointerEvents: 'auto',
      }}
    >
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        © OpenStreetMap
      </a>{' '}
      contributors ·{' '}
      <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">
        OpenMapTiles
      </a>{' '}
      ·{' '}
      <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
        OpenFreeMap
      </a>
    </div>
  );
}
