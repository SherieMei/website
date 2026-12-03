const lanterns = [
  [6, 24, .65], [17, 77, .49], [30, 13, .43], [42, 49, .39],
  [54, 19, .62], [68, 70, .46], [76, 25, .85], [91, 58, .72],
  [4, 91, .42], [39, 89, .51], [82, 88, .39], [95, 15, .45]
];

export default function LanternSky() {
  return <div className="lantern-sky" aria-hidden="true">
    {lanterns.map(([x, y, scale], index) => (
      <div className="lantern-anchor" key={x} style={{
        left: x + '%',
        '--rest-height': y + '%',
        '--size': scale,
        '--duration': (28 - scale * 12) + 's',
        '--delay': -(1 - y / 100) * (28 - scale * 12) + 's',
        '--drift': (index % 2 ? -1 : 1) * (16 + index * 2) + 'px'
      }}>
        <div className="lantern-volume">
          {Array.from({ length: 8 }, (_, side) => (
            <i key={side} style={{transform: 'rotateY('+side*45+'deg) translateZ(12px)', '--shade': (side%5)*5+'%'}} />
          ))}
          <b className="lantern-lid" /><b className="lantern-base" /><span className="lantern-flame" />
        </div>
      </div>
    ))}
  </div>;
}
