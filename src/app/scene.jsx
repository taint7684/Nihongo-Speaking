// Original illustrations for the first five lessons. No external assets.
import {pictureSets} from "./picture-sets";
import {Board} from "./picture-board";
export const descriptions = [
  "Hai người đeo thẻ tên cúi chào nhau ở sảnh trường.",
  "Hai bạn đang xem sổ tay và bút trên bàn.",
  "Một người hỏi giá áo tại quầy hàng tầng hai.",
  "Một bạn hỏi giờ tại quầy thư viện có đồng hồ và giá sách.",
  "Hai người mang hành lý chờ tàu đi Kyoto.",
  ...pictureSets.map(s=>s[1]),
];
function Person({ right, color, bow }) {
  return (
    <g transform={right ? "translate(600 0) scale(-1 1)" : ""}>
      <ellipse cx="155" cy="410" rx="82" ry="11" fill="#4d525a" opacity=".16" />
      <path d="M122 300h66l6 104h-25l-17-72-9 72h-27Z" fill="#273c50" />
      <path d="M114 394h29l12 14h-43ZM168 394h28l17 14h-46Z" fill="#142739" />
      <g transform={bow ? "rotate(16 154 298)" : ""}>
        <path d="M104 310l9-94q6-40 43-39 39 0 41 46l9 87Z" fill={color} />
        <path d="M151 160v27" stroke="#d99771" strokeWidth="24" />
        <circle cx="153" cy="136" r="42" fill="#f4bb8e" />
        <path
          d="M188 116q-23 16-53 13l-3 35q-27-6-26-39 4-43 50-39 38 3 42 40Z"
          fill="#27333e"
        />
        <circle cx="175" cy="137" r="3.8" fill="#202a3b" />
        <path
          d="M171 152q6 6 13 0"
          stroke="#884537"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M130 219q5 43 32 46l60-19"
          stroke={color}
          strokeWidth="33"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M220 247l25-7"
          stroke="#f4bb8e"
          strokeWidth="18"
          strokeLinecap="round"
        />
        {bow && (
          <>
            <path
              d="M144 184l28 41 11-39"
              stroke="#fff"
              fill="none"
              strokeWidth="3"
            />
            <rect x="156" y="215" width="33" height="24" rx="4" fill="#fff" />
          </>
        )}
      </g>
    </g>
  );
}
export function Scene({ lesson: n }) {
  if(n>5)return <Board index={n-6} Person={Person}/>;
  return (
    <svg
      role="img"
      aria-label={descriptions[n - 1]}
      className="scene"
      viewBox="0 0 600 450"
    >
      <rect width="600" height="450" fill="#f0e8d2" />
      <rect y="315" width="600" height="135" fill="#dabf9a" />
      <path
        d="M0 380H600M80 450L210 315M520 450L390 315"
        stroke="#c5a786"
        strokeWidth="3"
      />
      <rect
        x="25"
        y="35"
        width="550"
        height="245"
        rx="12"
        fill="#abd8d9"
        stroke="#fffaf1"
        strokeWidth="12"
      />
      <path
        d="M25 230L140 145 195 168 300 73 430 200 500 153 575 197V280H25Z"
        fill="#6aa59a"
      />
      <path
        d="M235 132L300 73 370 141 310 118 288 128 270 116Z"
        fill="#fffdf2"
      />
      {n === 5 ? (
        <>
          <rect y="114" width="600" height="194" fill="#fffdf2" />
          <path d="M0 235H600" stroke="#1b7378" strokeWidth="27" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={i * 120 + 11}
              y="137"
              width="96"
              height="66"
              rx="9"
              fill="#547891"
            />
          ))}
        </>
      ) : (
        <path d="M211 35V280M389 35V280" stroke="#fffaf1" strokeWidth="10" />
      )}
      <rect x="214" y="20" width="172" height="51" rx="9" fill="#215951" />
      <text x="300" y="54" textAnchor="middle" fontSize="25" fill="white">
        {["大学", "教室", "２階", "図書館", "京都 →"][n - 1]}
      </text>
      {n === 3 && (
        <g>
          <path
            d="M273 107l-56 31 20 33 23-13v62h82v-62l23 13 20-33-56-31q-25 32-56 0"
            fill="#e5ac41"
            stroke="#8c6033"
            strokeWidth="3"
          />
          <rect x="253" y="189" width="96" height="34" fill="white" />
          <text x="265" y="214" fontSize="22" fill="#213942">
            ¥1,000
          </text>
        </g>
      )}
      {n === 4 && (
        <>
          <circle
            cx="300"
            cy="126"
            r="45"
            fill="white"
            stroke="#274253"
            strokeWidth="6"
          />
          <path
            d="M300 92v34h-22"
            stroke="#274253"
            strokeWidth="6"
            fill="none"
          />
          <rect x="227" y="187" width="146" height="80" fill="#795841" />
          {Array.from({ length: 7 }, (_, i) => (
            <rect
              key={i}
              x={233 + i * 19}
              y={198 + (i % 3) * 6}
              width="16"
              height={61 - (i % 3) * 6}
              fill={["#ffe3a8", "#8cc4bf", "#bbc5e8"][i % 3]}
            />
          ))}
        </>
      )}
      <Person color="#256d73" bow={n === 1} />
      <Person right color="#8b5981" bow={n === 1} />
      {[2, 3, 4].includes(n) && (
        <>
          <path d="M195 263H405L446 311H154Z" fill="#f9d7a0" />
          <rect x="154" y="311" width="292" height="19" fill="#875635" />
          <path d="M178 330v83M422 330v83" stroke="#795841" strokeWidth="17" />
        </>
      )}
      {n === 2 && (
        <>
          <path d="M250 267h78l-4 35h-86Z" fill="#1c6489" />
          <path d="M350 270l-9 30" stroke="#3f4551" strokeWidth="8" />
        </>
      )}
      {n === 5 && (
        <>
          <path
            d="M254 338v-53h35v53"
            stroke="#3e4554"
            strokeWidth="7"
            fill="none"
          />
          <rect x="226" y="319" width="90" height="86" rx="14" fill="#d28b2a" />
          <circle cx="240" cy="410" r="7" />
          <circle cx="302" cy="410" r="7" />
        </>
      )}
    </svg>
  );
}
