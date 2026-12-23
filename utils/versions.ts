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
const ARRIVAL_KEY = "portfolio-arriving";
const SHUFFLE_EVENT = "portfolio-shuffle-change";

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
  window.dispatchEvent(new CustomEvent(SHUFFLE_EVENT, { detail: on }));
};

/** Keeps the switcher, the BIOS and the terminal showing the same setting. */
export const onShuffleChange = (listener: (on: boolean) => void) => {
  const handle = (e: Event) => listener((e as CustomEvent<boolean>).detail);
  window.addEventListener(SHUFFLE_EVENT, handle);
  return () => window.removeEventListener(SHUFFLE_EVENT, handle);
};

/** True once, right after a shuffled refresh. Also uncovers the page. */
export const takeArrival = () => {
  const root = document.documentElement;
  const arriving = root.hasAttribute("data-arriving");
  // Wait for the transition's cover to be on screen first
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.removeAttribute("data-arriving"))
  );
  return arriving;
};

/**
 * Runs in <head> before anything paints. With shuffle on, a refresh opens a
 * different version; following a link always opens the version it points to.
 * The page stays hidden on arrival until the transition covers it.
 */
export const shuffleScript = `(function(){try{
var root=document.documentElement,paths=${JSON.stringify(
  versions.map((v) => v.path)
)};
if(sessionStorage.getItem("${ARRIVAL_KEY}")){
sessionStorage.removeItem("${ARRIVAL_KEY}");
root.setAttribute("data-arriving","");
setTimeout(function(){root.removeAttribute("data-arriving")},4000);
return}
var nav=performance.getEntriesByType("navigation")[0];
if(localStorage.getItem("${SHUFFLE_KEY}")!=="on"||!nav||nav.type!=="reload"||paths.indexOf(location.pathname)<0)return;
var others=paths.filter(function(p){return p!==location.pathname});
sessionStorage.setItem("${ARRIVAL_KEY}","1");
root.setAttribute("data-arriving","");
location.replace(others[Math.floor(Math.random()*others.length)]+location.hash);
}catch(e){}})()`;
