// Alternate original studio angles. Ignore a pairing if either image has been replaced.
const angles = {
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784421901/shopco_products/eytfux2hpe2nxg8pe9zg.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784421913/shopco_products/lg5byibmr7zrysrxcdbq.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422018/shopco_products/wuxxqqfgdgkoq0yxbs4q.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422025/shopco_products/j4vt8zeca7zeuwsq1gjw.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422033/shopco_products/mb0tsac7n2jieroef52a.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422053/shopco_products/ug4a3fu7xlpugph16mhq.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422061/shopco_products/aucxx73mfyzkflutpp5p.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422079/shopco_products/gojrplspamd1yx9i6h9c.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422091/shopco_products/gvid8k9aqjpjp9ordxge.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422116/shopco_products/dnikxyy2wvat3adebl9c.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422125/shopco_products/wwfrjib0tqrobu1eoumj.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422134/shopco_products/lg4lg6xxjwzrnoba01sn.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422160/shopco_products/jjnhhp93kwrjgagmvd6z.jpg":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422195/shopco_products/fjvj1gmjwi6dko4wfq2j.jpg",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422213/shopco_products/fuqqvi2sldnzohkdknda.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422225/shopco_products/pa7tzsznedz6gn0fevzf.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422252/shopco_products/bngppbodwkxcpya4wnam.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422304/shopco_products/etswktyq5322ckrtehjd.jpg",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422310/shopco_products/znocaf4vf9iekbcia7i1.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422336/shopco_products/btpzplcebq3erxkkkuum.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422347/shopco_products/wok7idpmyfnd1rpd69no.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422354/shopco_products/p7qrn9mefwyvglyytqka.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422368/shopco_products/tdzjo5zmsf3sxd9hdhnw.webp":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422400/shopco_products/ouit1korijnguxsvmoys.webp",
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422417/shopco_products/ttcjosfh9ofpri1idhip.jpg":
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422439/shopco_products/sbrxjomzg1xsy4avnnbi.jpg",
};
function editorialPhoto(p) {
  const url = angles[p.image];
  return url &&
    p.allImages?.some((img) => img.url === url && (!img.color || img.color === coverColor(p)))
    ? url
    : p.image;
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
  if (!color || color === coverColor(p)) return editorialPhoto(p);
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
