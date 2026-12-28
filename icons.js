const paths = {
  droplet:'<path d="M12 3c-3 5-7 9-7 13a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  contrast:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18z"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.9M16 4a4 4 0 0 1 0 8"/><circle cx="9.5" cy="8" r="4"/>',
  sprout:'<path d="M12 22v-8M12 14C5 14 3 10 3 5c5 0 9 2 9 9Zm0 0c0-6 3-9 9-9 0 6-3 9-9 9ZM8 22h8"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  tree:'<path d="m12 3-5 6h3l-5 6h5l-5 5h14l-5-5h5l-5-6h3zM12 20v3"/>',
  leaf:'<path d="M20 4c0 10-4 15-10 15a6 6 0 0 1-6-6c0-6 5-10 16-9ZM3 21l10-10"/>',
  shield:'<path d="M12 3 3 7v5c0 5 4 8 9 10 5-2 9-5 9-10V7z"/><path d="m8 12 3 3 5-6"/>',
  quote:'<path d="M3 11h7v8H3zm11 0h7v8h-7zM3 11c0-5 3-7 7-7m4 7c0-5 3-7 7-7"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="2"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  move:'<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4"/>',
  file:'<path d="M14 2H5v20h14V7zM14 2v5h5M8 12h8m-8 4h8"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  up:'<path d="m5 14 7-7 7 7"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'
};
export function icon(name) {
  const span=document.createElement("span");span.className="ui-icon";span.setAttribute("aria-hidden","true");
  span.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.arrow)+'</svg>';
  return span;
}
export function hydrateIcons(root=document){root.querySelectorAll("[data-icon]").forEach(el=>el.replaceChildren(icon(el.dataset.icon)));}
