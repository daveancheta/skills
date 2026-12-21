export function Stack() {
  return (
    <svg className="stack" viewBox="0 0 560 450" aria-hidden="true">
      <defs>
        <path id="spark" d="M-3-16h6v8h5v5h8v6H8v5H3v8h-6V8h-5V3h-8v-6h8v-5h5Z"/>
        {/* Shared hand shape with cuff and fingers */}
        <g id="hand" stroke="#141634" strokeWidth="5">
          <path fill="#5261ff" d="M0 8h9V0h28v8h8v33h-8v8H9v-8H0Z"/>
          <path fill="#eef2ff" d="M9 7h7V0h24v7h7v23h-7v7H16v-7H9Z"/>
          <path d="M22 0v15M34 0v15"/>
        </g>
      </defs>
      <g fill="#5963ff">
        <use href="#spark" x="130" y="64"/>
        <use href="#spark" x="480" y="353"/>
        <use href="#spark" x="78" y="343" fill="#ffaa28"/>
        <use href="#spark" x="363" y="44" fill="#ffaa28"/>
      </g>
      <ellipse cx="279" cy="395" rx="105" ry="10" fill="#6366fa" opacity=".18"/>
      <g className="assembly">
        <g className="bot" stroke="#141634" strokeWidth="6" strokeLinejoin="round">
          {/* Antenna stem, tip and highlight */}
          <path d="M271 119V62h12v57" fill="#bec6ff"/>
          <path d="M260 51h8v-8h18v8h8v20h-8v7h-18v-7h-8Z" fill="#ffb430"/>
          <path stroke="white" d="M270 56h8"/>
          {/* Torso shell and front panel */}
          <path d="M198 253h155v76h-12v16h-15v11h-98v-11h-17v-16h-13Z" fill="#333cbc"/>
          <path d="M198 257h142v62h-12v15h-98v-9h-18v-10h-14Z" fill="#5966ff" stroke="none"/>
          {/* Chest display and terminal prompt */}
          <path d="M238 283h74v39h-74Z" fill="#191b43"/>
          <path d="M250 293l10 9-10 9m18-1h21" fill="none" stroke="#c4ffdb" strokeWidth="5"/>
          {/* Ear pieces and side highlights */}
          <path d="M144 160h272v67H144Z" fill="#3849df"/>
          <path d="M157 180v25m245-25v25" stroke="#b7c0ff"/>
          {/* Head shell and highlights */}
          <path fill="#4756f3" d="M166 133h12v-14h14v-12h171v12h15v14h12v110h-12v14h-15v12H192v-12h-14v-14h-12Z"/>
          <path d="M172 137h12v-13h14v-13h159v13h14v13h9v96h-12v15H193v-11h-12v-9h-9Z" fill="#798aff" stroke="none"/>
          <path d="M188 139v-10h14v-11h97" stroke="#cbd4ff" fill="none"/>
          {/* Face screen */}
          <path fill="#161831" d="M190 156h10v-10h153v10h11v72h-11v9H200v-9h-10Z"/>
          {/* Eyes */}
          <g className="eyes" fill="#ddfffa" stroke="none">
            <path d="M220 178h6v-6h11v6h6v25h-6v6h-11v-6h-6ZM310 178h6v-6h11v6h6v25h-6v6h-11v-6h-6Z"/>
          </g>
          {/* Smile */}
          <path d="M260 196v8h8v6h17v-6h8v-8" stroke="#d5fffa" fill="none" strokeWidth="5"/>
          {/* Cheeks */}
          <path stroke="#ff95bb" d="M206 215h17m107 0h17"/>
          {/* Hands, with the second mirrored horizontally */}
          <use href="#hand" transform="translate(145 289) rotate(-17)"/>
          <use href="#hand" transform="translate(409 278) scale(-1 1) rotate(-17)"/>
        </g>
      </g>
      <g className="window front" transform="translate(22 124) rotate(-9 65 52)" stroke="#171936" strokeWidth="4">
        <rect x="5" y="6" width="132" height="105" rx="9" fill="#171936"/>
        <rect width="132" height="105" rx="9" fill="#fff"/>
        <path d="M0 24H132"/>
        <path d="M11 12h5m6 0h5m6 0h5"/>
        <path fill="#afb8ff" stroke="none" d="M12 35h36v56H12Z"/>
        <path d="M58 42h55M58 54h39"/>
        <path d="M58 68h44v19H58Z" fill="#6266ff"/>
        <path d="M95 66l7 36 7-12 12 13 7-7-13-13 13-4Z" fill="#ffbf42" strokeWidth="3"/>
      </g>
      <g className="window back" transform="translate(405 145) rotate(9 64 50)" stroke="#171936" strokeWidth="4">
        <rect x="5" y="6" width="132" height="105" rx="9" fill="#171936"/>
        <rect width="132" height="105" rx="9" fill="#fff"/>
        <path d="M0 24H132M11 12h5m6 0h5m6 0h5"/>
        <path fill="#ffcb5b" d="M35 47v34a31 10 0 0 0 62 0V47"/>
        <path d="M35 63a31 10 0 0 0 62 0" fill="none"/>
        <ellipse fill="#fff1b4" cx="66" cy="47" rx="31" ry="10"/>
      </g>
    </svg>
  );
}