# ENGINE §2, §5.3, §5.4: rounding, pipeline, shield and rescue order.
extends RefCounted

const H = preload("res://tests/helpers.gd")
const Dmg = preload("res://engine/combat/damage.gd")
const CE = preload("res://engine/combat/combat_engine.gd")


func _state(over: Dictionary = {}) -> Dictionary:
	return CE.start(H.setup(over), 1)["state"]


func test_units_and_rounding(t) -> void:
	var cfg := H.fixture()
	t.eq(Dmg.hp_units(4.0), 8, "4 HP = 8 units")
	t.eq(Dmg.hit_units(4, [1, 2], false, cfg), 2, "2 HP under guard = 1 HP")
	t.eq(Dmg.hit_units(2, [1, 2], false, cfg), 1, "1 HP under guard = 0.5 HP")
	t.eq(Dmg.hit_units(1, [1, 2], false, cfg), 1, "0.5 HP under guard rounds up to 0.5")
	t.eq(Dmg.hit_units(2, [1, 1], true, cfg), 4, "vulnerable doubles")
	t.eq(Dmg.hit_units(2, [1, 2], true, cfg), 2, "guard then vulnerable")
	t.eq(Dmg.hit_units(4, [0, 1], true, cfg), 0, "parry blocks all")


func test_c04_shield_absorbs_first(t) -> void:
	var s := _state()
	s["player"]["shield"] = 2
	var ev := []
	var units := Dmg.hit_units(4, [1, 2], false, s["config"])
	Dmg.apply(s, ev, "player", units, "strike", 4)
	t.eq(s["player"]["shield"], 0, "1 HP of shield used")
	t.eq(s["player"]["hp"], 8, "HP untouched")
	t.eq(ev[0]["shield_absorbed"], 2, "event reports absorption")


func test_c10_dawn_then_chrono_then_loss(t) -> void:
	var s := _state()
	s["fairy"]["mp"] = 6
	s["chrono"]["charge_pct"] = 100
	var ev := []
	var r1 := Dmg.apply(s, ev, "player", 8, "x", 8)
	t.ok(r1["rescued"] and not r1["ended"], "first lethal rescued")
	t.eq(H.of_type(ev, "rescued")[0]["by"], "dawn", "Dawn first")
	t.eq(s["player"]["hp"], 4, "stand up at 50% of 4 HP = 2 HP")
	t.eq(s["fairy"]["mp"], 1, "Dawn costs 5 MP")
	var r2 := Dmg.apply(s, ev, "player", 8, "x", 8)
	t.ok(r2["rescued"], "second lethal rescued")
	t.eq(H.of_type(ev, "rescued")[1]["by"], "chrono", "Chrono last")
	var r3 := Dmg.apply(s, ev, "player", 8, "x", 8)
	t.ok(r3["ended"], "third lethal ends the fight")
	t.eq(s["outcome"], "loss", "loss")
	t.eq(ev[-1]["type"], "combat_ended", "combat_ended is the last event")


func test_rescue_rounds_up_to_half_heart(t) -> void:
	var cfg := H.fixture()
	cfg["hp"]["player"] = 4.5
	var s: Dictionary = CE.start(H.setup({"config": cfg}), 1)["state"]
	s["fairy"]["mp"] = 5
	Dmg.apply(s, [], "player", 9, "x", 9)
	t.eq(s["player"]["hp"], 5, "4.5 max HP stands up with 2.5 HP")


func test_dawn_needs_full_cost_and_chrono_needs_full_charge(t) -> void:
	var s := _state()
	s["fairy"]["mp"] = 4
	s["chrono"]["charge_pct"] = 80
	var r := Dmg.apply(s, [], "player", 8, "x", 8)
	t.ok(r["ended"], "4 MP and 80% Chrono cannot rescue")
