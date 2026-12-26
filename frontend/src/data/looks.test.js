import { campaign, studioPhotos, photo, units, newest, searchMatch, coverColor } from "./looks";
const item = {
  image: "navy.webp",
  name: "Waffle   Tee",
  category: "T-Shirts",
  colors: ["red", "navy"],
  allImages: [
    { url: "navy.webp", color: "navy" },
    { url: "red.webp", color: "red" },
  ],
  colorStock: { navy: { M: 2, L: 3 }, red: { M: 0, L: 4 } },
};
test("shows the chosen cover and switches to the correct variant photo", () => {
  expect(coverColor(item)).toBe("navy");
  expect(photo(item)).toBe("navy.webp");
  expect(photo(item, "red")).toBe("red.webp");
});
test("sums all stock and handles missing stock", () => {
  expect(units(item)).toBe(9);
  expect(units({})).toBe(0);
});
test("search handles inconsistent spacing, case and categories", () => {
  expect(searchMatch(item, "WAFFLE tee")).toBe(true);
  expect(searchMatch(item, "shirts")).toBe(true);
  expect(searchMatch(item, "jeans")).toBe(false);
});
test("featured arrivals come first without mutating the catalog", () => {
  const items = [
    { createdAt: "2024-01-01" },
    { createdAt: "2022-01-01", isNewArrival: true },
    { createdAt: "2026-01-01" },
  ];
  const output = newest(items);
  expect(output).toEqual([items[1], items[2], items[0]]);
});
test("campaign photos stay tied to the original cover and correct colour", () => {
  const image =
    "https://res.cloudinary.com/dbaaobpx/image/upload/v1784421901/shopco_products/eytfux2hpe2nxg8pe9zg.webp";
  const piece = {
    image,
    colors: ["#020204", "white"],
    allImages: [{ color: "white", url: "white.jpg" }],
  };
  expect(photo(piece)).toBe("/field/0.webp");
  expect(campaign(piece).photos[1]).toBe("/field/0-alt.webp");
  expect(studioPhotos(piece)).toEqual([image]);
  expect(campaign(piece, "white")).toBeNull();
  expect(photo(piece, "white")).toBe("white.jpg");
  expect(photo({ ...piece, image: "new.jpg" })).toBe("new.jpg");
});
