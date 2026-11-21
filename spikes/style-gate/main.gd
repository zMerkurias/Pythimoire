# Style-gate spike (docs/v2/ROADMAP.md §1): one original river meadow, an elevated diagonal camera,
# and two character techniques in the same light. Everything is built in code so the spike is a
# single reviewable file. Not gameplay: no input, no collision.
#
#   godot --path spikes/style-gate                      -> interactive view (1/2 = option A/B)
#   godot --path spikes/style-gate -- --capture --out=<dir>   -> screenshots + perf.json, then quit
extends Node3D

const SEED := 20261122
const HERO := Vector3(2.4, 0.0, 3.4)
const CAM_OFFSET := Vector3(7.0, 12.0, 7.0)   # yaw 45°, pitch ~50°
const WATER_Y := -0.42

var rng := RandomNumberGenerator.new()
var noise := FastNoiseLite.new()
var cam: Camera3D
var hero_a: Node3D
var hero_b: Node3D
var lineup_a: Node3D
var lineup_b: Node3D
var path_pts := [
	[Vector2(2.6, 6.0), Vector2(2.4, 3.6), Vector2(1.0, 2.0), Vector2(1.0, -3.2), Vector2(-2.5, -4.0), Vector2(-6.2, -1.9)],
	[Vector2(1.0, -3.2), Vector2(2.6, -5.6), Vector2(3.4, -7.2)],
	[Vector2(1.0, 2.0), Vector2(-2.0, 2.6), Vector2(-4.2, 2.9)],
]

func _ready() -> void:
	rng.seed = SEED
	noise.seed = SEED
	noise.frequency = 0.08
	_build_env()
	_build_ground()
	_build_water()
	_build_bridge(1.0)
	_build_house(Vector3(-7.0, 0, -3.2))
	_build_shrine(Vector3(3.6, 0, -8.2))
	_build_camp(Vector3(-5.0, 0, 3.0))
	_scatter()
	hero_a = _hero_a(0)
	hero_b = _hero_b(deg_to_rad(80))
	hero_a.position = _on_ground(HERO)
	hero_b.position = _on_ground(HERO)
	add_child(hero_a)
	add_child(hero_b)
	lineup_a = _lineup(true)
	lineup_b = _lineup(false)
	cam = Camera3D.new()
	cam.fov = 38
	add_child(cam)
	var args := OS.get_cmdline_user_args()
	if "--capture" in args:
		_capture(args)
	else:
		_frame("a", 1.0, true)

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed:
		if e.keycode == KEY_1: _frame("a", 1.0, true)
		if e.keycode == KEY_2: _frame("b", 1.0, true)

# ---------- shots ----------

func _frame(variant: String, zoom: float, dof: bool, lineup := false) -> void:
	hero_a.visible = variant == "a" and not lineup
	hero_b.visible = variant == "b" and not lineup
	lineup_a.visible = lineup and variant == "a"
	lineup_b.visible = lineup and variant == "b"
	var focus := _on_ground(HERO) + Vector3(0, 0.6, 0)
	if zoom >= 1.0:
		focus = Vector3(0.2, 0.0, 0.2)
	cam.position = focus + CAM_OFFSET * zoom
	cam.look_at(focus, Vector3.UP)
	var attr := CameraAttributesPractical.new()
	attr.dof_blur_far_enabled = dof
	attr.dof_blur_far_distance = 22.0
	attr.dof_blur_far_transition = 12.0
	attr.dof_blur_near_enabled = dof
	attr.dof_blur_near_distance = 9.0
	attr.dof_blur_near_transition = 5.0
	attr.dof_blur_amount = 0.06
	cam.attributes = attr

func _capture(args: PackedStringArray) -> void:
	var out := ProjectSettings.globalize_path("res://shots")
	for a in args:
		if a.begins_with("--out="): out = a.substr(6)
	DirAccess.make_dir_recursive_absolute(out)
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	var shots := [
		["a_wide", "a", 1.0, true, false], ["b_wide", "b", 1.0, true, false],
		["a_close", "a", 0.38, false, false], ["b_close", "b", 0.38, false, false],
		["a_facings", "a", 0.42, false, true], ["b_facings", "b", 0.42, false, true],
	]
	var perf := {
		"adapter": RenderingServer.get_video_adapter_name(),
		"renderer": ProjectSettings.get_setting("rendering/renderer/rendering_method"),
		"godot": Engine.get_version_info().string,
		"resolution": str(get_viewport().get_visible_rect().size),
	}
	for s in shots:
		_frame(s[1], s[2], s[3], s[4])
		for i in 20: await get_tree().process_frame
		var t0 := Time.get_ticks_usec()
		var n := 240
		for i in n: await get_tree().process_frame
		var ms := float(Time.get_ticks_usec() - t0) / 1000.0 / n
		perf[s[0]] = {
			"avg_frame_ms": snappedf(ms, 0.01),
			"draw_calls": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
			"primitives": Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
		}
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(out.path_join(s[0] + ".png"))
	var f := FileAccess.open(out.path_join("perf.json"), FileAccess.WRITE)
	f.store_string(JSON.stringify(perf, "  "))
	f.close()
	get_tree().quit()

# ---------- terrain ----------

func _river_z(x: float) -> float:
	return -0.8 + 1.0 * sin(x * 0.22)

func _path_dist(p: Vector2) -> float:
	var best := 1e9
	for line in path_pts:
		for i in line.size() - 1:
			best = min(best, _seg_dist(p, line[i], line[i + 1]))
	return best

func _seg_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab := b - a
	var t: float = clamp((p - a).dot(ab) / ab.length_squared(), 0.0, 1.0)
	return p.distance_to(a + ab * t)

func _height(x: float, z: float) -> float:
	var h := noise.get_noise_2d(x, z) * 0.35
	h += 1.6 * exp(-(pow(x + 11.0, 2) + pow(z + 10.0, 2)) / 24.0)   # hill behind the house
	h += 1.2 * exp(-(pow(x - 10.0, 2) + pow(z + 12.0, 2)) / 30.0)
	var d: float = abs(z - _river_z(x))
	if d < 2.3:
		h = lerp(h, -0.95, smoothstep(2.3, 1.1, d))
	return h

func _on_ground(p: Vector3) -> Vector3:
	return Vector3(p.x, _height(p.x, p.z), p.z)

func _ground_color(x: float, z: float, y: float) -> Color:
	var d: float = abs(z - _river_z(x))
	if y < WATER_Y + 0.05: return Color("#6f7d5c")
	if d < 2.15 and y < 0.0: return Color("#c9b27c")
	var pd := _path_dist(Vector2(x, z))
	if pd < 0.75: return Color("#b8925f").lerp(Color("#a67f52"), rng.randf() * 0.6)
	if pd < 0.95: return Color("#9aa65a")
	var n := noise.get_noise_2d(x * 2.3 + 40.0, z * 2.3)
	var g := Color("#6fae4f").lerp(Color("#8cc461"), clamp(n + 0.5, 0.0, 1.0))
	return g.lerp(Color("#5a9446"), rng.randf() * 0.25)

func _build_ground() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var step := 0.6
	var half := 18.0
	var cells := int(half * 2.0 / step)
	for i in cells:
		for j in cells:
			var x0 := -half + i * step
			var z0 := -half + j * step
			var jitter := func(x: float, z: float) -> Vector3:
				var jx := noise.get_noise_2d(x * 7.0, z * 7.0) * step * 0.25
				var jz := noise.get_noise_2d(z * 7.0 + 9.0, x * 7.0) * step * 0.25
				return Vector3(x + jx, _height(x + jx, z + jz), z + jz)
			var p00: Vector3 = jitter.call(x0, z0)
			var p10: Vector3 = jitter.call(x0 + step, z0)
			var p01: Vector3 = jitter.call(x0, z0 + step)
			var p11: Vector3 = jitter.call(x0 + step, z0 + step)
			for tri in [[p00, p10, p11], [p00, p11, p01]]:
				var c: Vector3 = (tri[0] + tri[1] + tri[2]) / 3.0
				var col := _ground_color(c.x, c.z, c.y)
				var n: Vector3 = (tri[2] - tri[0]).cross(tri[1] - tri[0]).normalized()
				if n.y < 0: n = -n
				for v in tri:
					st.set_color(col)
					st.set_normal(n)
					st.add_vertex(v)
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 1.0
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mat
	add_child(mi)

func _build_water() -> void:
	var m := PlaneMesh.new()
	m.size = Vector2(36, 36)
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.30, 0.62, 0.80, 0.78)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.roughness = 0.08
	mat.metallic_specular = 0.7
	mat.emission_enabled = true
	mat.emission = Color("#1d4a66")
	mat.emission_energy_multiplier = 0.25
	var mi := MeshInstance3D.new()
	mi.mesh = m
	mi.material_override = mat
	mi.position.y = WATER_Y
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)

# ---------- props ----------

func _mat(c: String, rough := 0.9, emit := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(c)
	m.roughness = rough
	if emit > 0.0:
		m.emission_enabled = true
		m.emission = Color(c)
		m.emission_energy_multiplier = emit
	return m

# Flat-shaded copy of a primitive: the low-poly look.
func _facet(mesh: PrimitiveMesh) -> ArrayMesh:
	var arr := mesh.get_mesh_arrays()
	var v: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var nn: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var idx: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in range(0, idx.size(), 3):
		var a := v[idx[i]]
		var b := v[idx[i + 1]]
		var c := v[idx[i + 2]]
		var n := (c - a).cross(b - a).normalized()
		if n.dot(nn[idx[i]] + nn[idx[i + 1]] + nn[idx[i + 2]]) < 0: n = -n
		for p in [a, b, c]:
			st.set_normal(n)
			st.add_vertex(p)
	return st.commit()

func _add(mesh: Mesh, mat: Material, pos: Vector3, rot := Vector3.ZERO, scl := Vector3.ONE, parent: Node = self) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = mat
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	parent.add_child(mi)
	return mi

func _box(x: float, y: float, z: float) -> BoxMesh:
	var b := BoxMesh.new()
	b.size = Vector3(x, y, z)
	return b

func _sphere(r: float, seg := 7, rings := 4) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	return s

func _cyl(top: float, bottom: float, h: float, seg := 8) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.top_radius = top
	c.bottom_radius = bottom
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	return c

func _build_bridge(x: float) -> void:
	var z0 := _river_z(x) - 2.4
	var plank_a := _mat("#9a6b45")
	var plank_b := _mat("#86593a")
	var beam := _mat("#5c3a28")
	for i in 12:
		var z := z0 + 0.21 + i * 0.4
		var arch := 0.35 * sin(PI * float(i) / 11.0)
		_add(_box(1.7, 0.09, 0.36), plank_a if i % 2 == 0 else plank_b, Vector3(x, 0.12 + arch, z), Vector3(0, 0, rng.randf_range(-0.03, 0.03)))
	for side in [-0.9, 0.9]:
		for i in 4:
			var z := z0 + 0.3 + i * 1.45
			var arch := 0.35 * sin(PI * (z - z0) / 4.8)
			_add(_box(0.12, 0.8, 0.12), beam, Vector3(x + side, 0.45 + arch, z))
		for i in 3:
			var za := z0 + 0.3 + i * 1.45
			var arch := 0.35 * sin(PI * (za + 0.72 - z0) / 4.8)
			_add(_box(0.08, 0.08, 1.5), beam, Vector3(x + side, 0.8 + arch, za + 0.72), Vector3(0.0, 0, 0))

func _build_house(p: Vector3) -> void:
	p = _on_ground(p)
	var wall := _mat("#efe3c8")
	var wood := _mat("#5c3a28")
	_add(_box(4.4, 2.3, 3.2), wall, p + Vector3(0, 1.15, 0))
	for cx in [-2.15, 2.15]:
		for cz in [-1.55, 1.55]:
			_add(_box(0.2, 2.4, 0.2), wood, p + Vector3(cx, 1.2, cz))
	_add(_box(4.5, 0.18, 0.2), wood, p + Vector3(0, 2.3, 1.6))
	_add(_box(0.2, 0.18, 3.3), wood, p + Vector3(2.2, 2.3, 0))
	var roof := PrismMesh.new()
	roof.size = Vector3(3.9, 1.5, 5.1)
	_add(_facet(roof), _mat("#c8643c"), p + Vector3(0, 3.1, 0), Vector3(0, PI / 2, 0))
	_add(_box(0.45, 1.1, 0.45), _mat("#8f8a80"), p + Vector3(1.2, 3.5, -0.6))
	_add(_box(0.8, 1.4, 0.08), wood, p + Vector3(0.6, 0.7, 1.62))
	for wx in [-1.2]:
		_add(_box(0.7, 0.55, 0.06), _mat("#f2d98a", 0.5, 0.6), p + Vector3(wx, 1.35, 1.62))
	_add(_box(0.06, 0.55, 0.7), _mat("#f2d98a", 0.5, 0.6), p + Vector3(2.22, 1.35, 0.3))
	for i in 5:   # fence toward the river
		var fp := _on_ground(p + Vector3(-2.6, 0, -1.8 + i * 0.9))
		_add(_box(0.1, 0.7, 0.1), wood, fp + Vector3(0, 0.35, 0))
		if i < 4: _add(_box(0.06, 0.07, 0.9), wood, fp + Vector3(0, 0.55, 0.45))

func _build_shrine(p: Vector3) -> void:
	p = _on_ground(p)
	var stone := _mat("#a7a49a")
	_add(_facet(_cyl(2.1, 2.3, 0.3, 10)), stone, p + Vector3(0, 0.12, 0))
	for i in 6:
		var a := TAU * i / 6.0
		var h := 1.4 + 0.3 * (i % 2)
		_add(_facet(_cyl(0.18, 0.26, h, 5)), _mat("#8f8c84"), p + Vector3(cos(a) * 1.75, 0.27 + h / 2.0, sin(a) * 1.75), Vector3(0, a, rng.randf_range(-0.08, 0.08)))
	var glow := _mat("#7fe0ff", 0.3, 3.0)
	_add(_facet(_sphere(0.32, 4, 2)), glow, p + Vector3(0, 1.4, 0), Vector3.ZERO, Vector3(1, 2.2, 1))
	var ring := TorusMesh.new()
	ring.inner_radius = 1.0
	ring.outer_radius = 1.08
	_add(ring, _mat("#7fe0ff", 0.3, 1.6), p + Vector3(0, 0.29, 0), Vector3.ZERO, Vector3(1, 0.2, 1))
	var l := OmniLight3D.new()
	l.light_color = Color("#7fe0ff")
	l.light_energy = 1.6
	l.omni_range = 5.0
	l.position = p + Vector3(0, 1.6, 0)
	add_child(l)

func _build_camp(p: Vector3) -> void:
	p = _on_ground(p)
	for i in 7:
		var a := TAU * i / 7.0
		_add(_facet(_sphere(0.16, 5, 3)), _mat("#7d7f7a"), p + Vector3(cos(a) * 0.45, 0.06, sin(a) * 0.45))
	var log_m := _mat("#6b4a32")
	for i in 3:
		_add(_cyl(0.07, 0.07, 0.8, 6), log_m, p + Vector3(0, 0.12, 0), Vector3(PI / 2 - 0.25, TAU * i / 3.0, 0))
	_add(_facet(_cyl(0.0, 0.22, 0.55, 5)), _mat("#ffb347", 0.4, 4.0), p + Vector3(0, 0.38, 0))
	var l := OmniLight3D.new()
	l.light_color = Color("#ffb066")
	l.light_energy = 1.4
	l.omni_range = 4.0
	l.position = p + Vector3(0, 0.8, 0)
	add_child(l)
	var tent := PrismMesh.new()
	tent.size = Vector3(1.9, 1.4, 2.2)
	_add(_facet(tent), _mat("#d9c7a0"), _on_ground(p + Vector3(-1.6, 0, -1.4)) + Vector3(0, 0.7, 0), Vector3(0, 0.5, 0))

func _tree(p: Vector3, s: float) -> void:
	p = _on_ground(p)
	_add(_facet(_cyl(0.12, 0.2, 1.6, 6)), _mat("#6b4a32"), p + Vector3(0, 0.8, 0) * s, Vector3.ZERO, Vector3.ONE * s)
	var greens := ["#4f8f3f", "#64a64a", "#3f7a3a", "#73b352"]
	for k in 3:
		var off := Vector3(rng.randf_range(-0.45, 0.45), 1.9 + k * 0.45, rng.randf_range(-0.45, 0.45)) * s
		var r := rng.randf_range(0.75, 1.1) * s * (1.0 - k * 0.15)
		_add(_facet(_sphere(r, 7, 4)), _mat(greens[rng.randi() % greens.size()]), p + off, Vector3(0, rng.randf() * TAU, 0), Vector3(1, 0.85, 1))

func _free_spot(x: float, z: float, clear: float) -> bool:
	if abs(z - _river_z(x)) < 2.6: return false
	if _path_dist(Vector2(x, z)) < clear: return false
	for c in [Vector2(-7, -3.2), Vector2(3.6, -8.2), Vector2(-5.4, 2.4), Vector2(HERO.x, HERO.z)]:
		if Vector2(x, z).distance_to(c) < 3.4: return false
	return true

func _scatter() -> void:
	var placed := 0
	while placed < 46:
		var x := rng.randf_range(-17, 17)
		var z := rng.randf_range(-17, 17)
		if _free_spot(x, z, 1.8):
			_tree(Vector3(x, 0, z), rng.randf_range(0.8, 1.3))
			placed += 1
	var rock := _mat("#8a8f8a")
	var moss := _mat("#7a8a6a")
	for i in 26:
		var x := rng.randf_range(-15, 15)
		var z := rng.randf_range(-15, 15)
		if _path_dist(Vector2(x, z)) < 1.0: continue
		var r := rng.randf_range(0.25, 0.7)
		_add(_facet(_sphere(r, 6, 3)), rock if i % 3 else moss, _on_ground(Vector3(x, 0, z)), Vector3(0, rng.randf() * TAU, 0), Vector3(1.0, rng.randf_range(0.5, 0.8), rng.randf_range(0.7, 1.0)))
	_multi(_facet(_cyl(0.0, 0.07, 0.34, 4)), 1800, ["#5f9e45", "#7cbf58", "#4e8a3c"], func(x: float, z: float) -> bool:
		return abs(z - _river_z(x)) > 2.3 and _path_dist(Vector2(x, z)) > 0.9)
	_multi(_facet(_cyl(0.0, 0.035, 0.9, 4)), 260, ["#6f9a48", "#8aa85a"], func(x: float, z: float) -> bool:
		var d: float = abs(z - _river_z(x))
		return d > 1.7 and d < 2.4 and _path_dist(Vector2(x, z)) > 1.2)
	_multi(_facet(_sphere(0.06, 5, 3)), 220, ["#fff6e0", "#f2c94c", "#e58fb0"], func(x: float, z: float) -> bool:
		return abs(z - _river_z(x)) > 2.6 and _path_dist(Vector2(x, z)) > 1.0)

func _multi(mesh: Mesh, count: int, colors: Array, ok: Callable) -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	var xs: Array[Transform3D] = []
	var cs: Array[Color] = []
	var tries := 0
	while xs.size() < count and tries < count * 20:
		tries += 1
		var x := rng.randf_range(-17, 17)
		var z := rng.randf_range(-17, 17)
		if not ok.call(x, z): continue
		var t := Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(0.7, 1.3)), _on_ground(Vector3(x, 0, z)) + Vector3(0, 0.12, 0))
		xs.append(t)
		cs.append(Color(colors[rng.randi() % colors.size()]))
	mm.instance_count = xs.size()
	for i in xs.size():
		mm.set_instance_transform(i, xs[i])
		mm.set_instance_color(i, cs[i])
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 1.0
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = mat
	add_child(mmi)

# ---------- characters ----------

func _tex(name: String) -> ImageTexture:
	var img := Image.load_from_file(ProjectSettings.globalize_path("res://sprites/%s.png" % name))
	return ImageTexture.create_from_image(img)

func _blob(parent: Node3D, w: float) -> void:
	var g := Gradient.new()
	g.set_color(0, Color(0, 0, 0, 0.5))
	g.set_color(1, Color(0, 0, 0, 0))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(0.5, 0.0)
	var d := Decal.new()
	d.texture_albedo = gt
	d.size = Vector3(w, 1.0, w * 0.75)
	d.position.y = 0.3
	d.cull_mask = 1   # characters live on layer 2, so the blob never darkens them
	parent.add_child(d)

# Option A: pixel billboard. 36 px tall -> 1.6 m, upright (Y billboard), lit by the sun, casts a shadow.
func _hero_a(facing: int) -> Node3D:
	var root := Node3D.new()
	var s := Sprite3D.new()
	s.texture = _tex("hero_a_back" if facing >= 2 else "hero_a_idle")
	s.flip_h = facing % 2 == 1
	s.pixel_size = 1.6 / 36.0
	s.billboard = BaseMaterial3D.BILLBOARD_FIXED_Y
	s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	s.shaded = true
	s.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	s.position.y = 0.8
	s.layers = 2
	root.add_child(s)
	_blob(root, 0.8)
	return root

# Option B: stylized chibi built from primitives (placeholder quality; tests scale, light, readability).
func _hero_b(yaw: float) -> Node3D:
	var root := Node3D.new()
	var body := Node3D.new()
	body.rotation.y = yaw
	root.add_child(body)
	var skin := _mat("#f2c9a0", 0.7)
	var green := _mat("#5d9e4c", 0.85)
	var green_d := _mat("#4c8a44", 0.85)
	var leather := _mat("#8a5a3a", 0.8)
	var dark := _mat("#5c3a28", 0.8)
	var pants := _mat("#4a4f7a", 0.85)
	var cap := CapsuleMesh.new()
	for sx in [-0.1, 0.1]:
		cap = CapsuleMesh.new(); cap.radius = 0.075; cap.height = 0.4
		_add(cap, pants, Vector3(sx, 0.22, 0), Vector3.ZERO, Vector3.ONE, body)
		_add(_box(0.14, 0.09, 0.22), dark, Vector3(sx, 0.045, 0.03), Vector3.ZERO, Vector3.ONE, body)
	cap = CapsuleMesh.new(); cap.radius = 0.2; cap.height = 0.52
	_add(cap, leather, Vector3(0, 0.62, 0), Vector3.ZERO, Vector3(1, 1, 0.8), body)
	_add(_cyl(0.205, 0.205, 0.05, 16), dark, Vector3(0, 0.55, 0), Vector3.ZERO, Vector3(1, 1, 0.8), body)
	_add(_box(0.06, 0.05, 0.02), _mat("#f2c94c", 0.4), Vector3(0.04, 0.55, 0.165), Vector3.ZERO, Vector3.ONE, body)
	_add(_box(0.46, 0.6, 0.04), green_d, Vector3(0, 0.62, -0.18), Vector3(0.12, 0, 0), Vector3.ONE, body)
	for sx in [-1.0, 1.0]:
		cap = CapsuleMesh.new(); cap.radius = 0.065; cap.height = 0.38
		_add(cap, green, Vector3(0.26 * sx, 0.64, 0), Vector3(0, 0, 0.18 * sx), Vector3.ONE, body)
		_add(_sphere(0.07, 10, 6), skin, Vector3(0.3 * sx, 0.43, 0.02), Vector3.ZERO, Vector3.ONE, body)
	_add(_sphere(0.3, 20, 12), skin, Vector3(0, 1.12, 0.02), Vector3.ZERO, Vector3.ONE, body)
	_add(_sphere(0.335, 20, 12), green, Vector3(0, 1.15, -0.08), Vector3.ZERO, Vector3.ONE, body)
	_add(_cyl(0.0, 0.13, 0.3, 10), green, Vector3(0, 1.32, -0.33), Vector3(-1.1, 0, 0), Vector3.ONE, body)
	_add(_sphere(0.27, 20, 12), _mat("#6b3e2e", 0.8), Vector3(0, 1.27, 0.07), Vector3(-0.35, 0, 0), Vector3(1, 0.45, 1), body)
	for sx in [-0.1, 0.1]:
		_add(_box(0.05, 0.09, 0.02), _mat("#1b1630", 0.4), Vector3(sx, 1.1, 0.31), Vector3(0, sx * 1.5, 0), Vector3.ONE, body)
	_add(_cyl(0.018, 0.018, 1.0, 6), leather, Vector3(0.05, 0.75, -0.24), Vector3(0, 0, 0.6), Vector3.ONE, body)
	for mi in body.get_children():
		(mi as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		(mi as MeshInstance3D).layers = 2
	_blob(root, 0.8)
	return root

func _lineup(pixel: bool) -> Node3D:
	var root := Node3D.new()
	var screen_right := Vector3(1, 0, -1).normalized()
	var yaw_cam := atan2(CAM_OFFSET.x, CAM_OFFSET.z)
	for k in 4:
		var p := _on_ground(HERO + screen_right * (k - 1.5) * 1.1)
		var h: Node3D
		if pixel:
			h = _hero_a(k)
		else:
			h = _hero_b(yaw_cam + [0.8, -0.8, PI - 0.8, PI + 0.8][k])
		h.position = p
		root.add_child(h)
	root.visible = false
	add_child(root)
	return root

# ---------- light ----------

func _build_env() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color("#7fb6e0")
	sm.sky_horizon_color = Color("#e8e0c8")
	sm.ground_horizon_color = Color("#c8d8a0")
	sm.ground_bottom_color = Color("#5a7a40")
	var sky := Sky.new()
	sky.sky_material = sm
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#a9bccf")
	env.ambient_light_energy = 0.42
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 0.92
	env.glow_enabled = true
	env.glow_intensity = 0.4
	env.glow_bloom = 0.04
	env.ssao_enabled = true
	env.ssao_radius = 1.2
	env.ssao_intensity = 1.4
	env.fog_enabled = true
	env.fog_light_color = Color("#e8e4d0")
	env.fog_density = 0.0015
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.2
	env.adjustment_contrast = 1.05
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, 35, 0)
	sun.light_color = Color("#fff0d6")
	sun.light_energy = 1.45
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 45.0
	sun.shadow_blur = 1.5
	add_child(sun)
