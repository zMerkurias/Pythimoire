# Single-XP progression for the v2 test build. Pure and idempotent by record id.
# apply(progress, record, questions, config) -> {progress, events}
# Spec: docs/v2/test/ENGINE.md §8. Rules: PROGRESSION.md, DECISIONS.md.
extends RefCounted


static func new_progress() -> Dictionary:
	return {"questions": {}, "applied": {}}


static func apply(progress_in: Dictionary, record: Dictionary, questions: Dictionary, cfg: Dictionary) -> Dictionary:
	if progress_in["applied"].has(record["rid"]):
		return {"progress": progress_in, "events": []}
	var progress: Dictionary = progress_in.duplicate(true)
	progress["applied"][record["rid"]] = true
	var events := []
	var x: Dictionary = cfg["xp"]
	var qid: String = record["question_id"]
	var qp := _qp(progress, qid)
	if record["correct"]:
		qp["correct_n"] += 1
		if int(record["hint_level"]) == 0:
			qp["independent_ok"] = true
		var gain := 0
		var reason := "correct"
		if qp["review_due"] and (qp["pending"] > 0 or not x.get("review_zero_pending_gives_normal", true)):
			gain = qp["pending"]
			reason = "review"
		else:
			gain = _normal_gain(record, x)
		if qp["review_due"]:
			qp["pending"] = 0
			qp["review_due"] = false
		_add(qp, gain, x, events, qid, reason)
		var origin = questions.get(qid, {}).get("echo_of", null)
		if origin != null:
			var op := _qp(progress, origin)
			if op["echo_bonus_due"] > 0:
				op["echo_bonus_due"] -= 1
				_add(op, ceili(float(int(x["echo_pct"]) * int(x["base"])) / 100.0), x, events, origin, "echo_bonus")
	else:
		qp["wrong_n"] += 1
		if record.get("qte_casual_fail", false):
			return {"progress": progress, "events": events}
		var hint_pct := int(x["hint_pct"][int(record["hint_level"])])
		var nominal := ceili(float(int(x["wrong_pct"]) * int(x["base"]) * hint_pct) / 10000.0)
		var loss := mini(qp["xp"], nominal)
		qp["xp"] -= loss
		qp["pending"] += loss
		qp["review_due"] = true
		qp["echo_bonus_due"] += 1
		events.append({"type": "xp_changed", "question_id": qid, "delta": -loss,
			"xp": qp["xp"], "pending": qp["pending"], "reason": "wrong"})
	return {"progress": progress, "events": events}


static func subcat_mastered(progress: Dictionary, questions: Dictionary, subcat: String) -> bool:
	var any := false
	for qid in questions:
		if questions[qid].get("subcat", "") != subcat:
			continue
		any = true
		if int(progress["questions"].get(qid, {"xp": 0})["xp"]) < 100:
			return false
	return any


static func _normal_gain(record: Dictionary, x: Dictionary) -> int:
	var v := float(int(x["base"])) * float(int(x["hint_pct"][int(record["hint_level"])])) / 100.0
	if record["kind"] == "qte":
		v *= float(int(x["qte_mult"]))
	var r = record.get("elapsed_ratio", null)
	if record["kind"] != "qte" and record["difficulty"] != "casual" and not record["timed_out"] and r != null:
		v *= 1.0 + _speed_pct(float(r), x["speed_curve"]) / 100.0
	return ceili(v - 0.000001)


static func _speed_pct(ratio: float, curve: Dictionary) -> float:
	var full := float(curve["full_at_ratio"])
	return float(curve["max_bonus_pct"]) * clampf((1.0 - ratio) / (1.0 - full), 0.0, 1.0)


static func _add(qp: Dictionary, gain: int, x: Dictionary, events: Array, qid: String, reason: String) -> void:
	var cap := int(x["cap"]) if qp["independent_ok"] else int(x["cap_before_independent"])
	var before: int = qp["xp"]
	qp["xp"] = mini(cap, maxi(before, before + gain))
	events.append({"type": "xp_changed", "question_id": qid, "delta": qp["xp"] - before,
		"xp": qp["xp"], "pending": qp["pending"], "reason": reason})


static func _qp(progress: Dictionary, qid: String) -> Dictionary:
	if not progress["questions"].has(qid):
		progress["questions"][qid] = {"xp": 0, "independent_ok": false, "correct_n": 0,
			"wrong_n": 0, "pending": 0, "review_due": false, "echo_bonus_due": 0}
	return progress["questions"][qid]
