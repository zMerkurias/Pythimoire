# Event emission and seeded RNG helpers for the combat engine.
# Spec: docs/v2/test/ENGINE.md §1, §6.
extends RefCounted


static func emit(state: Dictionary, events: Array, type: String, data: Dictionary = {}) -> void:
	state["seq"] += 1
	var e := {"id": "%d:%d" % [state["seed"], state["seq"]], "seq": state["seq"],
		"turn": state["turn"], "type": type}
	e.merge(data)
	events.append(e)


## Draws an int in [lo, hi] from the RNG stored in the state and saves the
## advanced RNG state back, so the same seed and inputs give the same draws.
static func rand_range(state: Dictionary, lo: int, hi: int) -> int:
	var r := RandomNumberGenerator.new()
	r.seed = state["seed"]
	r.state = state["rng_state"]
	var v := r.randi_range(lo, hi)
	state["rng_state"] = r.state
	return v
