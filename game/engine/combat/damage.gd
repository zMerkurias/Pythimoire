# Damage pipeline, rounding and rescue. Pure: operates on the state
# Dictionary handed in by CombatEngine.step (already a deep copy).
# Spec: docs/v2/test/ENGINE.md §2, §5.3, §5.4.
extends RefCounted

const Ev = preload("res://engine/combat/events.gd")


static func ceil_div(a: int, b: int) -> int:
	return ceili(float(a) / float(b))


static func hp_units(hp: float) -> int:
	return int(round(hp * 2.0))


## Units of one hit: ceil(base × def × vuln), rounded up to a half heart.
static func hit_units(base_units: int, def_mult: Array, vulnerable: bool, cfg: Dictionary) -> int:
	var vn: int = int(cfg["mult"]["vulnerable"]) if vulnerable else 1
	return ceil_div(base_units * int(def_mult[0]) * vn, int(def_mult[1]))


## Applies `units` to `target` ("player" or "enemy"): shield first, then HP,
## then rescue or combat end. Returns {"ended": bool, "rescued": bool}.
static func apply(state: Dictionary, events: Array, target: String, units: int,
		source: String, raw: int) -> Dictionary:
	var who: Dictionary = state[target]
	var absorbed: int = mini(who["shield"], units)
	who["shield"] -= absorbed
	var to_hp: int = units - absorbed
	who["hp"] = maxi(0, who["hp"] - to_hp)
	Ev.emit(state, events, "damage_dealt", {
		"target": target, "source": source, "raw": raw, "units": units,
		"shield_absorbed": absorbed, "hp": who["hp"]})
	if who["hp"] > 0:
		return {"ended": false, "rescued": false}
	if target == "enemy":
		_end(state, events, "win")
		return {"ended": true, "rescued": false}
	return _rescue(state, events)


static func _rescue(state: Dictionary, events: Array) -> Dictionary:
	var cfg: Dictionary = state["config"]
	var p: Dictionary = state["player"]
	var fairy: Dictionary = state["fairy"]
	var fcfg: Dictionary = cfg["fairy"][fairy["id"]]
	var restore: int = ceil_div(p["max_hp"] * int(cfg["rescue"]["hp_pct"]), 100)
	if not p["rescues"]["dawn_used"] and fairy["mp"] >= int(fcfg["dawn_cost"]):
		p["rescues"]["dawn_used"] = true
		fairy["mp"] -= int(fcfg["dawn_cost"])
		Ev.emit(state, events, "mp_changed", {"mp": fairy["mp"], "reason": "dawn"})
		p["hp"] = restore
		Ev.emit(state, events, "rescued", {"by": "dawn", "hp": restore})
		if fairy["mp"] <= 0 and not fairy["asleep"]:
			fairy["asleep"] = true
			Ev.emit(state, events, "fairy_slept", {"mp": fairy["mp"]})
		return {"ended": false, "rescued": true}
	if not p["rescues"]["chrono_used"] and state["chrono"]["charge_pct"] >= 100:
		p["rescues"]["chrono_used"] = true
		p["hp"] = restore
		Ev.emit(state, events, "rescued", {"by": "chrono", "hp": restore})
		return {"ended": false, "rescued": true}
	_end(state, events, "loss")
	return {"ended": true, "rescued": false}


static func _end(state: Dictionary, events: Array, outcome: String) -> void:
	state["outcome"] = outcome
	state["phase"] = "ENDED"
	Ev.emit(state, events, "combat_ended", {"outcome": outcome})
