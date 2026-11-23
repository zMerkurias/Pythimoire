# Property tests for ENGINE §7: random legal play over many seeds.
extends RefCounted

const H = preload("res://tests/helpers.gd")
const CE = preload("res://engine/combat/combat_engine.gd")

const SEEDS := 40
const MAX_STEPS := 400


func _candidates(st: Dictionary) -> Array:
	match st["phase"]:
		"PLAYER_CHOOSE":
			return [H.choose("opening"), H.choose("attack"), H.choose("defense"), H.rage()]
		"PLAYER_QUESTION", "ENEMY_QTE":
			return [H.ans(H.RIGHT, 30.0), H.ans(H.WRONG, 30.0), H.hint(1), H.hint(2), H.hint(4), H.timeout()]
		"AWAIT_END_TURN":
			return [H.end_turn()]
		"ENEMY_START":
			return [H.nxt()]
	return []


## Plays one fight with a separate chooser RNG; returns {log, final, violations}.
func _play(seed: int, difficulty: String) -> Dictionary:
	var cfg := H.fixture()
	cfg["hp"]["player"] = 6
	cfg["hp"]["enemy"]["golem"] = 8
	var setup := H.setup({"config": cfg, "difficulty": difficulty, "player_initiative": seed % 2 == 0})
	var r := CE.start(setup, seed)
	var st: Dictionary = r["state"]
	var log: Array = r["events"].duplicate()
	var chooser := RandomNumberGenerator.new()
	chooser.seed = seed * 31 + 1
	var bad := []
	var fcfg: Dictionary = cfg["fairy"]["lumi"]
	for i in range(MAX_STEPS):
		if st["phase"] == "ENDED":
			break
		var cands := _candidates(st)
		var act: Dictionary = cands[chooser.randi_range(0, cands.size() - 1)]
		var before := var_to_str(st)
		var out := CE.step(st, act)
		if var_to_str(st) != before:
			bad.append("I2 input mutated")
		if out["events"].is_empty():
			if out["state"] != st:
				bad.append("I2 rejected action changed state")
			continue
		var prev_turn: int = st["turn"]
		st = out["state"]
		log.append_array(out["events"])
		var mp: int = st["fairy"]["mp"]
		if mp < int(fcfg["mp_min"]) or mp > int(fcfg["mp_max"]):
			bad.append("I6 mp out of range %d" % mp)
		if st["fairy"]["asleep"] != (mp <= 0):
			bad.append("I6 asleep flag %s at mp %d" % [st["fairy"]["asleep"], mp])
		if st["enemy"]["stun"] > 2:
			bad.append("I11 stun stacked to %d" % st["enemy"]["stun"])
		if st["player"]["hp"] < 0 or st["enemy"]["hp"] < 0:
			bad.append("negative HP")
		var turn_ends := H.of_type(out["events"], "turn_ended").size()
		if st["turn"] != prev_turn + turn_ends:
			bad.append("I4 turn moved without turn_ended")
		var odd: bool = st["turn"] % 2 == 1
		if st["phase"] in ["PLAYER_CHOOSE", "PLAYER_QUESTION", "AWAIT_END_TURN"] and not odd:
			bad.append("I4 player phase on even turn")
		if st["phase"] in ["ENEMY_START", "ENEMY_QTE"] and odd:
			bad.append("I4 enemy phase on odd turn")
		var types: Array = out["events"].map(func(e): return e["type"])
		var end_at := types.find("combat_ended")
		if end_at != -1 and end_at != types.size() - 1:
			bad.append("I15 events after combat_ended")
		if act["type"] == "timeout" and st["phase"] != "ENEMY_START" and prev_turn == st["turn"]:
			if H.of_type(out["events"], "chrono_charged").size() > 0:
				bad.append("I5 poke charged Chrono")
		for e in out["events"]:
			if e["type"] == "parry" and e.get("move_id", "") == "slam":
				bad.append("I9 parried a special")
		var records := H.of_type(out["events"], "answer_resolved").size()
		if records > 1:
			bad.append("I3 more than one answer resolved in a step")
	if st["phase"] == "ENDED" and not CE.step(st, H.nxt())["events"].is_empty():
		bad.append("I3 ENDED accepted an action")
	var answers := H.of_type(log, "answer_resolved").size()
	if answers != st["log"].size():
		bad.append("I3 %d answers vs %d records" % [answers, st["log"].size()])
	return {"log": log, "final": st, "violations": bad}


func test_invariants_random_play(t) -> void:
	var ended := 0
	for seed in range(1, SEEDS + 1):
		for diff in ["normal", "casual"]:
			var res := _play(seed, diff)
			for v in res["violations"]:
				t.ok(false, "seed %d %s: %s" % [seed, diff, v])
			if res["final"]["phase"] == "ENDED":
				ended += 1
	t.ok(ended > SEEDS, "most random fights reach an end (%d of %d)" % [ended, SEEDS * 2])


func test_i1_determinism(t) -> void:
	for seed in [3, 17, 99]:
		var a := _play(seed, "normal")
		var b := _play(seed, "normal")
		t.eq(var_to_str(a["log"]), var_to_str(b["log"]), "seed %d replays identically" % seed)
		t.eq(var_to_str(a["final"]), var_to_str(b["final"]), "seed %d same final state" % seed)
	var x := _play(5, "normal")
	var y := _play(6, "normal")
	t.ok(var_to_str(x["log"]) != var_to_str(y["log"]), "different seeds differ")
