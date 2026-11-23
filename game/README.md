# Pythimoire v2 test build (Godot 4.7)

Pure combat and progression engine for the v2 test, following
[docs/v2/test/ENGINE.md](../docs/v2/test/ENGINE.md). No presenter yet.

- `engine/combat/` combat rules: `combat_engine.gd` (`start`, `step`, `why_rejected`), `damage.gd`, `events.gd`.
- `engine/progression/progression.gd` XP, pending, Echo, mastery.
- `engine/config/combat_fixture.json` **test fixture**, not canon.
- `tests/` headless tests: TEST-CASES C01–C27 plus random-play invariants.

Run the tests (fails on assertion failures and on GDScript runtime errors):

```powershell
powershell -File game/run_tests.ps1
```
