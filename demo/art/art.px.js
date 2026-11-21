pal({ k:"#1b1630", s:"#f2c9a0", G:"#2f5a36", g:"#4c8a44", l:"#8ccf63", b:"#8a5a34", B:"#5a3a20",
  w:"#fff6e0", y:"#f2c94c", P:"#4b3a8f", p:"#7b5cd6", q:"#b8a6ff", c:"#a8e0ec", h:"#6b3e26", H:"#3f2416",
  r:"#9aa0b4", R:"#5d6276", D:"#383b4e", o:"#ff8a3d", O:"#ffd27a", t:"#2a5560", T:"#3f7f86" })
ramps("kDRr", "kGgl", "kPpq")

anim("archer", { outline: "k", fps: 6 }, `
....GGG.....
...GgggG....
..GggggGG.b.
..GgsssG..b.
..GgskssB..b
...Gsss....b
...ggggyg..b
..gggggggsww
..gGgggg...b
..gGgggg...b
...ggygg..b.
...hhhhh..b.
...hh.hh.b..
...hh.hh....
...HH.HH....
..HHH.HHH...`,
  frame(),
  frame(grid(0, 12, "...hh..hh...\n..hh...hh...\n..HH....HH..\n.HHH....HHH.")),
  frame(grid(0, 12, "....hhh.....\n....hhh.....\n....HHH.....\n...HHHH.....")),
  frame(grid(0, 6, "...ggggyg..b\n..gggggsw..b"), grid(9, 7, "w.b")))

anim("noctis", { mx: true, outline: "k", fps: 8 }, `
.....P
qq..Pp
qqqPpp
.qqpks
..qqss
.q.cpp
....cc
.....c`,
  frame(),
  frame(grid(0, 1, "....Pp\n.qqPpp\nqqqpks\nqq.qss")))

anim("golem", { mx: true, outline: "k", fps: 3 }, `
......RRRR
.....Rrrrr
.....RrDoD
.....RrrrD
..RRR.RDDD
.RrrrRRrrr
.RrrRrrrrr
.RrRDrrrOo
.RrRDrrroo
.RrRDDrrrr
.DDD.DRRRR
.rrr.DrrDD
......RrrD
.....RrrD.
.....RrrD.
....DDDD..`,
  glow("oO", { r: 4, strength: 0.45 }),
  frame(), frame(grid(8, 2, "O"), grid(8, 7, "OO")))

sprite("arrow", ".......R.\nwbbbbbbrR\n.......R.")

sprite("pillar", { mx: true, outline: "k" }, `
.RRRR
.Rrrr
..Drr
..Drc
..Drr
..Drr
..Dcr
..Drr
..Drr
.RRRR
RDDDD`, glow("c", { r: 3, strength: 0.6 }))

sprite("tree", { mx: true, outline: "k" }, `
.....GG
...GGgg
..Gggll
.GGgggg
GGgggGg
GgggGGl
.GGgggg
..GGGGg
.....Bb
.....Bb
.....Bb
....BBb`)

sprite("ground", { w: 16, h: 16 }, rect(0,0,16,16,"h"), rect(0,0,16,4,"g"), hline(0,4,16,"G"),
  px(3,4,"g"), px(10,4,"g"), px(11,5,"G"), hline(0,1,16,"l"), px(5,9,"H"), px(6,9,"H"), px(12,12,"H"), px(2,13,"H"))
