# Shared fixtures for engine tests. Tests may read files; the engine may not.
extends RefCounted

const CE = preload("res://engine/combat/combat_engine.gd")

const RIGHT := 0
const WRONG := 1


static func fixture() -> Dictionary:
	var f := FileAccess.open("res://engine/config/combat_fixture.json", FileAccess.READ)
	return JSON.parse_string(f.get_as_text())


static func setup(overrides: Dictionary = {}) -> Dictionary:
	var qs := {}
	var queue := []
	for i in range(40):
		var id := "q%d" % i
		qs[id] = {"correct": RIGHT, "subcat": "vars"}
		queue.append(id)
	var s := {"config": fixture(), "questions": qs, "queue": queue, "difficulty": "normal",
		"enemy_id": "golem", "player_initiative": true, "combat_id": "test"}
	s.merge(overrides, true)
	return s


## Runs actions in order; every action must be accepted. Returns
## {state, events (all), rejected: [index]}.
static func run(setup_d: Dictionary, actions: Array, seed: int = 7) -> Dictionary:
	var r := CE.start(setup_d, seed)
	var state: Dictionary = r["state"]
	var all: Array = r["events"].duplicate()
	var rejected := []
	for i in range(actions.size()):
		var out := CE.step(state, actions[i])
		if out["events"].is_empty():
			rejected.append(i)
		state = out["state"]
		all.append_array(out["events"])
	return {"state": state, "events": all, "rejected": rejected}


static func of_type(events: Array, type: String) -> Array:
	return events.filter(func(e): return e["type"] == type)


static func damage_to(events: Array, target: String) -> Array:
	return of_type(events, "damage_dealt").filter(func(e): return e["target"] == target)


static func at_turn(events: Array, turn: int) -> Array:
	return events.filter(func(e): return e["turn"] == turn)


# Action shorthands.
static func choose(kind: String) -> Dictionary:
	return {"type": "choose", "kind": kind}

static func rage() -> Dictionary:
	return {"type": "choose", "kind": "skill", "skill_id": "rage"}

static func ans(pick: int, elapsed: float = 600.0) -> Dictionary:
	return {"type": "answer", "pick": pick, "elapsed_s": elapsed}

static func hint(level: int) -> Dictionary:
	return {"type": "hint", "level": level}

static func nxt() -> Dictionary:
	return {"type": "next"}

static func end_turn() -> Dictionary:
	return {"type": "end_turn"}

static func timeout() -> Dictionary:
	return {"type": "timeout"}
