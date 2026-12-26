// A replacement cover or a different colour must always show its own uploaded imagery.
const collection = {
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784421901/shopco_products/eytfux2hpe2nxg8pe9zg.webp":
    [0, "#020204", "Onyx"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422018/shopco_products/wuxxqqfgdgkoq0yxbs4q.webp":
    [1, "#151c3c", "Navy"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422033/shopco_products/mb0tsac7n2jieroef52a.webp":
    [2, "#000000", "Black"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422061/shopco_products/aucxx73mfyzkflutpp5p.webp":
    [3, "#b7cddc", "Sky blue"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422091/shopco_products/gvid8k9aqjpjp9ordxge.webp":
    [4, "#391b1a", "Oxblood"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422125/shopco_products/wwfrjib0tqrobu1eoumj.webp":
    [5, "#000000", "Black"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422160/shopco_products/jjnhhp93kwrjgagmvd6z.jpg":
    [6, "#a19076", "Sand"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422213/shopco_products/fuqqvi2sldnzohkdknda.webp":
    [7, "#000000", "Black"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422252/shopco_products/bngppbodwkxcpya4wnam.webp":
    [8, "#4c586a", "Washed indigo"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422310/shopco_products/znocaf4vf9iekbcia7i1.webp":
    [9, "#434237", "Olive"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422347/shopco_products/wok7idpmyfnd1rpd69no.webp":
    [10, "#000000", "Black & cream"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422368/shopco_products/tdzjo5zmsf3sxd9hdhnw.webp":
    [11, "#a49784", "Taupe"],
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422417/shopco_products/ttcjosfh9ofpri1idhip.jpg":
    [12, "#c9c8c0", "Oatmeal"],
};
export function campaign(p, color = coverColor(p)) {
  const entry = collection[p.image];
  if (!entry || entry[1] !== color || coverColor(p) !== color) return null;
  const [n, , name] = entry;
  const suffixes = n === 11 ? ["", "-alt", "-back", "-model"] : ["", "-alt"];
  return { name, photos: suffixes.map((s) => "/field/" + n + s + ".webp") };
}
export function studioPhotos(p, color = coverColor(p)) {
  const matching = (p.allImages || [])
    .filter((i) => !i.color || i.color === color)
    .map((i) => i.url || i);
  const urls = [color === coverColor(p) && p.image, ...matching].filter(Boolean);
  return urls.length ? [...new Set(urls)] : [p.image];
}
export function coverColor(p) {
  return (
    p.allImages?.find((i) => i.url === p.image)?.color ||
    p.colors?.[0] ||
    Object.keys(p.colorStock || {})[0]
  );
}
export function photo(p, color) {
  if (!p) return "";
  if (!color || color === coverColor(p)) return campaign(p, color)?.photos[0] || p.image;
  return p.allImages?.find((i) => i.color === color)?.url || p.image;
}
export function units(p) {
  return Object.values(p?.colorStock || {})
    .flatMap((v) => Object.values(v || {}))
    .reduce((a, b) => a + Number(b || 0), 0);
}
export function newest(items) {
  return [...items].sort(
    (a, b) =>
      Number(!!b.isNewArrival) - Number(!!a.isNewArrival) ||
      Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}
export function searchMatch(p, query) {
  return (p.name + " " + p.category)
    .replace(/\s+/g, " ")
    .toLowerCase()
    .includes(query.toLowerCase().trim());
}
