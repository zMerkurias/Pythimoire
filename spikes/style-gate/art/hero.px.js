// Style-gate option A: original archer hero, 3/4 front (facing down-right), 22x34 px.
// Back view (up-left) is a separate sprite; the other two diagonals are mirrors.
pal({
  k: "#1b1630", s: "#f2c9a0", S: "#c98f6c", h: "#6b3e2e", H: "#4a2a22",
  g: "#7fbf5a", G: "#4c8a44", D: "#2f5e3a", b: "#8a5a3a", B: "#5c3a28",
  p: "#5a5f8a", P: "#3d4066", y: "#f2c94c", w: "#fff6e0",
})
ramps("kDGg", "kHh", "kSs", "kBb", "kPp")

const body = [
  // cape behind the body, bow and quiver strap
  poly([5, 13, 12, 13, 11, 27, 3, 27], "G"),
  line(4, 8, 3, 15, "b"), line(3, 15, 4, 23, "b"), line(5, 8, 5, 23, "w"),
  // leather tunic, belt and buckle
  rect(8, 14, 8, 10, "b"), vline(8, 14, 10, "B"), hline(8, 19, 8, "B"), px(13, 19, "y"),
  line(9, 14, 15, 20, "B"),
  // sleeves and hands
  rect(6, 14, 2, 7, "G"), rect(16, 14, 2, 7, "g"), rect(6, 21, 2, 2, "S"), rect(16, 21, 2, 2, "s"),
  // hood with the face set right of centre for the 3/4 turn
  ellipse(11, 8, 5, 5, "G"), px(6, 11, "G"), px(5, 12, "G"),
  rect(10, 6, 5, 5, "s"), rect(10, 10, 5, 1, "S"), rect(10, 5, 5, 2, "h"), px(10, 7, "h"),
  px(12, 8, "k"), px(14, 8, "k"),
  clip([12, 0, 10, 34], recolor({ G: "g" })),   // sun from the right
]
const legs = (l, r) => [rect(8, 26 + l, 3, 5 - l, "P"), rect(12, 26 + r, 3, 5 - r, "p"),
  rect(8, 31, 3, 2, "B"), rect(12, 31, 3, 2, "B")]
const wipeLegs = rect(7, 26, 9, 8, "_")

anim("hero_a_walk", { w: 22, h: 34, outline: "k", fps: 8 }, ...body, ...legs(0, 0),
  frame(),
  frame(wipeLegs, ...legs(0, 2)),
  frame(),
  frame(wipeLegs, ...legs(2, 0)))

sprite("hero_a_idle", { w: 22, h: 34, outline: "k" }, ...body, ...legs(0, 0))

// Back 3/4 (walking away, up-left): hood and cloak only, bow across the back.
sprite("hero_a_back", { w: 22, h: 34, outline: "k" },
  rect(6, 14, 2, 7, "G"), rect(16, 14, 2, 7, "g"),
  poly([7, 12, 17, 12, 18, 27, 6, 27], "G"), ellipse(12, 8, 5, 5, "G"),
  line(7, 8, 17, 22, "b"), line(8, 8, 18, 22, "w"), rect(14, 13, 3, 6, "B"),
  clip([12, 0, 10, 34], recolor({ G: "g" })),
  ...legs(0, 0))
