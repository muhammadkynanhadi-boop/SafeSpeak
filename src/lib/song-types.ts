/** Shared between the server and the browser. No secrets or database details here. */

/** Apple stores we read from: Indonesia and Taiwan for search, plus the US for some sample songs. */
export const songCountries = ["id", "tw", "us"] as const;
export type SongCountry = (typeof songCountries)[number];

/** A song as Apple describes it. Only ever filled in by the server, from Apple's own answer. */
export type SongMeta = {
  trackId: number;
  country: SongCountry;
  title: string;
  artist: string;
  /** Apple's 100x100 artwork URL. Use artworkAt() for a bigger size. */
  artwork: string;
  preview: string;
  /** Apple Music page for the song. */
  url: string;
  /** Apple's main genre ("Pop", "Mandopop"), when known. Used only for picks in the visitor's own tab. */
  genre?: string;
  /** Apple's artist ID: the same in every store, unlike the name ("Jay Chou" / "周杰倫"). */
  artistId?: number;
};

/** A song on the public wall. */
export type WallSong = SongMeta & {
  /** "s-12" for a saved song, "team-..." for the starter playlist, "own-..." for the visitor's own pending song. */
  id: string;
  note: string;
  /** True only for the visitor's own song that a teacher has not checked yet. */
  pending?: boolean;
  /** True for the SafeSpeak team's starter playlist (not written by students). */
  curated?: boolean;
  /** True for a song this visitor played from search. Only on their own wall, in this tab. */
  listened?: boolean;
};

export type SongStatus = "pending" | "approved" | "rejected";

/** Apple serves the same artwork at any size by changing the "100x100" part of the URL. */
export function artworkAt(url: string, size: 400 | 600 | 100): string {
  return url.replace("/100x100", `/${size}x${size}`);
}

/** The store to search: Taiwan when the page is in Mandarin, otherwise Indonesia. */
export function searchCountryFor(locale: string): SongCountry {
  return locale === "zh-TW" ? "tw" : "id";
}
