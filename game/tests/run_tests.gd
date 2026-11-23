# Headless test runner (EN-02). Exit code 1 if any assertion fails.
# A GDScript runtime error aborts a test without failing an assertion, so
# always run through game/run_tests.ps1, which also fails on "SCRIPT ERROR".
extends SceneTree

const SUITES := [
	"res://tests/test_damage.gd",
	"res://tests/test_combat.gd",
	"res://tests/test_progression.gd",
	"res://tests/test_invariants.gd",
]


class T:
	var failures: Array = []
	var current := ""

	func ok(cond: bool, msg: String) -> void:
		if not cond:
			failures.append("%s: %s" % [current, msg])

	func eq(actual, expected, msg: String) -> void:
		if typeof(actual) != typeof(expected) or actual != expected:
			failures.append("%s: %s (got %s, want %s)" % [current, msg, str(actual), str(expected)])


func _init() -> void:
	var t := T.new()
	var count := 0
	for path in SUITES:
		if not ResourceLoader.exists(path):
			continue
		var script = load(path)
		if script == null or not script.can_instantiate():
			t.failures.append("%s: failed to load" % path)
			continue
		var suite = script.new()
		for m in suite.get_method_list():
			var name: String = m["name"]
			if not name.begins_with("test_"):
				continue
			count += 1
			t.current = path.get_file() + "::" + name
			printerr("RUN ", t.current)
			suite.call(name, t)
	for f in t.failures:
		printerr("FAIL ", f)
	print("%d tests, %d failures" % [count, t.failures.size()])
	quit(1 if t.failures.size() > 0 else 0)
