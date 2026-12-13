export function videoId(input: string): string {
  try {
    const url = new URL(input.trim());
    if (!["https:", "http:"].includes(url.protocol)) return "";
    const host = url.hostname.replace(/^www\./, "");
    if (
      ![
        "youtu.be",
        "youtube.com",
        "m.youtube.com",
        "music.youtube.com",
        "youtube-nocookie.com",
      ].includes(host)
    )
      return "";
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1).replace(/\/$/, "")
        : url.pathname === "/watch"
          ? url.searchParams.get("v")
          : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)$/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}
