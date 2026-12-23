/** Every version of the portfolio. Add a page plus an entry here to create one. */
export const versions = [
  { id: "classic", name: "Classic", path: "/", blurb: "The regular website" },
  { id: "bios", name: "BIOS", path: "/bios", blurb: "Boot into setup" },
  {
    id: "terminal",
    name: "Terminal",
    path: "/terminal",
    blurb: "Chat with my portfolio",
  },
] as const;

export type VersionId = (typeof versions)[number]["id"];

const SHUFFLE_KEY = "portfolio-shuffle";

export const isShuffleOn = () => {
  try {
    return localStorage.getItem(SHUFFLE_KEY) === "on";
  } catch {
    return false; // storage blocked
  }
};

export const setShuffle = (on: boolean) => {
  try {
    localStorage.setItem(SHUFFLE_KEY, on ? "on" : "off");
  } catch {}
};

/**
 * Runs in <head> before anything paints. With shuffle on, a refresh opens a
 * different version; following a link always opens the version it points to.
 */
export const shuffleScript = `(function(){try{
var paths=${JSON.stringify(versions.map((v) => v.path))};
var nav=performance.getEntriesByType("navigation")[0];
if(localStorage.getItem("${SHUFFLE_KEY}")!=="on"||!nav||nav.type!=="reload"||paths.indexOf(location.pathname)<0)return;
var others=paths.filter(function(p){return p!==location.pathname});
location.replace(others[Math.floor(Math.random()*others.length)]);
}catch(e){}})()`;
