import { pictureSets } from "./picture-sets";
export function Board({ index, Person }) {
  const [title, desc, , kind, sign] = pictureSets[index];
  const dark = "#21463f",
    gold = "#f4bc57",
    blue = "#4d819e",
    red = "#bc6242";
  const table = !["arrow", "case", "boat"].includes(kind);
  const art = {
    boat: (
      <>
        <path fill={blue} d="M204 170h192l-35 39H239z" />
        <path fill={dark} d="M249 165v-37h98v37z" />
        <path
          stroke="white"
          strokeWidth="12"
          strokeDasharray="16 7"
          d="M259 147h86"
        />
        <path stroke={blue} strokeWidth="6" d="M194 217h210" />
      </>
    ),
    shoe: (
      <>
        <path fill={blue} d="M220 225l48 9 23-22 33 25q60 9 59 31H220z" />
        <path
          stroke="#fff"
          strokeWidth="8"
          d="M220 264h163M296 225l-11 15m25-7-10 14"
        />
      </>
    ),
    camera: (
      <>
        <rect x="230" y="188" width="140" height="82" rx="12" fill={dark} />
        <path stroke={dark} strokeWidth="12" d="M251 186h31" />
        <circle
          cx="300"
          cy="229"
          r="30"
          fill={blue}
          stroke="white"
          strokeWidth="6"
        />
        <circle cx="309" cy="221" r="9" fill="white" />
      </>
    ),
    bag: (
      <>
        <circle
          cx="300"
          cy="205"
          r="33"
          stroke={red}
          fill="none"
          strokeWidth="10"
        />
        <path fill={red} d="M237 201h126l12 69H225z" />
        <circle cx="300" cy="225" r="6" fill={gold} />
      </>
    ),
    gift: (
      <>
        <rect x="244" y="198" width="112" height="72" fill={gold} />
        <path
          stroke={red}
          strokeWidth="12"
          fill="none"
          d="M239 208h122M300 270v-73c-80-4-37-65 0 0 37-65 80-4 0 0"
        />
      </>
    ),
    mic: (
      <>
        <path
          stroke={dark}
          strokeWidth="9"
          fill="none"
          d="M300 265v-55m-31 55h62m-64-90v5a33 33 0 0 0 66 0v-5"
        />
        <rect x="280" y="128" width="40" height="71" rx="20" fill={blue} />
      </>
    ),
    bread: [252, 342].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy="242" rx="43" ry="28" fill="#c47a38" />
        <path
          stroke="#ffe5af"
          strokeWidth="7"
          d={`M${x - 16} 222l9 19m6-22 9 19m5-16 9 19`}
        />
      </g>
    )),
    case: (
      <>
        <path
          stroke={dark}
          strokeWidth="8"
          fill="none"
          d="M278 305v-68h44v68"
        />
        <rect x="250" y="283" width="100" height="117" rx="14" fill={gold} />
        <path stroke={dark} strokeWidth="10" d="M270 283v126m60-126v126" />
      </>
    ),
    rain: (
      <>
        <path fill={blue} d="M196 226a104 83 0 0 1 208 0z" />
        <path
          stroke={dark}
          strokeWidth="7"
          fill="none"
          d="M300 220v32q0 27 25 5"
        />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            stroke={blue}
            strokeWidth="4"
            d={`M${204 + i * 16} ${102 + (i % 3) * 12}l-9 19`}
          />
        ))}
      </>
    ),
    arrow: <path fill={dark} d="M210 149h125v-35l60 50-60 50v-35H210z" />,
    key: (
      <g stroke={gold} strokeWidth="15" fill="none">
        <circle cx="255" cy="237" r="26" />
        <path d="M280 237h93m-13 0v28m-28-28v19" />
      </g>
    ),
    clock: (
      <>
        <circle
          cx="300"
          cy="174"
          r="62"
          fill="white"
          stroke={dark}
          strokeWidth="7"
        />
        <path fill="none" stroke={dark} strokeWidth="7" d="M262 163l38 11v50" />
      </>
    ),
    video: (
      <>
        <rect
          x="220"
          y="155"
          width="160"
          height="109"
          rx="8"
          fill={blue}
          stroke={dark}
          strokeWidth="9"
        />
        <circle cx="300" cy="198" r="24" fill="#ffcd9c" />
        <path fill="#fff" d="M252 258q48-75 96 0z" />
      </>
    ),
    print: (
      <>
        <rect x="220" y="172" width="160" height="94" rx="11" fill={dark} />
        <path fill="white" d="M250 182v-55h100v55zm0 48h100l11 42H239z" />
        <circle cx="361" cy="202" r="8" fill={gold} />
      </>
    ),
    date: (
      <>
        <rect x="228" y="119" width="144" height="136" fill="white" />
        {Array.from({ length: 20 }, (_, i) => (
          <circle
            key={i}
            cx={244 + (i % 5) * 28}
            cy={143 + Math.floor(i / 5) * 28}
            r="6"
            fill={blue}
          />
        ))}
        <circle
          cx="300"
          cy="199"
          r="13"
          stroke={red}
          strokeWidth="4"
          fill="none"
        />
      </>
    ),
    tea: [242, 355].map((x) => (
      <g key={x}>
        <rect x={x - 25} y="216" width="50" height="54" rx="12" fill={dark} />
        <ellipse cx={x} cy="218" rx="23" ry="7" fill="#9fb668" />
        <path stroke="white" strokeWidth="5" d={`M${x} 202q-10-18 0-41`} />
      </g>
    )),
  };
  return (
    <svg role="img" aria-label={desc} className="scene" viewBox="0 0 600 450">
      <title>{title}</title>
      <rect
        width="600"
        height="450"
        fill={["#faeed9", "#e5ecd6", "#fbdfc2"][index % 3]}
      />
      <rect y="348" width="600" height="102" fill="#d6b798" />
      <rect
        x="148"
        y="22"
        width="304"
        height="206"
        rx="12"
        fill="#b1d8d5"
        stroke="white"
        strokeWidth="9"
      />
      {kind === "camera" && <path fill={dark} d="M160 199l140-97 140 97z" />}
      <rect x="165" y="38" width="270" height="54" rx="11" fill={dark} />
      <text x="300" y="74" fontSize="26" fill="white" textAnchor="middle">
        {sign}
      </text>
      <g transform="translate(-40 0)">
        <Person color={index % 2 ? blue : dark} bow={index >= 18} />
      </g>
      <g transform="translate(40 0)">
        <Person color={index % 2 ? red : blue} right bow={kind === "report"} />
      </g>
      {table && (
        <>
          <path stroke={dark} strokeWidth="15" d="M216 285v138m168-138v138" />
          <rect x="169" y="268" width="262" height="23" rx="5" fill="#ad7147" />
        </>
      )}
      {["graph", "report"].includes(kind) &&
        [34, 65, 90, 110].map((h, i) => (
          <rect
            key={i}
            x={220 + i * 42}
            y={217 - h}
            width="30"
            height={h}
            fill={i % 2 ? blue : dark}
          />
        ))}
      {["paper", "check", "report"].includes(kind) && (
        <g transform={kind === "report" ? "translate(120 140) scale(.6)" : ""}>
          <rect x="242" y="138" width="116" height="130" fill="white" />
          <path
            stroke={blue}
            strokeWidth="7"
            d="M281 173h58m-58 33h58m-58 33h41"
          />
          {kind === "check" && (
            <path
              stroke={dark}
              strokeWidth="5"
              fill="none"
              d="M250 168l8 9 16-22m-24 46 8 9 16-22"
            />
          )}
        </g>
      )}
      {art[kind]}
    </svg>
  );
}
