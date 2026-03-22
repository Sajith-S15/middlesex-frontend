function encodeSvg(svg: string) {
  return svg
    .replaceAll("\n", "")
    .replaceAll("\t", " ")
    .replaceAll(/>\s+</g, "><")
    .replaceAll("#", "%23")
    .replaceAll("%", "%25")
    .replaceAll("&", "%26")
    .replaceAll("<", "%3C")
    .replaceAll(">", "%3E")
    .replaceAll('"', "%22")
    .replaceAll("'", "%27");
}

export function getAvatarDataUri(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = (parts[0]?.[0] ?? "P") + (parts[1]?.[0] ?? "");
  const safeInitials = initials.toUpperCase().slice(0, 2);

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#10b981"/>
        <stop offset="1" stop-color="#0ea5e9"/>
      </linearGradient>
    </defs>
    <rect width="256" height="256" rx="48" fill="url(%23g)"/>
    <circle cx="128" cy="108" r="52" fill="rgba(255,255,255,0.18)"/>
    <path d="M48 232c18-46 52-70 80-70s62 24 80 70" fill="rgba(255,255,255,0.18)"/>
    <text x="128" y="120" text-anchor="middle" dominant-baseline="middle"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
      font-size="44" font-weight="800" fill="rgba(255,255,255,0.92)" letter-spacing="2">
      ${safeInitials}
    </text>
  </svg>
  `;

  return `data:image/svg+xml,${encodeSvg(svg)}`;
}

