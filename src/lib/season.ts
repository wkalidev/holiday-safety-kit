export const seasons = ["christmas", "new-year", "winter"] as const;
export type Season = (typeof seasons)[number];

/** December 1 to 26 is Christmas, December 27 to January 6 is New Year, the rest is a quiet winter. */
export function seasonOf(date: Date): Season {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  if (day >= 1227 || day <= 106) return "new-year";
  return day >= 1201 ? "christmas" : "winter";
}

/**
 * Runs before the first paint, so the right season shows at once.
 * It follows the visitor's own clock. Add ?season=new-year to an address to preview a season.
 */
export const seasonScript = `(function(){var s=new URLSearchParams(location.search).get("season"),d=new Date(),n=(d.getMonth()+1)*100+d.getDate();if(${JSON.stringify(seasons)}.indexOf(s)<0)s=n>=1227||n<=106?"new-year":n>=1201?"christmas":"winter";document.documentElement.dataset.season=s})()`;

/** The season on screen. Only for code that runs in the browser. */
export const shownSeason = () => (document.documentElement.dataset.season ?? "winter") as Season;
