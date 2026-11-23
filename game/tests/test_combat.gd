# Combat flow cases from docs/v2/test/TEST-CASES.md (C01–C26).
extends RefCounted

const H = preload("res://tests/helpers.gd")
const CE = preload("res://engine/combat/combat_engine.gd")

const R := H.RIGHT
const W := H.WRONG


## Fixture with a sturdy player/enemy so long timelines do not end early.
func _cfg(player_hp: float = 40.0, enemy_hp: float = 200.0) -> Dictionary:
	var c := H.fixture()
	c["hp"]["player"] = player_hp
	c["hp"]["enemy"]["golem"] = enemy_hp
	return c


func _setup(cfg: Dictionary, script: Array, initiative: bool = false, extra: Dictionary = {}) -> Dictionary:
	var s := H.setup({"config": cfg, "enemy_script": script, "player_initiative": initiative})
	s.merge(extra, true)
	return s


## One player turn of `kind` answered `pick`, then the enemy turn.
func _turn(kind: String, pick: int = R) -> Array:
	return [H.choose(kind), H.ans(pick), H.nxt()]


func test_c01_opening(t) -> void:
	var r := H.run(_setup(_cfg(), ["slam"], true), [
		H.choose("opening"), H.ans(R), H.nxt(), H.choose("attack"), H.ans(R)])
	t.eq(r["rejected"], [], "all actions accepted")
	var hits := H.damage_to(r["events"], "enemy")
	t.eq(hits.map(func(e): return e["units"]), [4, 4], "T1 deals 2 HP, T3 deals 2 HP via Vulnerable")
	t.eq(H.of_type(H.at_turn(r["events"], 2), "enemy_stunned_skip").size(), 1, "T2 skipped")
	t.eq(H.of_type(H.at_turn(r["events"], 3), "telegraph").size(), 1, "boss may telegraph at end of T3")
	t.eq(r["state"]["phase"], "AWAIT_END_TURN", "waits for End Turn")


func test_opening_rules(t) -> void:
	var st: Dictionary = CE.start(_setup(_cfg(), [], true), 1)["state"]
	t.eq(CE.why_rejected(st, H.choose("attack")), "opening_rule", "T1 must be opening")
	var r := H.run(_setup(_cfg(), ["strike"], true), [H.choose("opening"), H.ans(W), H.nxt()])
	t.eq(H.of_type(r["events"], "stun_applied").size(), 0, "EN-13: wrong opening does not stun")
	t.eq(H.of_type(H.at_turn(r["events"], 2), "enemy_move").size(), 1, "T2 enemy acts normally")
	t.eq(CE.why_rejected(r["state"], H.choose("opening")), "opening_rule", "no opening after T1")


func test_c02_guard_only(t) -> void:
	# T1 Defense uses Counter Stance (T2 brace, parry unused); T3 Defense is guard only.
	var r := H.run(_setup(_cfg(), ["brace", "strike"]), _turn("defense") + _turn("defense"))
	var hits := H.damage_to(H.at_turn(r["events"], 4), "player")
	t.eq(hits.size(), 1, "T4 strike lands")
	t.eq(hits[0]["units"], 1, "guard: 1 HP becomes 0.5 HP")
	t.eq(H.of_type(r["events"], "parry").size(), 0, "no parry")


func test_c03_parry_counter(t) -> void:
	var c := _cfg()
	c["enemy"]["golem"]["moves"]["strike"]["dmg"] = 2
	var plain := H.run(_setup(c, ["strike"]), _turn("defense"))
	t.eq(H.damage_to(plain["events"], "player").size(), 0, "parry takes 0")
	t.eq(H.of_type(plain["events"], "counter")[0]["units"], 2, "counter = base 1 HP")
	var vuln := H.run(_setup(c, ["strike", "strike"]),
		[H.rage(), H.ans(R), H.nxt()] + _turn("defense"))
	t.eq(H.of_type(vuln["events"], "counter")[0]["units"], 4, "counter doubled while Vulnerable")


func test_c05_qte_correct(t) -> void:
	var r := H.run(_setup(_cfg(), ["slam", "strike"]), [
		H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(R),
		H.choose("attack"), H.ans(R), H.nxt()])
	t.eq(r["rejected"], [], "all actions accepted")
	var t2 := H.at_turn(r["events"], 2)
	t.eq(H.of_type(t2, "stun_applied")[0]["stacks"], 2, "hit 1 stuns for 2 turns")
	t.eq(H.of_type(t2, "interrupted").size(), 1, "charge interrupted")
	t.eq(H.damage_to(t2, "enemy")[0]["units"], 4, "hit 2 = base x2")
	t.eq(H.of_type(H.at_turn(r["events"], 3), "telegraph").size(), 0, "no telegraph while stunned")
	t.eq(H.of_type(H.at_turn(r["events"], 4), "enemy_move")[0]["move_id"], "strike", "next enemy turn is normal")


func test_c06_qte_fail_special(t) -> void:
	var bare := H.run(_setup(_cfg(), ["slam"]), [H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(W)])
	t.eq(H.damage_to(bare["events"], "player")[0]["units"], 4, "special 2 HP without guard")
	var guarded := H.run(_setup(_cfg(), ["slam"]), [H.choose("defense"), H.ans(R), H.end_turn(), H.nxt(), H.ans(W)])
	t.eq(H.damage_to(guarded["events"], "player")[0]["units"], 2, "guard halves the special")
	t.eq(H.of_type(guarded["events"], "parry").size(), 0, "special is never parried")
	var to := H.run(_setup(_cfg(), ["slam"]), [H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.timeout()])
	t.eq(H.of_type(to["events"], "special_attack").size(), 1, "QTE timeout = fail")
	t.eq(to["state"]["log"].size(), 2, "one AnswerRecord per question, QTE timeout included")


func test_c07_mana_and_rescue(t) -> void:
	var c := _cfg(2.0)
	var r := H.run(_setup(c, ["slam", "brace", "brace", "brace"], true), [
		H.choose("opening"), H.ans(R), H.nxt(),
		H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(W),
		H.choose("attack"), H.ans(R), H.nxt(),
		H.choose("attack"), H.hint(4), H.ans(R), H.nxt(),
		H.choose("attack"), H.ans(R)])
	t.eq(r["rejected"], [], "all actions accepted")
	var mp := H.of_type(r["events"], "mp_changed").map(func(e): return e["mp"])
	t.eq(mp, [5, 6, 1, 2, -2, 0, 2], "MP 4→5→6→1→2→−2→0→2")
	t.eq(H.of_type(r["events"], "rescued")[0]["by"], "dawn", "T4 lethal rescued by Lumi")
	t.eq(r["state"]["fairy"]["asleep"], false, "awake after T9 regen")


func test_c08_mana_floor(t) -> void:
	var c := _cfg()
	c["fairy"]["lumi"]["mp_start"] = -4
	var st: Dictionary = CE.start(_setup(c, ["brace"]), 1)["state"]
	st = CE.step(st, H.choose("attack"))["state"]
	t.eq(CE.why_rejected(st, H.hint(2)), "asleep", "asleep fairy only gives level 1")
	st = CE.step(st, H.hint(1))["state"]
	t.eq(st["fairy"]["mp"], -5, "fragment hint reaches the floor")
	t.eq(CE.why_rejected(st, H.hint(1)), "", "re-opening a bought hint is free")
	st = CE.step(st, H.ans(R))["state"]
	st = CE.step(st, H.nxt())["state"]
	st = CE.step(st, H.choose("attack"))["state"]
	t.eq(st["fairy"]["mp"], -3, "regen x2 while asleep")
	st["fairy"]["mp"] = -5
	t.eq(CE.why_rejected(st, H.hint(1)), "mp", "no new spend at −5")


func test_c09_c18_rage_cooldown(t) -> void:
	var acts := _turn("attack") + [H.rage(), H.ans(W), H.nxt()]
	for i in range(4):
		acts += _turn("attack")
	var script := []
	for i in range(12):
		script.append("strike")
	var r := H.run(_setup(_cfg(), script), acts)
	t.eq(r["rejected"], [], "all actions accepted")
	t.eq(r["state"]["enemy"]["vulnerable"], 0, "C18: wrong Rage has no effect")
	t.eq(H.of_type(r["events"], "cooldown_started")[0]["ready_turn"], 12, "CD 9 from T3 → ready T12")
	t.eq(r["state"]["turn"], 13, "now at T13")
	t.eq(CE.why_rejected(r["state"], H.rage()), "", "Rage usable again at T13")
	var r11 := H.run(_setup(_cfg(), script), acts.slice(0, acts.size() - 3))
	t.eq(CE.why_rejected(r11["state"], H.rage()), "cooldown", "still on cooldown at T11")


func test_c11_timeout_poke(t) -> void:
	var r := H.run(_setup(_cfg(10.0), []), [H.choose("attack")])
	var st: Dictionary = r["state"]
	var limits := []
	for i in range(7):
		var out := CE.step(st, H.timeout())
		st = out["state"]
		limits.append(H.of_type(out["events"], "timer_halved")[0]["limit_s"])
	t.eq(limits, [300, 150, 75, 38, 19, 10, 10], "halve, round up, floor 10")
	t.eq(st["player"]["hp"], 20 - 7, "each poke = 0.5 HP")
	t.eq(st["turn"], 1, "poke never advances the turn")
	t.eq(st["fairy"]["mp"], 4, "poke does not touch MP")
	t.eq(st["chrono"]["charge_pct"], 0, "poke does not charge Chrono")
	t.ok(st["question"]["timed_out"], "question marked timed out")
	st = CE.step(st, H.ans(R))["state"]
	t.eq(st["timer"]["normal_limit_s"], 10, "reduced timer persists across turns")


func test_c13_casual_qte(t) -> void:
	var s := _setup(_cfg(), ["slam"], false, {"difficulty": "casual"})
	var st: Dictionary = CE.start(s, 1)["state"]
	st = CE.step(st, H.choose("attack"))["state"]
	t.eq(CE.why_rejected(st, H.timeout()), "no_timer", "Casual normal questions have no timer")
	var fail := H.run(s, [H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(W)])
	t.eq(H.of_type(fail["events"], "dodged").size(), 1, "Casual QTE fail = dodge")
	t.eq(fail["state"]["player"]["hp"], 80, "no HP lost")
	t.ok(fail["state"]["log"][-1]["qte_casual_fail"], "record flags casual fail for XP")
	var win := H.run(s, [H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(R)])
	t.eq(H.of_type(win["events"], "stun_applied").size(), 1, "Casual QTE success still reacts")


func test_c14_chrono(t) -> void:
	var acts := []
	for i in range(3):
		acts += _turn("attack")
	var r := H.run(_setup(_cfg(), ["strike", "strike", "strike"]), acts)
	var pct := H.of_type(r["events"], "chrono_charged").map(func(e): return e["pct"])
	t.eq(pct, [20, 40, 60, 80, 100], "20% per ended turn, 100% at the start of T6, then capped")
	t.eq(r["state"]["turn"], 7, "T7 now")


func test_c15_rage_with_opening_and_qte(t) -> void:
	var r := H.run(_setup(_cfg(), ["strike", "strike", "slam", "strike"], true), [
		H.choose("opening"), H.ans(R), H.nxt(),
		H.rage(), H.ans(R), H.nxt(),
		H.choose("attack"), H.ans(R), H.nxt(),
		H.choose("attack"), H.ans(R), H.end_turn(), H.nxt(), H.ans(R),
		H.choose("defense"), H.ans(R), H.nxt()])
	t.eq(r["rejected"], [], "all actions accepted")
	var rage_ev: Dictionary = H.of_type(H.at_turn(r["events"], 3), "debuff_applied")[0]
	t.eq(rage_ev["stacks"], 6, "1 left from opening + 5")
	var qte_ev: Dictionary = H.of_type(H.at_turn(r["events"], 8), "debuff_applied")[0]
	t.eq(qte_ev["stacks"], 3, "QTE adds 2 to the 1 left")
	var t10 := H.at_turn(r["events"], 10)
	t.eq(H.of_type(t10, "enemy_move")[0]["move_id"], "strike", "T10 normal move after Stun")
	t.eq(H.of_type(t10, "counter")[0]["units"], 4, "still Vulnerable at T10: counter x2")


func test_c16_rage_fresh(t) -> void:
	var r := H.run(_setup(_cfg(), ["strike", "strike", "strike", "strike", "strike"]),
		_turn("attack") + [H.rage(), H.ans(R), H.nxt()] + _turn("attack") + _turn("attack") + _turn("attack"))
	var hits := H.damage_to(r["events"], "enemy").map(func(e): return [e["turn"], e["units"]])
	t.eq(hits, [[1, 2], [5, 4], [7, 4], [9, 2]], "Vulnerable covers T3–T7 only")


func test_c17_c25_stacking(t) -> void:
	var st: Dictionary = CE.start(_setup(_cfg(), ["strike"]), 1)["state"]
	st["enemy"]["vulnerable"] = 3
	var out := CE.step(CE.step(st, H.rage())["state"], H.ans(R))
	t.eq(H.of_type(out["events"], "debuff_applied")[0]["stacks"], 8, "3 + 5 = 8")
	t.eq(out["state"]["enemy"]["vulnerable"], 7, "7 after the turn ends")
	var s2: Dictionary = CE.start(_setup(_cfg(), []), 1)["state"]
	s2["enemy"]["stun"] = 1
	CE._apply_stun(s2, [], 2, "test")
	t.eq(s2["enemy"]["stun"], 2, "C25: Stun refreshes to 2, not 3")
	CE._apply_stun(s2, [], 1, "test")
	t.eq(s2["enemy"]["stun"], 2, "shorter Stun does not shorten")


func test_c19_stunned_before_qte(t) -> void:
	var st: Dictionary = H.run(_setup(_cfg(), ["slam"]), [H.choose("attack"), H.ans(R)])["state"]
	st["enemy"]["stun"] = 2
	var out := CE.step(CE.step(st, H.end_turn())["state"], H.nxt())
	t.eq(H.of_type(out["events"], "question_presented").size(), 0, "no QTE question")
	t.eq(H.of_type(out["events"], "enemy_stunned_skip").size(), 1, "turn skipped")
	t.eq(H.of_type(out["events"], "damage_dealt").size(), 0, "no damage from the cancelled charge")
	t.eq(out["state"]["phase"], "PLAYER_CHOOSE", "turn ends normally")


func test_c20_c26_lethal_pokes(t) -> void:
	var c := _cfg(4.0)
	c["fairy"]["lumi"]["mp_start"] = 5
	var st: Dictionary = CE.start(_setup(c, []), 1)["state"]
	st["player"]["hp"] = 2
	st = CE.step(st, H.choose("attack"))["state"]
	st = CE.step(st, H.timeout())["state"]
	t.eq(st["player"]["hp"], 1, "first poke leaves 0.5 HP")
	var out := CE.step(st, H.timeout())
	t.eq(H.of_type(out["events"], "rescued")[0]["by"], "dawn", "lethal poke triggers Lumi")
	t.eq(out["state"]["player"]["hp"], 4, "stands up at 2 HP")
	t.eq(out["state"]["fairy"]["mp"], 0, "MP spent (I5 exception)")
	t.eq(out["state"]["timer"]["normal_limit_s"], 150, "timer still halves after the rescue")
	var c0 := _cfg(4.0)
	c0["fairy"]["lumi"]["mp_start"] = 4
	var s0: Dictionary = CE.start(_setup(c0, []), 1)["state"]
	s0["player"]["hp"] = 1
	s0 = CE.step(s0, H.choose("attack"))["state"]
	var dead := CE.step(s0, H.timeout())
	t.eq(dead["state"]["outcome"], "loss", "4 MP and no Chrono: defeat")
	t.eq(dead["events"][-1]["type"], "combat_ended", "nothing after combat_ended (I15)")
	t.eq(CE.step(dead["state"], H.ans(R))["events"], [], "ENDED rejects actions")


func test_c24_counter_stance_cd(t) -> void:
	var c := _cfg()
	c["enemy"]["golem"]["moves"]["strike"]["dmg"] = 2
	var acts := _turn("attack") + _turn("attack") + _turn("defense") + _turn("defense") + _turn("defense")
	var r := H.run(_setup(c, ["strike", "strike", "strike", "strike", "strike"]), acts)
	t.eq(r["rejected"], [], "all actions accepted")
	t.eq(H.of_type(H.at_turn(r["events"], 6), "parry").size(), 1, "T6 parry")
	t.eq(H.damage_to(H.at_turn(r["events"], 8), "player")[0]["units"], 2, "T8 guard only: 2 HP → 1 HP")
	t.eq(H.of_type(H.at_turn(r["events"], 10), "parry").size(), 1, "T10 parry again")
	var miss := H.run(_setup(c, ["strike"]), _turn("defense", W))
	t.eq(H.of_type(miss["events"], "cooldown_started").size(), 0, "wrong Defense: no CD")
	t.eq(H.damage_to(miss["events"], "player")[0]["units"], 4, "wrong Defense: full damage")


func test_enemy_win_stops(t) -> void:
	var r := H.run(_setup(_cfg(40.0, 1.0), ["slam"]), [H.choose("attack"), H.ans(R)])
	t.eq(r["state"]["outcome"], "win", "enemy at 0 HP")
	t.eq(r["events"][-1]["type"], "combat_ended", "no telegraph/regen after the win")


func test_review_fixes_codex_07(t) -> void:
	# 1. rid is unique per combat even when two fights reuse a seed.
	var P = preload("res://engine/progression/progression.gd")
	var a := H.run(_setup(_cfg(), ["strike"], false, {"combat_id": "fight-1"}), [H.choose("attack"), H.ans(R)], 17)
	var b := H.run(_setup(_cfg(), ["strike"], false, {"combat_id": "fight-2"}), [H.choose("attack"), H.ans(R)], 17)
	t.ok(a["state"]["log"][0]["rid"] != b["state"]["log"][0]["rid"], "same seed, different combat_id → different rid")
	var prog: Dictionary = P.new_progress()
	prog = P.apply(prog, a["state"]["log"][0], {}, H.fixture())["progress"]
	prog = P.apply(prog, b["state"]["log"][0], {}, H.fixture())["progress"]
	t.eq(prog["applied"].size(), 2, "both fights count")
	var no_id := H.setup()
	no_id.erase("combat_id")
	t.eq(CE.start(no_id, 1).get("error", ""), "combat_id required", "start refuses a missing combat_id")
	# 2. answer without elapsed_s is rejected instead of earning a max speed bonus.
	var st: Dictionary = CE.start(_setup(_cfg(), []), 1)["state"]
	st = CE.step(st, H.choose("attack"))["state"]
	t.eq(CE.why_rejected(st, {"type": "answer", "pick": R}), "elapsed", "elapsed_s is required")
	t.eq(CE.why_rejected(st, {"type": "answer", "pick": R, "elapsed_s": -1}), "elapsed", "negative elapsed rejected")
