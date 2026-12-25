// Key by original image so replaced products and new uploads keep their own photos.
const covers = {
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784421901/shopco_products/eytfux2hpe2nxg8pe9zg.webp": 1,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422018/shopco_products/wuxxqqfgdgkoq0yxbs4q.webp": 2,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422033/shopco_products/mb0tsac7n2jieroef52a.webp": 3,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422061/shopco_products/aucxx73mfyzkflutpp5p.webp": 4,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422091/shopco_products/gvid8k9aqjpjp9ordxge.webp": 5,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422125/shopco_products/wwfrjib0tqrobu1eoumj.webp": 6,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422160/shopco_products/jjnhhp93kwrjgagmvd6z.jpg": 7,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422213/shopco_products/fuqqvi2sldnzohkdknda.webp": 8,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422252/shopco_products/bngppbodwkxcpya4wnam.webp": 9,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422310/shopco_products/znocaf4vf9iekbcia7i1.webp": 10,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422347/shopco_products/wok7idpmyfnd1rpd69no.webp": 11,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422368/shopco_products/tdzjo5zmsf3sxd9hdhnw.webp": 12,
  "https://res.cloudinary.com/dbaaobpx/image/upload/v1784422417/shopco_products/ttcjosfh9ofpri1idhip.jpg": 13,
};

export const look = (p) => (covers[p?.image] ? "/look/" + covers[p.image] + ".webp" : null);
export function coverColor(p) {
  return (
    p.allImages?.find((i) => i.url === p.image)?.color ||
    p.colors?.[0] ||
    Object.keys(p.colorStock || {})[0]
  );
}
export function photo(p, color) {
  if (!p) return "";
  if (!color || color === coverColor(p)) return look(p) || p.image;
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
