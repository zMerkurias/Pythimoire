# Progression cases C12, C21–C23 and C27–C28 (docs/v2/test/TEST-CASES.md).
extends RefCounted

const H = preload("res://tests/helpers.gd")
const P = preload("res://engine/progression/progression.gd")

var _rid := 0

const QS := {
	"qA": {"subcat": "vars"}, "qB": {"subcat": "vars"}, "qC": {"subcat": "vars"},
	"qC_e": {"subcat": "vars", "echo_of": "qC"}, "qD": {"subcat": "loops"},
	"qE": {"subcat": "loops"}, "qF": {"subcat": "loops"}, "qG": {"subcat": "loops"},
}


func _rec(qid: String, correct: bool, hint: int = 0, kind: String = "attack",
		ratio: float = 1.0, timed_out: bool = false, difficulty: String = "normal") -> Dictionary:
	_rid += 1
	return {"rid": "t:%d" % _rid, "question_id": qid, "kind": kind, "correct": correct,
		"hint_level": hint, "timed_out": timed_out, "elapsed_ratio": ratio,
		"difficulty": difficulty, "qte_casual_fail": kind == "qte" and not correct and difficulty == "casual"}


func _feed(progress: Dictionary, records: Array) -> Dictionary:
	var cfg := H.fixture()
	for r in records:
		progress = P.apply(progress, r, QS, cfg)["progress"]
	return progress


func _xp(progress: Dictionary, qid: String) -> int:
	return progress["questions"][qid]["xp"]


func test_c12_xp_and_echo(t) -> void:
	var p := _feed(P.new_progress(), [_rec("qA", true, 2), _rec("qB", true, 3, "qte")])
	t.eq(_xp(p, "qA"), 15, "hint 2 keeps 60% → 15")
	t.eq(_xp(p, "qB"), 20, "QTE x2 after hint 3 → 20")
	p = _feed(p, [_rec("qC", true, 0), _rec("qC", false, 3)])
	t.eq(_xp(p, "qC"), 20, "wrong at hint 3 loses 5")
	t.eq(p["questions"]["qC"]["pending"], 5, "pending 5")
	p = _feed(p, [_rec("qC", true, 0)])
	t.eq(_xp(p, "qC"), 25, "review restores +5 instead of normal XP")
	t.eq(p["questions"]["qC"]["pending"], 0, "pending cleared")
	p = _feed(p, [_rec("qC_e", true, 0)])
	t.eq(_xp(p, "qC"), 38, "Echo adds +13 to the original")
	t.eq(_xp(p, "qC_e"), 25, "Echo keeps its own normal XP")


func test_c21_pending_floor(t) -> void:
	var p := P.new_progress()
	p = _feed(p, [_rec("qD", true, 4)])
	t.eq(_xp(p, "qD"), 5, "hint 4 → 5 XP")
	p["questions"]["qD"]["xp"] = 2
	p = _feed(p, [_rec("qD", false, 3)])
	t.eq(_xp(p, "qD"), 0, "XP floors at 0")
	t.eq(p["questions"]["qD"]["pending"], 2, "pending = XP actually lost")
	p = _feed(p, [_rec("qD", true, 2)])
	t.eq(_xp(p, "qD"), 2, "review restores 2")


func test_c22_cap_80_then_100(t) -> void:
	var p := P.new_progress()
	p = _feed(p, [_rec("qE", true, 4)])
	p["questions"]["qE"]["xp"] = 75
	p = _feed(p, [_rec("qE", true, 2)])
	t.eq(_xp(p, "qE"), 80, "capped at 80 before an unhinted success")
	p = _feed(p, [_rec("qE", true, 0)])
	t.eq(_xp(p, "qE"), 100, "hint-0 success lifts the cap first, then 100")


func test_c23_speed_after_timeout(t) -> void:
	var p := _feed(P.new_progress(), [_rec("qF", true, 0, "attack", 0.5, true), _rec("qG", true, 0, "attack", 0.05)])
	t.eq(_xp(p, "qF"), 25, "timed-out question: no speed bonus")
	t.eq(_xp(p, "qG"), 38, "5% of the time: +50%, 37.5 rounds up to 38")


func test_c27_review_order(t) -> void:
	var a := _feed(P.new_progress(), [_rec("qC", true, 0), _rec("qC", false, 3), _rec("qC", true, 0), _rec("qC_e", true, 0)])
	var b := _feed(P.new_progress(), [_rec("qC", true, 0), _rec("qC", false, 3), _rec("qC_e", true, 0), _rec("qC", true, 0)])
	t.eq(_xp(a, "qC"), 38, "original then Echo")
	t.eq(_xp(b, "qC"), 38, "Echo then original")


func test_idempotent_and_casual(t) -> void:
	var cfg := H.fixture()
	var r := _rec("qA", true, 0)
	var p1: Dictionary = P.apply(P.new_progress(), r, QS, cfg)["progress"]
	var p2: Dictionary = P.apply(p1, r, QS, cfg)["progress"]
	t.eq(_xp(p2, "qA"), 25, "same rid applied once")
	var c := _feed(P.new_progress(), [_rec("qB", true, 0), _rec("qB", false, 0, "qte", 1.0, false, "casual")])
	t.eq(_xp(c, "qB"), 25, "Casual QTE fail costs no XP")
	t.eq(c["questions"]["qB"]["review_due"], false, "and creates no review")


func test_c28_review_with_zero_pending(t) -> void:
	var p := _feed(P.new_progress(), [_rec("qA", false, 0)])
	t.eq(_xp(p, "qA"), 0, "wrong at 0 XP keeps XP at 0")
	t.eq(p["questions"]["qA"]["pending"], 0, "nothing to lose at 0 XP")
	t.ok(p["questions"]["qA"]["review_due"], "still marked for review")
	var base := _feed(p, [_rec("qA", true, 0)])
	t.eq(_xp(base, "qA"), 25, "review earns base XP without a bonus")
	var fast := _feed(p, [_rec("qA", true, 2, "attack", 0.05)])
	t.eq(_xp(fast, "qA"), 23, "review uses hint-adjusted XP and the eligible speed bonus")
	t.eq(fast["questions"]["qA"]["pending"], 0, "pending stays at 0")
	t.eq(fast["questions"]["qA"]["review_due"], false, "correct review clears the flag")


func test_mastery(t) -> void:
	var p := P.new_progress()
	for q in ["qA", "qB", "qC", "qC_e"]:
		for i in range(4):
			p = _feed(p, [_rec(q, true, 0)])
	t.ok(P.subcat_mastered(p, QS, "vars"), "every question at 100 → subcat mastered")
	t.ok(not P.subcat_mastered(p, QS, "loops"), "untouched subcat not mastered")
