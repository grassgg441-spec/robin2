/* Pixel Robin renderer — 16x18 pixel maps rendered as SVG rects.
   Chars: . transparent | H hair | S skin | W eye white | B eye dark
          M mouth | R torso | G sleeve | Y badge | K collar */
(function () {
  const MAP = [
    "................",
    "...H..HH..H.....",
    "..HHHHHHHHHH....",
    ".HHHHHHHHHHHH...",
    ".HHHHHHHHHHHHH..",
    ".HHSSSSSSSSHH...",
    ".HSSSSSSSSSSH...",
    ".HSWBSSSSWBSH...",
    ".HSWBSSSSWBSH...",
    ".HSSSSSSSSSSH...",
    ".HSSSMMMMSSSH...",
    "..SSSSSSSSSS....",
    "...SSSSSSSS.....",
    "..KKKKKKKKKK....",
    ".GGRRRRRRRRGG...",
    ".GGRRYYRRRRGG...",
    ".GGRRRRRRRRGG...",
    ".GGRRRRRRRRGG...",
  ];

  const VARIANTS = [
    { name: "Robin #001", rarity: "Classic",    H: "#1c2420", S: "#f0c298", R: "#d8302f", G: "#2e8a48", Y: "#f2b233", K: "#2e8a48" },
    { name: "Robin #007", rarity: "Blond",      H: "#e8c84f", S: "#e8b184", R: "#d8302f", G: "#2e8a48", Y: "#f2b233", K: "#2e8a48" },
    { name: "Robin #013", rarity: "Night Ops",  H: "#1c2420", S: "#a8764f", R: "#2b2b36", G: "#171720", Y: "#58e07a", K: "#171720" },
    { name: "Robin #021", rarity: "Emerald",    H: "#2f9e52", S: "#f0c298", R: "#1f6e38", G: "#123f20", Y: "#f2b233", K: "#123f20" },
    { name: "Robin #033", rarity: "Royal",      H: "#3a2a5e", S: "#d89b6a", R: "#6b3fa0", G: "#3a2a5e", Y: "#f2b233", K: "#3a2a5e" },
    { name: "Robin #042", rarity: "Gold — 1/1", H: "#8a5f10", S: "#ffe08a", R: "#f2b233", G: "#a66a0e", Y: "#d8302f", K: "#a66a0e" },
  ];

  function render(v, silhouette) {
    const cell = 10, w = 16, h = MAP.length;
    let rects = "";
    const fixed = { W: "#ffffff", B: "#141414", M: "#8a4a3a" };
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = MAP[j][i];
        if (ch === ".") continue;
        let col = silhouette ? "#0c130d" : (fixed[ch] || v[ch] || "#ff00ff");
        rects += `<rect x="${i * cell}" y="${j * cell}" width="${cell}" height="${cell}" fill="${col}"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * cell} ${h * cell}" shape-rendering="crispEdges">${rects}</svg>`;
  }

  window.RobinPix = { VARIANTS, render };
})();
