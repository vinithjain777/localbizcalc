// Axonometric drawings use the same grid for the room preview and catalog artwork.
export function RoomDrawing({
  length = 16,
  width = 12,
}: {
  length?: number;
  width?: number;
}) {
  const L = 132,
    W = 92,
    H = 75,
    project = (x: number, y: number, z: number) =>
      [184 + x * 0.86 - y * 0.86, 116 + x * 0.4 + y * 0.4 - z].join(",");
  const pts = (v: number[][]) =>
    v.map((p) => project(p[0], p[1], p[2])).join(" ");
  const face = (v: number[][], fill: string, stroke = "#a7cfff", sw = 1.15) => (
    <polygon
      points={pts(v)}
      fill={fill}
      stroke={stroke}
      strokeWidth={sw}
      strokeLinejoin="round"
    />
  );
  const line = (a: number[], b: number[], color = "#739acb", weight = 0.75) => (
    <line
      x1={+project(a[0], a[1], a[2]).split(",")[0]}
      y1={+project(a[0], a[1], a[2]).split(",")[1]}
      x2={+project(b[0], b[1], b[2]).split(",")[0]}
      y2={+project(b[0], b[1], b[2]).split(",")[1]}
      stroke={color}
      strokeWidth={weight}
    />
  );
  return (
    <svg
      className="room-drawing"
      viewBox="55 10 300 235"
      role="img"
      aria-label="Axonometric room drawing showing wall studs, a window and measured floor dimensions"
    >
      {face(
        [
          [0, 0, 0],
          [L, 0, 0],
          [L, W, 0],
          [0, W, 0],
        ],
        "#355a89",
      )}
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          {line([i * 10, 0, 0], [i * 10, W, 0], "#7c9abd")}
          {line(
            [i * 10, ((i % 3) + 1) * 20, 0],
            [(i + 1) * 10, ((i % 3) + 1) * 20, 0],
            "#779bc4",
          )}
        </g>
      ))}
      {face(
        [
          [0, W, 0],
          [0, W, -5],
          [L, W, -5],
          [L, W, 0],
        ],
        "#173357",
      )}
      {face(
        [
          [L, 0, 0],
          [L, W, 0],
          [L, W, -5],
          [L, 0, -5],
        ],
        "#23426b",
      )}
      {face(
        [
          [0, 0, 0],
          [0, W, 0],
          [0, W, H],
          [0, 0, H],
        ],
        "#527bae",
      )}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>{line([0, i * 12, 0], [0, i * 12, H], "#779ac3")}</g>
      ))}
      {face(
        [
          [0, 0, 0],
          [L, 0, 0],
          [L, 0, H],
          [0, 0, H],
        ],
        "#7399c6",
      )}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>{line([i * 14, 0, 0], [i * 14, 0, H], "#547ba8")}</g>
      ))}
      {face(
        [
          [0, 0, H],
          [0, W, H],
          [-4, W, H],
          [-4, 0, H],
        ],
        "#d3e6fa",
      )}
      {face(
        [
          [0, 0, H],
          [L, 0, H],
          [L, -4, H],
          [0, -4, H],
        ],
        "#d1e6fa",
      )}
      {face(
        [
          [0, 20, 18],
          [0, 65, 18],
          [0, 65, 58],
          [0, 20, 58],
        ],
        "#18375f",
        "#d5e9ff",
        2,
      )}
      {line([0, 42, 18], [0, 42, 58], "#d2e6ff", 2)}
      {line([0, 20, 38], [0, 65, 38], "#d2e6ff", 2)}
      {face(
        [
          [0, 18, 17],
          [0, 67, 17],
          [5, 67, 17],
          [5, 18, 17],
        ],
        "#b8d7ef",
      )}
      {face(
        [
          [19, 0, 0],
          [45, 0, 0],
          [45, 0, 55],
          [19, 0, 55],
        ],
        "#244971",
        "#d4e8ff",
        2,
      )}
      {line([40, 0, 28], [42, 0, 28], "#edbc57", 2.6)}
      {face(
        [
          [62, 0, 27],
          [112, 0, 27],
          [112, 0, 59],
          [62, 0, 59],
        ],
        "#9cd1e3",
        "#eaf5ff",
        2,
      )}
      {line([87, 0, 27], [87, 0, 59], "#42668f", 2)}
      {line([62, 0, 43], [112, 0, 43], "#42668f", 1.5)}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>{line([L, i * 15, 0], [L, i * 15, H], "#aac9ef", 1.2)}</g>
      ))}
      {line([L, 0, H], [L, W, H], "#bbd6ed", 2)}
      {line([L, 0, 3], [L, W, 3], "#b8cee9", 2)}
      {line([0, W + 16, -4], [L, W + 16, -4], "#ffcb68", 1)}
      {line([L + 18, 0, -4], [L + 18, W, -4], "#ffcb68", 1)}
      {[
        [0, W + 16],
        [L, W + 16],
        [L + 18, 0],
        [L + 18, W],
      ].map(([x, y], i) => (
        <g key={i}>
          {line([x - 2, y - 2, -7], [x + 2, y + 2, 0], "#ffd477", 1.4)}
        </g>
      ))}
      <g fill="#ffda88" fontFamily="monospace" fontSize="9">
        <text x="141" y="206" transform="rotate(25 141 206)">
          {length}′ – 0″
        </text>
        <text x="283" y="197" transform="rotate(-25 283 197)">
          {width}′ – 0″
        </text>
      </g>
    </svg>
  );
}
export function CardDrawing({ type }: { type: string }) {
  const ink = "currentColor";
  return (
    <svg
      className="card-art"
      viewBox="0 0 220 100"
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke={ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {type === "drywall" ? (
          <g transform="translate(38,1)">
            <path d="m12 38 83-22 47 25-82 24z" fill="#d8e7ff" />
            <path
              d="m12 38 48 27 82-24v6L60 71 12 44zm0 11 48 27 82-24v6L60 82 12 55zm0 11 48 27 82-24v5L60 93 12 66z"
              fill="#eff5ff"
            />
            <path
              d="m34 32 47 27m-13-37 48 26m-75 6 83-23"
              strokeDasharray="3 3"
            />
          </g>
        ) : type === "markup" ? (
          <g transform="translate(34,3)">
            <path d="m15 76 67 17 72-21-66-17z" strokeOpacity=".4" />
            {[0, 1, 2, 3].map((j) => (
              <g key={j} transform={`translate(${j * 27} ${-j * 9})`}>
                <path
                  d={`m27 65 14 5 12-5v-${14 + j * 6}l-14-5-12 5z`}
                  fill="#c8ebe2"
                />
                <path d={`m27 ${65 - 14 - j * 6} 14 5 12-5m-12 5V70`} />
              </g>
            ))}
            <path d="m24 42 32-13 24 3 39-24m-13 1 14-2-2 12" strokeWidth="2" />
          </g>
        ) : type === "estimate" ? (
          <g transform="translate(39,1) rotate(-8 70 50)">
            <path d="m44 18 67 7-3 66-68-8z" fill="#e3dbf7" />
            <path d="m36 11 67 7-3 67-68-8z" fill="#f8f5ff" />
            <path d="m45 24 21 2m-21 5 14 2m18-6 16 2m-49 16 47 5m-48 4 47 5m-48 4 47 5m-20 5 18 2" />
            <path d="m125 22 5 4-29 38-8 4 2-9z" fill="#d1bff2" />
          </g>
        ) : (
          <g transform="translate(30,4)">
            {[0, 1].map((j) => (
              <path
                key={j}
                d={`m18 ${48 + j * 22} 120-26 4 4-124 28z`}
                fill="#e7cdb3"
              />
            ))}
            {Array.from({ length: 9 }, (_, j) => (
              <path
                key={j}
                d={`m${18 + j * 14} ${36 - j * 3} 5-7 5 4v48l-10 3z`}
                fill={j % 2 ? "#f4e6d2" : "#f9eddb"}
              />
            ))}
            <path d="m14 95 138-31" strokeDasharray="3 3" />
          </g>
        )}
      </g>
    </svg>
  );
}
