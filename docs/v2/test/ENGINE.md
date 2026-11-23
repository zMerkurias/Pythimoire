# Engine spec v2 — combat và progression cho bản test Godot

Trạng thái: **bản 2 của NS-04**, ngày 2026-11-23. Bản này đã sửa theo [review Codex 06](../exchange/codex/2026-11-23-06-ns04-engine-review.md) và [approval EN](../approvals/2026-11-23-engine-spec.md) (EN-01 đến EN-14 đã tick).

Luật lấy từ [DECISIONS.md](DECISIONS.md), [COMBAT.md](COMBAT.md) và [PROGRESSION.md](PROGRESSION.md). File này chỉ mô tả cách đưa luật vào code và test, không thêm luật mới. Những chỗ chưa có quyết định được ghi **decision required**.

## 1. Nguyên tắc

1. **Luật thuần.** Engine không dùng Node, scene, signal, `Time`, `randi()` toàn cục hay file I/O. UI chỉ gửi action và phát lại event (VT-06).
2. **Hàm thuần.** `start(setup, seed) → {state, events}` và `step(state, action) → {state, events}`. `step` làm việc trên `state.duplicate(true)` và không sửa input. Đây là mẫu của `prototypes/engine/combat.js` v1.
3. **Config và nội dung nằm trong state.** `setup.combat_id` là bắt buộc và phải duy nhất cho mỗi trận, ví dụ bộ đếm trong save; thiếu thì `start` trả `error`. `start` chép `setup.config` (giá trị fixture sau khi test mode đã chỉnh) và `setup.questions` (id, đáp án đúng, loại, `echo_of`, tiểu mục) vào `state`. Vì vậy replay hay load save đều dùng đúng giá trị của trận đó. Test mode chỉ có hiệu lực từ trận sau.
4. **Xác định.** Cùng `setup`, `seed` và chuỗi action thì ra cùng state và cùng chuỗi event, kể cả `id`.
5. **Action không hợp lệ** (sai phase, thiếu MP, đang cooldown, trận đã ENDED, trả lời lặp) trả về state cũ và `events = []`. Có hàm `why_rejected(state, action)` cho UI và test.
6. **Engine không đọc đồng hồ (EN-12).** UI đo thời gian, xử lý pause/hint, rồi gửi `elapsed_s` hoặc `timeout`.
7. **Dừng ngay khi kết thúc trận.** Khi một bên về 0 HP và không còn cứu sống, engine phát `combat_ended` rồi dừng step đó. Không chạy tiếp hit, regen, Chrono, debuff tick, telegraph hay timer.

## 2. Đơn vị và làm tròn

- **HP dùng nửa tim nguyên (EN-01):** `1 HP = 2 unit`. Poke = 1 unit, Knight 4 HP = 8 unit.
- **Damage một hit** = `ceil_unit(base × def_mult × vuln_mult)`, với `def_mult ∈ {1, ½, 0}` và `vuln_mult ∈ {1, 2}`. Tính bằng phân số nguyên, không dùng float (DR-05).
- **Hồi sau cứu sống** = `ceil_unit(max_hp × rescue_pct)`.
- **XP** là số nguyên, làm tròn lên (EN-05): 12.5 → 13, 37.5 → 38.

## 3. CombatState

```text
CombatState {
  schema: 1, seed: int, rng_state: int    # RandomNumberGenerator seed/state (EN-02)
  seq: int, turn: int                     # turn bắt đầu 1; lẻ = player, chẵn = enemy
  phase: PLAYER_CHOOSE | PLAYER_QUESTION | AWAIT_END_TURN | ENEMY_START | ENEMY_QTE | ENDED
  config: Dictionary                      # bản chép fixture của trận
  questions: { id → {correct, kind, echo_of, subcat} }
  queue: [question_id], queue_pos: int    # thứ tự câu xác định cho trận
  difficulty: casual | normal | hard | extreme
  timer: { normal_limit_s: int|null }     # giữ qua lượt; null = Casual
  question: null | { id, kind: opening|attack|defense|skill|qte, hint_level, bought: [int],
                     timed_out: bool, resolved: bool }
  pending_action: null | { kind, skill_id? }
  player: { hp, max_hp, shield,
            guard_until_turn: int|null,
            parry_until_turn: int|null,   # Counter Stance đang có
            ready_turn: { rage: int, counter_stance: int },
            rescues: { dawn_used, chrono_used } }
  fairy: { id, mp: int, asleep: bool }
  chrono: { charge_pct: 0..100 }
  enemy: { id, hp, max_hp, shield, stun: int, vulnerable: int,
           guard_until_turn: int|null, planned: null | {move_id, charge: bool}, heals_used: int }
  log: [AnswerRecord]                     # mỗi lần trả lời đúng một record, xem §8
  outcome: null | win | loss
}
```

**Stack:** `stun` và `vulnerable` là số lượt còn lại, tính cả lượt áp dụng; mỗi `turn_ended` trừ 1.
- Vulnerable **cộng** stack từ mọi nguồn (DR-08, SL-02).
- Stun **chỉ làm mới thời lượng**: `stun = max(stun, new)`, để tránh khóa Stun liên tục (EN-08).

## 4. Action

| Action | Phase hợp lệ | Ghi chú |
|---|---|---|
| `choose {kind: opening\|attack\|defense\|skill, skill_id?}` | PLAYER_CHOOSE | Ở T1, khi Knight khởi chiến, chỉ `opening` hợp lệ. Từ T3 trở đi, `opening` bị từ chối. Skill đang cooldown thì bị từ chối |
| `hint {level}` | PLAYER_QUESTION, ENEMY_QTE | Mua đúng cấp đó. Mở lại cấp đã mua thì miễn phí. Khi ngủ chỉ có cấp 1. Bị từ chối nếu MP sẽ xuống dưới `mp_min` |
| `answer {pick, elapsed_s}` | PLAYER_QUESTION, ENEMY_QTE | Mỗi câu chỉ resolve một lần. `elapsed_s` bắt buộc, ≥ 0; thiếu thì bị từ chối, để không ai được thưởng tốc độ tối đa chỉ vì thiếu số đo |
| `timeout` | PLAYER_QUESTION | Gây poke và chia đôi timer, đặt `question.timed_out = true`. Câu vẫn mở. Gọi liên tiếp được. Casual không có timeout câu thường |
| `timeout` | ENEMY_QTE | Tính là QTE sai và resolve câu |
| `end_turn` | AWAIT_END_TURN | Chỉ dùng khi địch đã báo tụ lực |
| `next` | ENEMY_START | UI gọi để chạy lượt địch |

## 5. Thứ tự xử lý

### Lượt player (T lẻ)
1. `turn_started`. Câu hỏi lấy theo `queue`.
2. `choose` → `question_presented {id, kind, limit_s}`.
3. Mỗi `hint` → `hint_bought {level, cost}`, `mp_changed`, và `fairy_slept` nếu MP ≤ 0.
4. Mỗi `timeout` → `poke` (1 unit, bỏ qua mọi hệ số, guard và parry) → shield → HP → cứu sống (§5.4). Nếu trận kết thúc thì dừng. Nếu không → `timer_halved {limit_s}` (ceil, sàn 10).
5. `answer` → `answer_resolved {correct, hint_level, elapsed_s, timed_out}` → ghi đúng **một** `AnswerRecord`.
6. **Resolve action** (mỗi hit kiểm outcome ngay sau hit, §1.7):
   - **Opening đúng:** 1 hit `base + opening_bonus`, rồi Stun 2 (refresh) và Vulnerable +3 (DR-06/07).
   - **Attack đúng:** 1 hit `base`.
   - **Defense đúng:** `guard_set {until: T+1}`. Nếu `turn ≥ ready_turn.counter_stance` thì thêm `parry_ready {until: T+1}` và `cooldown_started {counter_stance, ready: T+3}` (EN-04, CD 3).
   - **Defense sai:** không có guard, không có parry, Counter Stance không vào cooldown (EN-11).
   - **Rage đúng:** Vulnerable +5 lên địch. **Rage sai:** không có hiệu ứng. Đúng hay sai, Rage đều vào `cooldown_started {rage, ready: T+9}`.
   - **Opening/Attack sai:** `action_failed` (EN-13: opening sai thì không Stun).
7. **Lên kế hoạch lượt địch** (một lần roll cho mỗi lượt địch, EN-10):
   - Nếu `enemy.stun > 0` thì không roll, không báo tụ lực.
   - Ngược lại, roll bảng trọng số theo HP% của địch → `planned = {move_id, charge}`.
   - Nếu `charge = true` → `telegraph {move_id}` → AWAIT_END_TURN. Ngược lại thì tự kết thúc lượt.
   - Không còn key `qte.chance` riêng: đòn tụ lực chỉ là một dòng trong bảng trọng số.
8. **Kết thúc lượt:** MP hồi `regen` (×2 khi ngủ, tối đa `mp_max`) → `fairy_woke` nếu MP > 0 → Chrono +20% → `debuff_tick` → guard/parry hết hạn nếu `until == T` → `turn_ended` → ENEMY_START.

### Lượt địch (T chẵn)
1. `turn_started`.
2. Nếu `stun > 0`: `enemy_stunned_skip`, xóa `planned`. Không có câu hỏi, không có record. Sang bước 5.
3. Nếu `planned.charge`: `question_presented {kind: qte, limit_s: qte.limit_s}` → ENEMY_QTE. Sau `answer` hoặc `timeout`: ghi đúng một `AnswerRecord`, xóa `planned`, rồi:
   - **Đúng:** hit 1 = `stun_applied` (refresh 2), `interrupted`, Vulnerable +2. Hit 2…n (`qte.hits − 1` hit) = `base × vuln` qua damage pipeline.
   - **Sai/timeout, không phải Casual:** `special_attack` → damage pipeline lên player (guard áp, parry không áp).
   - **Sai/timeout, Casual:** `dodged`. HP không đổi; record có cờ `qte_casual_fail` nên XP cũng không đổi.
4. Nếu không tụ lực, thực hiện `planned.move_id`:
   - **attack (normal):** nếu đang có parry → `parry` (0 damage), rồi `counter` = base Knight × Vulnerable của địch qua pipeline. Ngược lại thì damage qua pipeline (guard áp nếu còn).
   - **guard:** địch nhận damage 0.5× tới hết lượt player kế tiếp.
   - **heal:** trong giới hạn `heal_limit`.
   - **skill:** cờ `parryable` lấy từ config.
5. **Kết thúc lượt:** Chrono +20% → `debuff_tick` → guard/parry hết hạn → `turn_ended` → PLAYER_CHOOSE.

### 5.3 Damage pipeline (mọi hit, trừ poke)
`base × def_mult × vuln_mult` → `ceil_unit` → trừ shield → trừ HP → `damage_dealt {target, source, raw, units, shield_absorbed}`. Nếu HP ≤ 0:
- **Địch:** `combat_ended {win}`.
- **Player:** chạy cứu sống.

Poke bỏ qua bước nhân hệ số, các bước còn lại giống hệt.

### 5.4 Cứu sống (chỉ player)
1. **Dawn's Embrace:** nếu chưa dùng và `mp ≥ dawn_cost` → `mp -= cost` → HP = 50% (ceil) → `rescued {dawn}`. Nếu MP về ≤ 0 thì thêm `fairy_slept`.
2. Nếu không: **Chrono** chưa dùng và `charge == 100` → HP = 50% → `rescued {chrono}`.
3. Nếu không: `combat_ended {loss}`.

Sau khi cứu, các hit còn lại của action đang gây lethal bị hủy (EN-09).

## 6. Event

Mọi event có `{id: "seed:seq", seq, turn, type, ...}`:
- **Trận:** `combat_started`, `turn_started`, `turn_ended`, `combat_ended`.
- **Câu hỏi:** `question_presented`, `hint_bought`, `answer_resolved`, `timer_halved`.
- **Action:** `action_failed`, `cooldown_started`, `guard_set`, `parry_ready`, `parry`, `counter`, `dodged`.
- **Damage và trạng thái:** `damage_dealt`, `poke`, `special_attack`, `enemy_move`, `healed`, `stun_applied`, `interrupted`, `debuff_applied`, `debuff_tick`, `enemy_stunned_skip`, `telegraph`.
- **Tài nguyên và cứu sống:** `mp_changed`, `fairy_slept`, `fairy_woke`, `chrono_charged`, `rescued`.

Thứ tự event theo đúng §5. UI có thể gộp các event liền nhau thành một animation, nhưng không được sắp xếp lại.

## 7. Bất biến (mỗi điều có ít nhất một test)

| # | Bất biến |
|---|---|
| I1 | Cùng seed + setup + chuỗi action → cùng state và cùng event |
| I2 | `step` không sửa input; action không hợp lệ → `[]` và state không đổi |
| I3 | Mỗi câu resolve đúng một lần và tạo đúng một `AnswerRecord`; ENDED thì từ chối mọi action |
| I4 | Lượt lẻ là player, lượt chẵn là địch; chỉ `turn_ended` mới tăng turn |
| I5 | Poke không đổi turn, Chrono, cooldown hay `planned`. Poke chỉ đổi MP khi kích hoạt Dawn's Embrace |
| I6 | `mp_min ≤ mp ≤ mp_max`; `asleep ⇔ mp ≤ 0`; khi ngủ chỉ có hint cấp 1; skill có giá cần đủ MP |
| I7 | Mỗi cơ chế cứu dùng tối đa 1 lần; Dawn luôn xét trước Chrono; HP sau cứu = ceil 50% |
| I8 | Địch có `stun > 0`: không hành động, không có câu hỏi, không báo tụ lực, không roll kế hoạch |
| I9 | Parry không áp cho special hay poke; guard không áp cho poke |
| I10 | `vulnerable` cộng dồn, hệ số luôn ×2 |
| I11 | `stun` chỉ làm mới: sau khi áp, `stun = max(cũ, mới)` |
| I12 | Action một hit: damage tính trước, debuff áp sau |
| I13 | Casual QTE sai/timeout: HP và XP không đổi |
| I14 | Timer câu thường chỉ giảm, sàn 10 giây, giữ qua các lượt |
| I15 | Sau `combat_ended` trong một step thì không còn event nào khác |
| I16 | Counter Stance chỉ cấp parry khi `turn ≥ ready_turn.counter_stance`; guard luôn có khi Defense đúng |

## 8. Progression (module riêng)

```text
AnswerRecord { rid: "<combat_id>/<event id>", question_id, kind, correct, hint_level, timed_out,
               elapsed_ratio, difficulty, qte_casual_fail }
QuestionProgress { xp: 0..100, independent_ok, correct_n, wrong_n,
                   pending: int, review_due: bool, echo_bonus_due: int }
Progress { questions: {id → QuestionProgress}, applied: {rid → true} }
apply(progress, record, questions, config) → { progress, events }
```

- **Idempotent:** `apply` bỏ qua record có `rid` đã nằm trong `applied`. Nhờ đó UI có thể ghi sau mỗi câu, sau trận, hoặc cả hai mà mỗi lần trả lời vẫn chỉ được tính một lần.
- `subcat` và `echo_of` lấy từ nội dung câu hỏi qua `question_id`, không lấy từ record.
- **Thứ tự tính khi đúng:**
  1. Nếu `hint_level == 0` → `independent_ok = true`.
  2. Tính phần cộng:
     - **Ôn câu gốc** (câu có `review_due`): nếu `pending > 0` thì hoàn đúng khoản đó. Nếu `pending == 0` thì tính XP như câu đúng thường, gồm bonus đủ điều kiện (EN-15). Sau đó đặt `pending = 0`, `review_due = false`.
     - **Echo** của câu có `echo_bonus_due > 0`: cộng `ceil(echo_pct × base)` vào câu gốc, rồi `echo_bonus_due -= 1`. Bản thân Echo vẫn nhận XP thường của nó.
     - **Trường hợp thường:** `ceil(base × hint_pct × (qte ? 2 : 1) × (1 + speed))`. Có `speed` khi là câu thường, không phải Casual và `timed_out == false`.
  3. Áp trần **trên tổng sau mọi phần cộng**: 80 nếu chưa có `independent_ok`, 100 nếu đã có. C22 đạt 100 vì bước 1 chạy trước bước 3.
- **Sai:** `loss = min(xp, ceil(wrong_pct × base × hint_pct))`, tính trước hệ số QTE. Sau đó `xp -= loss`, `pending += loss`, `review_due = true`, `echo_bonus_due += 1`. Casual QTE sai thì không đổi gì.
- **Sàn XP (EN-15):** nếu XP đã bằng 0 lúc trả lời sai thì `loss = 0` và pending giữ nguyên. Khoản pending còn từ lần sai trước vẫn được hoàn theo quy tắc ôn câu gốc.
- **Echo trước hay câu gốc trước** đều được thưởng như nhau (EN-07). Có test cho cả hai thứ tự.
- **Mastery:** tiểu mục đạt khi mọi câu đạt 100; mục đạt khi mọi tiểu mục đạt.
- **speed(r)** = `0.5 × clamp((1 − r) / 0.95, 0, 1)` (EN-06). C23 cho +25 rồi +38.

## 9. Config key cho test mode

Mọi số mà §5 và §8 dùng:

| Nhóm | Key |
|---|---|
| HP | `hp.player`, `hp.enemy.<id>` |
| Damage | `dmg.base.knight`, `dmg.opening_bonus`, `dmg.enemy.<id>.<move>` |
| Hệ số | `mult.guard`, `mult.vulnerable`, `mult.enemy_guard` |
| Debuff và skill | `debuff.opening.stun`, `debuff.opening.vulnerable`, `debuff.qte.stun`, `debuff.qte.vulnerable`, `rage.stacks`, `rage.cd`, `counter_stance.cd` |
| QTE | `qte.hits`, `qte.limit_s` |
| Timer | `poke.units`, `timer.<difficulty>`, `timer.floor_s`, `timer.divisor` |
| Fairy | `fairy.<id>.{mp_start, mp_min, mp_max, regen, sleep_mult, hint_cost[1..4], dawn_cost}` |
| Cứu sống | `chrono.per_turn_pct`, `rescue.hp_pct` |
| Địch | `enemy.<id>.behavior` (dải HP% → trọng số các move, gồm move có `charge: true`), `enemy.<id>.heal_limit`, `enemy.<id>.moves.<move>.{parryable, heal}` |
| XP | `xp.base`, `xp.hint_pct[1..4]`, `xp.qte_mult`, `xp.wrong_pct`, `xp.echo_pct`, `xp.cap_before_independent`, `xp.cap`, `xp.speed_curve` |

**Hằng số luật** (không phải config): lượt lẻ/chẵn, thứ tự pipeline, thứ tự cứu sống, quy tắc cộng/refresh stack.

## 10. Bố cục Godot và test

```text
game/                                   # dự án Godot 4.7 (EN-03)
  engine/combat/combat_engine.gd        # CombatEngine.start / step / why_rejected
  engine/combat/damage.gd               # pipeline, ceil_unit, cứu sống
  engine/combat/events.gd               # emit event + RNG có seed/state trong state
  engine/progression/progression.gd     # apply, mastery
  engine/config/combat_fixture.json     # test fixture
  tests/run_tests.gd                    # extends SceneTree; exit 1 nếu có test fail (EN-02)
  tests/test_*.gd
  combat_view/                          # presenter: đọc event, không chứa luật
```

Chạy test: `powershell -File game/run_tests.ps1`. Script này gọi Godot headless và fail khi có assertion sai **hoặc** có `SCRIPT ERROR`, vì lỗi runtime GDScript làm test dừng giữa chừng mà không fail assertion nào.

`setup.enemy_script` (danh sách move) được dùng trước RNG, dành cho test và tutorial. Hết danh sách thì engine quay về bảng trọng số.

Mỗi ca kiểm map sang test. Ca bổ sung cho bản 2:
- **C24:** Counter Stance CD 3 (T5 có parry, T7 chỉ guard, T9 lại có parry).
- **C25:** áp Stun lần hai chỉ làm mới, không cộng.
- **C26:** hai timeout liên tiếp, poke lethal được cứu, poke lethal gây thua.
- **C27:** Echo trước và câu gốc trước cho cùng kết quả.
- **C28 (EN-15):** sai ở 0 XP giữ nguyên XP và pending; ôn đúng với pending bằng 0 nhận XP theo công thức câu đúng, gồm bonus đủ điều kiện.

## 11. Thứ tự triển khai

1. `damage.gd` cùng test: pipeline, ceil_unit, cứu sống.
2. `combat_engine.gd`: phase, lượt, opening, attack/defense, Counter Stance, end_turn.
3. Kế hoạch lượt địch, QTE, Stun, stack, Rage.
4. Timeout và poke, Casual.
5. `progression.gd`.
6. Test invariant với nhiều seed.
7. Presenter với placeholder art.
