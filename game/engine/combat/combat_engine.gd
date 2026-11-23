# Pure combat rules for the v2 test build. No nodes, no clock, no global RNG.
# start(setup, seed) -> {state, events}; step(state, action) -> {state, events}.
# Spec: docs/v2/test/ENGINE.md. Rules: docs/v2/test/DECISIONS.md, COMBAT.md.
extends RefCounted

const Ev = preload("res://engine/combat/events.gd")
const Dmg = preload("res://engine/combat/damage.gd")

const SCHEMA := 1


## setup: {combat_id (required, unique per fight; prefixes AnswerRecord.rid),
##   config, questions: {id: {correct, echo_of?, subcat?}}, queue: [id],
##   difficulty, enemy_id, player_initiative (default true),
##   enemy_script: [move_id] (optional, consumed before RNG; for tests/tutorials)}
static func start(setup: Dictionary, seed: int) -> Dictionary:
	if typeof(setup.get("combat_id")) != TYPE_STRING or setup["combat_id"] == "":
		return {"state": {}, "events": [], "error": "combat_id required"}
	var cfg: Dictionary = setup["config"].duplicate(true)
	var enemy_id: String = setup.get("enemy_id", "golem")
	var fairy_id: String = setup.get("fairy_id", "lumi")
	var fcfg: Dictionary = cfg["fairy"][fairy_id]
	var difficulty: String = setup.get("difficulty", "normal")
	var r := RandomNumberGenerator.new()
	r.seed = seed
	var p_hp := Dmg.hp_units(float(cfg["hp"]["player"]))
	var e_hp := Dmg.hp_units(float(cfg["hp"]["enemy"][enemy_id]))
	var limit = cfg["timer"][difficulty]
	var state := {
		"schema": SCHEMA, "combat_id": setup["combat_id"], "seed": seed, "rng_state": r.state, "seq": 0, "turn": 1,
		"phase": "PLAYER_CHOOSE", "config": cfg,
		"questions": setup["questions"].duplicate(true),
		"queue": setup["queue"].duplicate(), "queue_pos": 0,
		"difficulty": difficulty,
		"initiative": setup.get("player_initiative", true),
		"timer": {"normal_limit_s": null if limit == null else int(limit)},
		"question": null, "pending_action": null,
		"player": {"hp": p_hp, "max_hp": p_hp, "shield": int(setup.get("player_shield", 0)),
			"guard_until_turn": null, "parry_until_turn": null,
			"ready_turn": {"rage": 0, "counter_stance": 0},
			"rescues": {"dawn_used": false, "chrono_used": false}},
		"fairy": {"id": fairy_id, "mp": int(fcfg["mp_start"]), "asleep": int(fcfg["mp_start"]) <= 0},
		"chrono": {"charge_pct": int(setup.get("chrono_start", 0))},
		"enemy": {"id": enemy_id, "hp": e_hp, "max_hp": e_hp, "shield": 0, "stun": 0,
			"vulnerable": 0, "guard_until_turn": null, "planned": null, "heals_used": 0},
		"enemy_script": setup.get("enemy_script", []).duplicate(), "script_pos": 0,
		"log": [], "outcome": null,
	}
	var events := []
	Ev.emit(state, events, "combat_started", {"enemy": enemy_id, "difficulty": difficulty})
	Ev.emit(state, events, "turn_started", {"side": "player"})
	return {"state": state, "events": events}


static func step(state_in: Dictionary, action: Dictionary) -> Dictionary:
	if why_rejected(state_in, action) != "":
		return {"state": state_in, "events": []}
	var state: Dictionary = state_in.duplicate(true)
	var events := []
	match action["type"]:
		"choose": _choose(state, events, action)
		"hint": _hint(state, events, int(action["level"]))
		"answer": _answer(state, events, int(action["pick"]), float(action["elapsed_s"]))
		"timeout": _timeout(state, events)
		"end_turn": _end_player_turn(state, events)
		"next": _enemy_turn(state, events)
	return {"state": state, "events": events}


## Empty string = valid. Otherwise a short reason for UI and tests.
static func why_rejected(state: Dictionary, action: Dictionary) -> String:
	var phase: String = state["phase"]
	if phase == "ENDED":
		return "ended"
	var t: String = action.get("type", "")
	match t:
		"choose":
			if phase != "PLAYER_CHOOSE":
				return "phase"
			var kind: String = action.get("kind", "")
			var must_open: bool = state["turn"] == 1 and state["initiative"]
			if must_open != (kind == "opening"):
				return "opening_rule"
			if kind == "skill":
				if action.get("skill_id", "") != "rage":
					return "unknown_skill"
				if state["turn"] < state["player"]["ready_turn"]["rage"]:
					return "cooldown"
			elif not kind in ["opening", "attack", "defense"]:
				return "kind"
		"hint":
			if not phase in ["PLAYER_QUESTION", "ENEMY_QTE"]:
				return "phase"
			var level := int(action.get("level", 0))
			if level < 1 or level > 4:
				return "level"
			if state["fairy"]["asleep"] and level != 1:
				return "asleep"
			if not level in state["question"]["bought"]:
				var cost := _hint_cost(state, level)
				if state["fairy"]["mp"] - cost < _fcfg(state)["mp_min"]:
					return "mp"
		"answer":
			if not phase in ["PLAYER_QUESTION", "ENEMY_QTE"]:
				return "phase"
			if state["question"]["resolved"]:
				return "resolved"
			var el = action.get("elapsed_s", null)
			if not (typeof(el) in [TYPE_INT, TYPE_FLOAT]) or float(el) < 0.0:
				return "elapsed"
		"timeout":
			if phase == "ENEMY_QTE":
				return ""
			if phase != "PLAYER_QUESTION":
				return "phase"
			if state["timer"]["normal_limit_s"] == null:
				return "no_timer"
		"end_turn":
			if phase != "AWAIT_END_TURN":
				return "phase"
		"next":
			if phase != "ENEMY_START":
				return "phase"
		_:
			return "type"
	return ""


# --- player turn -----------------------------------------------------------

static func _choose(state: Dictionary, events: Array, action: Dictionary) -> void:
	var kind: String = action["kind"]
	state["pending_action"] = {"kind": kind, "skill_id": action.get("skill_id", "")}
	_present(state, events, "skill" if kind == "skill" else kind, state["timer"]["normal_limit_s"])
	state["phase"] = "PLAYER_QUESTION"


static func _present(state: Dictionary, events: Array, kind: String, limit) -> void:
	var queue: Array = state["queue"]
	var qid: String = queue[state["queue_pos"] % queue.size()]
	state["queue_pos"] += 1
	state["question"] = {"id": qid, "kind": kind, "hint_level": 0, "bought": [],
		"timed_out": false, "resolved": false, "limit_s": limit}
	Ev.emit(state, events, "question_presented", {"id": qid, "kind": kind, "limit_s": limit})


static func _hint(state: Dictionary, events: Array, level: int) -> void:
	var q: Dictionary = state["question"]
	var cost := 0
	if not level in q["bought"]:
		cost = _hint_cost(state, level)
		q["bought"].append(level)
	q["hint_level"] = maxi(q["hint_level"], level)
	var fairy: Dictionary = state["fairy"]
	Ev.emit(state, events, "hint_bought", {"level": level, "cost": cost})
	if cost > 0:
		fairy["mp"] -= cost
		Ev.emit(state, events, "mp_changed", {"mp": fairy["mp"], "reason": "hint"})
	if fairy["mp"] <= 0 and not fairy["asleep"]:
		fairy["asleep"] = true
		Ev.emit(state, events, "fairy_slept", {"mp": fairy["mp"]})


static func _timeout(state: Dictionary, events: Array) -> void:
	if state["phase"] == "ENEMY_QTE":
		_resolve_qte(state, events, -1, -1.0, true)
		return
	var cfg: Dictionary = state["config"]
	var units := int(cfg["poke"]["units"])
	Ev.emit(state, events, "poke", {"units": units})
	state["question"]["timed_out"] = true
	var res := Dmg.apply(state, events, "player", units, "poke", units)
	if res["ended"]:
		return
	var t: Dictionary = cfg["timer"]
	var next_limit := maxi(int(t["floor_s"]), Dmg.ceil_div(state["timer"]["normal_limit_s"], int(t["divisor"])))
	state["timer"]["normal_limit_s"] = next_limit
	state["question"]["limit_s"] = next_limit
	Ev.emit(state, events, "timer_halved", {"limit_s": next_limit})


static func _answer(state: Dictionary, events: Array, pick: int, elapsed_s: float) -> void:
	if state["phase"] == "ENEMY_QTE":
		_resolve_qte(state, events, pick, elapsed_s, false)
		return
	var correct := _record(state, events, pick, elapsed_s, false)
	var cfg: Dictionary = state["config"]
	var t: int = state["turn"]
	var p: Dictionary = state["player"]
	var e: Dictionary = state["enemy"]
	var kind: String = state["pending_action"]["kind"]
	var base := Dmg.hp_units(float(cfg["dmg"]["base_knight"]))
	match kind:
		"opening", "attack":
			if not correct:
				Ev.emit(state, events, "action_failed", {"kind": kind})
			else:
				if kind == "opening":
					base += Dmg.hp_units(float(cfg["dmg"]["opening_bonus"]))
				if _hit_enemy(state, events, base, kind)["ended"]:
					return
				if kind == "opening":
					var d: Dictionary = cfg["debuff"]["opening"]
					_apply_stun(state, events, int(d["stun"]), "opening")
					_add_vulnerable(state, events, int(d["vulnerable"]), "opening")
		"defense":
			if not correct:
				Ev.emit(state, events, "action_failed", {"kind": kind})
			else:
				p["guard_until_turn"] = t + 1
				Ev.emit(state, events, "guard_set", {"until": t + 1})
				if t >= p["ready_turn"]["counter_stance"]:
					p["parry_until_turn"] = t + 1
					p["ready_turn"]["counter_stance"] = t + int(cfg["counter_stance"]["cd"])
					Ev.emit(state, events, "parry_ready", {"until": t + 1})
					Ev.emit(state, events, "cooldown_started",
						{"skill": "counter_stance", "ready_turn": p["ready_turn"]["counter_stance"]})
		"skill":
			if correct:
				_add_vulnerable(state, events, int(cfg["rage"]["stacks"]), "rage")
			else:
				Ev.emit(state, events, "action_failed", {"kind": "rage"})
			p["ready_turn"]["rage"] = t + int(cfg["rage"]["cd"])
			Ev.emit(state, events, "cooldown_started", {"skill": "rage", "ready_turn": p["ready_turn"]["rage"]})
	state["pending_action"] = null
	_plan_enemy(state, events, true)
	if state["enemy"]["planned"] != null and state["enemy"]["planned"]["charge"]:
		state["phase"] = "AWAIT_END_TURN"
	else:
		_end_player_turn(state, events)


## Records one AnswerRecord and returns whether the pick was correct.
static func _record(state: Dictionary, events: Array, pick: int, elapsed_s: float, timed_out_qte: bool) -> bool:
	var q: Dictionary = state["question"]
	var correct := (not timed_out_qte) and pick == int(state["questions"][q["id"]]["correct"])
	q["resolved"] = true
	Ev.emit(state, events, "answer_resolved", {"id": q["id"], "correct": correct,
		"hint_level": q["hint_level"], "elapsed_s": elapsed_s, "timed_out": q["timed_out"] or timed_out_qte})
	var limit = q["limit_s"]
	var ratio = null
	if limit != null and elapsed_s >= 0.0:
		ratio = elapsed_s / float(limit)
	state["log"].append({"rid": "%s/%s" % [state["combat_id"], events[-1]["id"]], "question_id": q["id"], "kind": q["kind"],
		"correct": correct, "hint_level": q["hint_level"],
		"timed_out": q["timed_out"] or timed_out_qte, "elapsed_ratio": ratio,
		"difficulty": state["difficulty"],
		"qte_casual_fail": q["kind"] == "qte" and not correct and state["difficulty"] == "casual"})
	return correct


static func _end_player_turn(state: Dictionary, events: Array) -> void:
	var fairy: Dictionary = state["fairy"]
	var fcfg := _fcfg(state)
	var gain := int(fcfg["regen"]) * (int(fcfg["sleep_mult"]) if fairy["asleep"] else 1)
	var before: int = fairy["mp"]
	fairy["mp"] = mini(int(fcfg["mp_max"]), fairy["mp"] + gain)
	if fairy["mp"] != before:
		Ev.emit(state, events, "mp_changed", {"mp": fairy["mp"], "reason": "regen"})
	if fairy["asleep"] and fairy["mp"] > 0:
		fairy["asleep"] = false
		Ev.emit(state, events, "fairy_woke", {"mp": fairy["mp"]})
	_close_turn(state, events, "ENEMY_START", "enemy")


# --- enemy turn ------------------------------------------------------------

static func _enemy_turn(state: Dictionary, events: Array) -> void:
	var e: Dictionary = state["enemy"]
	if e["stun"] > 0:
		e["planned"] = null
		Ev.emit(state, events, "enemy_stunned_skip", {"stun": e["stun"]})
		_close_turn(state, events, "PLAYER_CHOOSE", "player")
		return
	if e["planned"] == null:
		_plan_enemy(state, events, false)
	var planned: Dictionary = e["planned"]
	if planned["charge"]:
		_present(state, events, "qte", int(state["config"]["qte"]["limit_s"]))
		state["phase"] = "ENEMY_QTE"
		return
	e["planned"] = null
	if _do_move(state, events, planned["move_id"])["ended"]:
		return
	_close_turn(state, events, "PLAYER_CHOOSE", "player")


static func _resolve_qte(state: Dictionary, events: Array, pick: int, elapsed_s: float, timed_out: bool) -> void:
	var correct := _record(state, events, pick, elapsed_s, timed_out)
	var cfg: Dictionary = state["config"]
	var e: Dictionary = state["enemy"]
	var move_id: String = e["planned"]["move_id"]
	e["planned"] = null
	if correct:
		var d: Dictionary = cfg["debuff"]["qte"]
		_apply_stun(state, events, int(d["stun"]), "qte")
		Ev.emit(state, events, "interrupted", {"move_id": move_id})
		_add_vulnerable(state, events, int(d["vulnerable"]), "qte")
		var base := Dmg.hp_units(float(cfg["dmg"]["base_knight"]))
		for i in range(int(cfg["qte"]["hits"]) - 1):
			if _hit_enemy(state, events, base, "qte")["ended"]:
				return
	elif state["difficulty"] == "casual":
		Ev.emit(state, events, "dodged", {"move_id": move_id})
	else:
		var mv: Dictionary = _moves(state)[move_id]
		var raw := Dmg.hp_units(float(mv["special_dmg"]))
		Ev.emit(state, events, "special_attack", {"move_id": move_id})
		var units := Dmg.hit_units(raw, _player_def(state, false), false, cfg)
		if Dmg.apply(state, events, "player", units, "special", raw)["ended"]:
			return
	_close_turn(state, events, "PLAYER_CHOOSE", "player")


static func _do_move(state: Dictionary, events: Array, move_id: String) -> Dictionary:
	var cfg: Dictionary = state["config"]
	var e: Dictionary = state["enemy"]
	var p: Dictionary = state["player"]
	var mv: Dictionary = _moves(state)[move_id]
	Ev.emit(state, events, "enemy_move", {"move_id": move_id})
	if mv.get("guard", false):
		e["guard_until_turn"] = state["turn"] + 1
		Ev.emit(state, events, "guard_set", {"target": "enemy", "until": state["turn"] + 1})
		return {"ended": false}
	if mv.has("heal"):
		var amount := Dmg.hp_units(float(mv["heal"]))
		e["hp"] = mini(e["max_hp"], e["hp"] + amount)
		e["heals_used"] += 1
		Ev.emit(state, events, "healed", {"target": "enemy", "hp": e["hp"]})
		return {"ended": false}
	var raw := Dmg.hp_units(float(mv["dmg"]))
	var parryable: bool = mv.get("parryable", true)
	if parryable and p["parry_until_turn"] != null:
		p["parry_until_turn"] = null
		Ev.emit(state, events, "parry", {"move_id": move_id})
		var base := Dmg.hp_units(float(cfg["dmg"]["base_knight"]))
		return _hit_enemy(state, events, base, "counter")
	var units := Dmg.hit_units(raw, _player_def(state, false), false, cfg)
	return Dmg.apply(state, events, "player", units, move_id, raw)


## Rolls the enemy's next move once per enemy turn (EN-10). A stunned enemy
## does not roll or telegraph (SL-01). Charge moves are only allowed when the
## roll happens at the end of a player turn, so a telegraph is always visible.
static func _plan_enemy(state: Dictionary, events: Array, allow_charge: bool) -> void:
	var e: Dictionary = state["enemy"]
	e["planned"] = null
	if e["stun"] > 0 or state["phase"] == "ENDED":
		return
	var moves := _moves(state)
	var move_id := ""
	var script: Array = state["enemy_script"]
	if state["script_pos"] < script.size():
		var scripted: String = script[state["script_pos"]]
		if allow_charge or not moves[scripted].get("charge", false):
			move_id = scripted
			state["script_pos"] += 1
	if move_id == "":
		move_id = _roll(state, allow_charge)
	var charge: bool = moves[move_id].get("charge", false)
	e["planned"] = {"move_id": move_id, "charge": charge}
	if charge:
		Ev.emit(state, events, "telegraph", {"move_id": move_id})


static func _roll(state: Dictionary, allow_charge: bool) -> String:
	var e: Dictionary = state["enemy"]
	var ecfg: Dictionary = state["config"]["enemy"][e["id"]]
	var hp_pct := Dmg.ceil_div(e["hp"] * 100, e["max_hp"])
	var weights: Dictionary = {}
	for band in ecfg["behavior"]:
		if hp_pct <= int(band["hp_pct_max"]):
			weights = band["weights"]
			break
	var names := []
	var total := 0
	var keys := weights.keys()
	keys.sort()
	for k in keys:
		var mv: Dictionary = ecfg["moves"][k]
		if mv.get("charge", false) and not allow_charge:
			continue
		if mv.has("heal") and (e["heals_used"] >= int(ecfg["heal_limit"]) or e["hp"] >= e["max_hp"]):
			continue
		names.append([k, int(weights[k])])
		total += int(weights[k])
	var pick := Ev.rand_range(state, 1, total)
	for pair in names:
		pick -= pair[1]
		if pick <= 0:
			return pair[0]
	return names[-1][0]


# --- shared ----------------------------------------------------------------

static func _hit_enemy(state: Dictionary, events: Array, base_units: int, source: String) -> Dictionary:
	var cfg: Dictionary = state["config"]
	var e: Dictionary = state["enemy"]
	var def: Array = cfg["mult"]["enemy_guard"] if e["guard_until_turn"] != null else [1, 1]
	var units := Dmg.hit_units(base_units, def, e["vulnerable"] > 0, cfg)
	if source == "counter":
		Ev.emit(state, events, "counter", {"units": units})
	return Dmg.apply(state, events, "enemy", units, source, base_units)


static func _player_def(state: Dictionary, _unused: bool) -> Array:
	if state["player"]["guard_until_turn"] != null:
		return state["config"]["mult"]["guard"]
	return [1, 1]


static func _apply_stun(state: Dictionary, events: Array, stacks: int, source: String) -> void:
	var e: Dictionary = state["enemy"]
	e["stun"] = maxi(e["stun"], stacks)
	Ev.emit(state, events, "stun_applied", {"stacks": e["stun"], "source": source})


static func _add_vulnerable(state: Dictionary, events: Array, stacks: int, source: String) -> void:
	var e: Dictionary = state["enemy"]
	e["vulnerable"] += stacks
	Ev.emit(state, events, "debuff_applied",
		{"debuff": "vulnerable", "added": stacks, "stacks": e["vulnerable"], "source": source})


## End-of-turn bookkeeping shared by both sides: Chrono, debuff tick, expiry.
static func _close_turn(state: Dictionary, events: Array, next_phase: String, next_side: String) -> void:
	var t: int = state["turn"]
	var ch: Dictionary = state["chrono"]
	if ch["charge_pct"] < 100:
		ch["charge_pct"] = mini(100, ch["charge_pct"] + int(state["config"]["chrono"]["per_turn_pct"]))
		Ev.emit(state, events, "chrono_charged", {"pct": ch["charge_pct"]})
	var e: Dictionary = state["enemy"]
	if e["stun"] > 0 or e["vulnerable"] > 0:
		e["stun"] = maxi(0, e["stun"] - 1)
		e["vulnerable"] = maxi(0, e["vulnerable"] - 1)
		Ev.emit(state, events, "debuff_tick", {"stun": e["stun"], "vulnerable": e["vulnerable"]})
	var p: Dictionary = state["player"]
	if p["guard_until_turn"] == t:
		p["guard_until_turn"] = null
	if p["parry_until_turn"] == t:
		p["parry_until_turn"] = null
	if e["guard_until_turn"] == t:
		e["guard_until_turn"] = null
	Ev.emit(state, events, "turn_ended", {})
	state["turn"] = t + 1
	state["question"] = null
	state["phase"] = next_phase
	Ev.emit(state, events, "turn_started", {"side": next_side})


static func _fcfg(state: Dictionary) -> Dictionary:
	return state["config"]["fairy"][state["fairy"]["id"]]


static func _hint_cost(state: Dictionary, level: int) -> int:
	return int(_fcfg(state)["hint_cost"][level])


static func _moves(state: Dictionary) -> Dictionary:
	return state["config"]["enemy"][state["enemy"]["id"]]["moves"]
