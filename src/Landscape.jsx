import React from 'react'

const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
function peak(y, amp, phase) {
  return (
    'M0 250 ' +
    series(151, (i) => {
      const h =
        Math.sin(i * 0.065 + phase) * 0.55 +
        Math.sin(i * 0.21 + phase) * 0.23 +
        Math.cos(i * 0.47) * 0.1 +
        Math.sin(i * 12.3) * 0.07 +
        Math.sin(i * 9.2) * 0.04
      return 'L' + i * 3 + ' ' + Math.round(y + amp * h)
    }).join(' ') +
    ' V250Z'
  )
}
function Tower({ x, y, h, w }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#111925" d={`M0 0 l${w} -8 v${h} l-${w} 8Z`} />
      <path fill="#34455b" d={`M0 0 l-${w * 0.62} -5 v${h} l${w * 0.62} 5Z`} />
      <path fill="#94acb8" d={`M0 0 l${w} -8 -${w * 0.62} -5 -${w} 8Z`} />
      {series(Math.floor(h / 5), (i) => (
        <path
          key={i}
          d={`M-${w * 0.6} ${i * 5 - 3} l${w * 0.6} 5 ${w} -8`}
          stroke={i === 0 || i === 3 ? '#d1ff80' : '#69849c'}
          opacity={i < 4 ? 1 : 0.5}
          strokeWidth={i === 0 ? 2 : 1}
          strokeDasharray={i % 4 ? '3 1' : 'none'}
          fill="none"
        />
      ))}
    </g>
  )
}
export default React.memo(function Landscape() {
  return (
    <svg className="land" aria-hidden="true" viewBox="0 0 450 250" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#112739" />
          <stop offset=".45" stopColor="#739aa5" />
          <stop offset=".68" stopColor="#f4d18e" />
          <stop offset="1" stopColor="#26384a" />
        </linearGradient>
        <radialGradient id="sun">
          <stop stopColor="#ffe7a7" />
          <stop offset="1" stopColor="#f9d79c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fade" x2="0" y2="1">
          <stop stopColor="#091017" stopOpacity="0" />
          <stop offset="1" stopColor="#0d131b" />
        </linearGradient>
      </defs>
      <rect width="450" height="250" fill="url(#sky)" />
      <circle cx="305" cy="105" r="127" fill="url(#sun)" />
      <circle cx="305" cy="105" r="38" fill="#fff3cd" />
      {series(56, (i) => (
        <circle
          key={i}
          cx={(i * 137) % 450}
          cy={(i * i * 71) % 99}
          r={i % 4 ? 0.55 : 1}
          fill="#fcffed"
        />
      ))}
      {['#89959b', '#637989', '#43596b', '#293b50'].map((c, i) => (
        <path key={c} d={peak(135 + i * 10, 44, i * 1.5)} fill={c} />
      ))}
      {series(40, (i) => (
        <rect
          key={i}
          x={i * 12}
          y={171 + Math.sin(i * 5) * 13}
          width={8 + (i % 6)}
          height="65"
          fill={i % 2 ? '#223343' : '#192935'}
        />
      ))}
      {series(160, (i) => (
        <rect
          key={i}
          x={(i * 137) % 450}
          y={178 + ((i * 71) % 29)}
          width={(i % 3) + 1}
          height="1"
          fill={i % 3 ? '#cae9ec' : '#ffce87'}
        />
      ))}
      <path d="M0 218L243 184 329 179 450 202V250H0Z" fill="#15222f" />
      <path
        d="M-20 247L243 190 329 185 470 224M-20 253L243 196 329 191 470 230"
        fill="none"
        stroke="#a2c6bb"
      />
      <Tower x={218} y={152} w={46} h={39} />
      <Tower x={325} y={146} w={41} h={55} />
      <Tower x={271} y={103} w={38} h={94} />
      <Tower x={287} y={85} w={23} h={107} />
      <Tower x={259} y={164} w={65} h={47} />
      <Tower x={203} y={182} w={48} h={28} />
      <path d="M293 78V33M281 82V56M333 138V98" stroke="#162b39" strokeWidth="2" />
      <g fill="#ccff70">
        <circle cx="293" cy="33" r="3" className="beacon" />
        <circle cx="333" cy="98" r="2" />
      </g>
      <g fill="none" stroke="#ebffbe" opacity=".65" transform="rotate(-12 293 33)">
        <ellipse cx="293" cy="33" rx="45" ry="9" />
        <ellipse cx="293" cy="33" rx="68" ry="15" strokeDasharray="2 4" />
      </g>
      <path d={peak(236, 28, 5)} fill="#0f1822" />
      <rect y="182" width="450" height="68" fill="url(#fade)" />
    </svg>
  )
})
