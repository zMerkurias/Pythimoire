# Engine spec v2 — combat và progression cho bản test Godot

Trạng thái: **bản nháp NS-04**, ngày 2026-11-23. Luật lấy từ [DECISIONS.md](DECISIONS.md), [COMBAT.md](COMBAT.md) và [PROGRESSION.md](PROGRESSION.md). File này chỉ mô tả cách đưa luật vào code và test, không thêm luật mới. Mục nào ghi **EN-xx** là lựa chọn kỹ thuật đang chờ duyệt trong [approval EN](../approvals/2026-11-23-engine-spec.md).

## 1. Nguyên tắc

1. **Luật thuần.** Engine không dùng Node, scene, signal, `Time`, `randi()` toàn cục hay file I/O. UI chỉ gửi action và phát lại event (VT-06).
2. **Hàm thuần.** `start(config, setup, seed) → {state, events}` và `step(state, action) → {state, events}`. `step` không sửa `state` đầu vào; nó làm việc trên `state.duplicate(true)`. Đây là mẫu của `prototypes/engine/combat.js` v1.
3. **Xác định.** Cùng `config`, `setup`, `seed` và chuỗi action thì ra cùng state và cùng chuỗi event, kể cả `id`.
4. **Action không hợp lệ** (sai phase, thiếu MP, skill đang cooldown, trận đã kết thúc, trả lời lặp) trả về `state` cũ và `events = []`. Không ném lỗi. Có thêm một hàm phụ `why_rejected(state, action)` cho UI và test.
5. **Engine không đọc đồng hồ.** UI đo thời gian, xử lý pause/hint, và gửi `elapsed_s` hoặc action `timeout`. Engine chỉ giữ giới hạn timer và quy tắc chia đôi.
6. **Số liệu từ config.** Mọi con số (HP, base, MP, giá, CD, %, timer, XP) nằm trong config. Test mode chỉnh config, không chỉnh code (VT-18).

## 2. Đơn vị và làm tròn

- **HP/damage dùng nửa tim nguyên (EN-01):** `1 HP = 2 unit`. Ví dụ poke 0.5 HP = 1 unit, Knight 4 HP = 8 unit.
- Damage một hit = `ceil_unit(base_hp × def_mult × vuln_mult)`, trong đó `def_mult ∈ {1, 0.5, 0}` và `vuln_mult ∈ {1, 2}`. Kết quả làm tròn lên mốc nửa tim (DR-05). Phép tính dùng phân số nguyên, không dùng float.
- Hồi sau cứu sống = `ceil_unit(max_hp × 0.5)`.
- **XP là số nguyên, làm tròn lên (EN-05):** ví dụ 12.5 → 13 và 37.5 → 38.

## 3. CombatState

```text
CombatState {
  schema: 1
  seed: int, rng_state: int          # RandomNumberGenerator.seed/.state (EN-02)
  seq: int                            # số event đã phát
  turn: int                           # bắt đầu 1; lẻ = player, chẵn = enemy
  phase: PLAYER_CHOOSE | PLAYER_QUESTION | AWAIT_END_TURN
       | ENEMY_START | ENEMY_QTE | ENDED
  difficulty: casual | normal | hard | extreme
  timer: { normal_limit_s: int|null, qte_limit_s: int }   # normal_limit_s đã chia đôi giữ qua lượt
  question: null | {
    id, kind: attack|defense|skill|opening|qte,
    hint_level: 0..4, bought: [levels], timed_out: bool, resolved: bool
  }
  pending_action: null | { kind, skill_id? }
  player: {
    hp: unit, max_hp: unit, shield: unit,
    guard_until_turn: int|null,         # hết sau lượt địch kế tiếp
    parry_ready: bool,                  # Counter Stance (EN-04)
    skills: { rage: { ready_turn: int } },
    rescues: { dawn_used: bool, chrono_used: bool }
  }
  fairy: { id: "lumi", mp: int, asleep: bool }
  chrono: { charge_pct: 0..100 }
  enemy: {
    id, hp: unit, max_hp: unit, shield: unit,
    stun: int, vulnerable: int,         # stack = số lượt còn lại, tính cả lượt áp dụng
    guard_until_turn: int|null,
    charging: null | { move_id },
    heals_used: int
  }
  log: [ AnswerRecord ]                 # đầu vào cho progression, xem §8
  outcome: null | win | loss
}
```

Config (`combat_fixture.json`, là **test fixture**, không phải canon) được tham chiếu bằng id và không nằm trong state.

## 4. Action

| Action | Phase hợp lệ | Ghi chú |
|---|---|---|
| `choose {kind: attack\|defense\|skill, skill_id?}` | PLAYER_CHOOSE | Mở câu hỏi. Ở T1, nếu Knight khởi chiến, kind bắt buộc là `opening`. Skill đang cooldown thì bị từ chối |
| `hint {level}` | PLAYER_QUESTION, ENEMY_QTE | Mua đúng cấp đó. Mở lại cấp đã mua thì miễn phí. Khi ngủ chỉ có cấp 1. Bị từ chối nếu giá làm MP xuống dưới `mp_min` |
| `answer {pick, elapsed_s}` | PLAYER_QUESTION, ENEMY_QTE | Mỗi câu chỉ resolve một lần |
| `timeout` | PLAYER_QUESTION | Gây poke và chia đôi timer. Câu vẫn mở, phase giữ nguyên |
| `timeout` | ENEMY_QTE | Tính như QTE sai |
| `end_turn` | AWAIT_END_TURN | Chỉ cần khi địch đã báo tụ lực (COMBAT §4) |
| `next` | ENEMY_START | UI gọi để chạy lượt địch, nhờ vậy UI quyết định nhịp animation |

## 5. Thứ tự xử lý

### Lượt player (T lẻ)
1. `turn_started`.
2. `choose` → `question_presented {id, kind, limit_s}`.
3. Mỗi `hint` → `hint_bought {level, cost}`, `mp_changed`, và `fairy_slept` nếu MP ≤ 0.
4. Mỗi `timeout` → `poke` (1 unit, bỏ qua guard/parry và mọi hệ số) → **damage pipeline lên player** → `timer_halved {limit_s}` (ceil, sàn 10). Poke không đổi turn, MP, Chrono hay cooldown.
5. `answer` → `answer_resolved {correct, hint_level, elapsed_s, timed_out}`, rồi thêm `AnswerRecord` vào `log`.
6. **Resolve action:**
   - Attack đúng: 1 hit `base`.
   - Opening đúng: 1 hit `base + bonus`, sau đó áp Stun 2 và Vulnerable 3 (DR-06/07).
   - Defense đúng: `guard_set {until_turn: T+1}`, `parry_ready = true` (EN-04).
   - Rage đúng: `debuff_applied {vulnerable, +5}`.
   - Câu sai: action vẫn tốn lượt và gây `action_failed`. Skill vẫn vào cooldown.
   - Skill (đúng hay sai) → `cooldown_started {skill, ready_turn: T + cd}`.
7. Địch về 0 HP → `combat_ended {win}` → ENDED.
8. **Kiểm báo tụ lực:** nếu `enemy.stun == 0` và hành vi địch (RNG, EN-10) chọn đòn tụ lực → `telegraph {move_id}` → AWAIT_END_TURN. Ngược lại thì tự kết thúc lượt.
9. **Kết thúc lượt:** MP hồi `regen` (×2 nếu đang ngủ, không vượt `mp_max`) → `fairy_woke` nếu MP > 0 → Chrono +20% (tối đa 100) → `debuff_tick` (mỗi stack −1, không dưới 0) → guard hết hạn nếu `guard_until_turn == T` → `turn_ended`. Bước 8 luôn chạy **trước** bước trừ stack (SL-01, COMBAT §6).

### Lượt địch (T chẵn)
1. `turn_started`.
2. Nếu `enemy.stun > 0`: `enemy_stunned_skip`, hủy `charging` nếu có, không có câu hỏi, rồi tới bước 6.
3. Nếu đang tụ lực: `question_presented {kind: qte, limit_s: 30}`.
   - **Đúng:** hit 1 → `stun_applied {+2}`, `interrupted`, `debuff_applied {vulnerable, +2}`. Hit 2 → base × 2 qua damage pipeline. Thưởng QTE được ghi trong `AnswerRecord`.
   - **Sai/timeout, không phải Casual:** `special_attack` → damage pipeline lên player (guard áp, parry không áp).
   - **Sai/timeout, Casual:** `dodged`, không mất HP, không trừ XP.
4. Nếu không tụ lực, địch chọn move bằng RNG theo bảng hành vi:
   - `attack` (normal): nếu `parry_ready` thì `parry` (0 damage) và `counter` = base Knight × Vulnerable của địch. Nếu không thì đi qua damage pipeline.
   - `guard`: địch giảm damage nhận vào còn 0.5×.
   - `heal`: dưới giới hạn `heals_used`.
   - `skill`: cờ `parryable` lấy từ config.
5. Player về 0 HP và không còn cứu sống → `combat_ended {loss}`.
6. Kết thúc lượt: Chrono +20% → `debuff_tick` → guard và `parry_ready` hết hạn nếu tới hạn → `turn_ended`.

### Damage pipeline (mọi hit, trừ poke)
`base × def_mult (guard/parry của đích) × vuln_mult (đích có vulnerable > 0)` → `ceil_unit` → trừ shield trước → trừ HP → `damage_dealt {target, source, raw, units, shield_absorbed}`. Nếu HP ≤ 0 → kiểm cứu sống. Poke bỏ qua bước nhân hệ số nhưng vẫn đi qua shield, HP và cứu sống.

### Cứu sống (chỉ player)
1. **Dawn's Embrace:** chưa dùng và `mp ≥ dawn_cost` → `mp -= cost` → HP = 50% (ceil) → `rescued {by: dawn}`. Nếu MP về ≤ 0 → `fairy_slept`.
2. Nếu không: **Chrono Reversal** chưa dùng và `charge == 100` → HP = 50% → `rescued {by: chrono}`.
3. Nếu không: `combat_ended {loss}`.

Một lần cứu sống kết thúc cả action đang gây lethal: các hit còn lại của action đó bị hủy (EN-09).

## 6. Event

Mọi event có `{id: "seed:seq", seq, turn, type, ...}`. Danh sách:
- **Trận:** `combat_started`, `turn_started`, `turn_ended`, `combat_ended`.
- **Câu hỏi:** `question_presented`, `hint_bought`, `answer_resolved`, `timer_halved`.
- **Action:** `action_failed`, `cooldown_started`, `guard_set`, `parry`, `counter`, `dodged`.
- **Damage và trạng thái:** `damage_dealt`, `poke`, `special_attack`, `stun_applied`, `interrupted`, `debuff_applied`, `debuff_tick`, `enemy_stunned_skip`, `telegraph`.
- **Tài nguyên và cứu sống:** `mp_changed`, `fairy_slept`, `fairy_woke`, `chrono_charged`, `rescued`.

Thứ tự event trong một `step` phải theo đúng §5. UI không được sắp xếp lại; UI chỉ được gộp các event liền nhau thành một animation.

## 7. Bất biến (mỗi điều có ít nhất một test)

| # | Bất biến | Nguồn |
|---|---|---|
| I1 | Cùng seed + config + chuỗi action → cùng state và cùng event | VT-06 |
| I2 | `step` không sửa input; action không hợp lệ → `[]`, state không đổi | §1 |
| I3 | Mỗi câu resolve đúng một lần; ENDED thì từ chối mọi action | v1 |
| I4 | Lượt lẻ là player, lượt chẵn là địch; chỉ `turn_ended` mới tăng turn | CR-1 |
| I5 | Poke không đổi turn, MP, Chrono, cooldown hay move kế tiếp của địch | VT-05 |
| I6 | `mp_min ≤ mp ≤ mp_max`; `asleep ⇔ mp ≤ 0` sau mỗi thay đổi; khi ngủ chỉ có hint cấp 1; skill có giá cần đủ MP | COMBAT Mana |
| I7 | Mỗi cơ chế cứu sống dùng tối đa 1 lần; Dawn luôn xét trước Chrono; HP sau cứu = ceil 50% | R-16–18 |
| I8 | Địch có `stun > 0`: không hành động, không có câu hỏi, không báo tụ lực | SL-01 |
| I9 | Parry không bao giờ áp cho special hay poke; guard không bao giờ áp cho poke | VT-04/05 |
| I10 | Stack ≥ 0; áp thêm thì cộng dồn; hệ số Vulnerable luôn ×2 dù bao nhiêu stack | DR-08, SL-02 |
| I11 | Action một hit: damage tính trước, debuff áp sau | DR-06 |
| I12 | Casual QTE sai/timeout: HP và XP không đổi | R-07 |
| I13 | Timer câu thường chỉ giảm, sàn 10 giây, giữ qua các lượt trong trận | VT-14 |
| I14 | Địch về 0 HP → trận kết thúc ngay trong step đó | v1 |

## 8. Progression (module riêng)

Combat chỉ ghi `AnswerRecord`. Progression đọc chúng sau mỗi câu, hoặc sau trận nếu UI chọn vậy.

```text
AnswerRecord { question_id, echo_of: id|null, kind, correct, hint_level,
               timed_out, elapsed_ratio, difficulty, qte_casual_fail: bool }
QuestionProgress { xp: 0..100, independent_ok: bool, correct_n, wrong_n,
                   pending: int, echo_bonus_due: int }
record(progress, record, config) → { progress, events }
```

- **Đúng, không có pending:** `gain = base × hint_pct[h]`. Nhân thêm ×2 nếu là QTE. Nhân thêm `(1 + speed(elapsed_ratio))` nếu được thưởng tốc độ (câu thường, không phải Casual, chưa timeout). Làm tròn lên. Áp trần: 80 nếu chưa có `independent_ok`, 100 nếu đã có.
- **Đúng với hint 0** → `independent_ok = true`.
- **Ôn câu gốc** (câu có `pending > 0`) đúng → `xp += pending` thay cho XP thường, `pending = 0` (DR-01/02).
- **Echo đúng** khi câu gốc có `echo_bonus_due > 0` → cộng `ceil(0.5 × base)` vào câu gốc, `echo_bonus_due -= 1` (EN-07).
- **Sai:** `loss = min(xp, ceil(0.5 × base × hint_pct[h]))`, tính trước hệ số QTE. `xp -= loss`, `pending += loss`, `echo_bonus_due += 1`. Casual QTE sai thì `loss = 0`.
- Tiểu mục đạt mastery khi mọi câu đạt 100. Mục đạt mastery khi mọi tiểu mục đạt mastery.
- `speed(r)`: hàm trong config. Default thử: `0.5 × clamp((1 − r) / 0.95, 0, 1)`, nên r = 5% → +50% và r = 100% → 0 (EN-06).

## 9. Config key cho test mode

`hp.player`, `hp.enemy.<id>` · `dmg.base.knight`, `dmg.opening_bonus`, `dmg.enemy.<move>` · `mult.guard`, `mult.vulnerable` · `debuff.stun.default`, `debuff.vulnerable.default`, `debuff.opening_extra`, `rage.stacks`, `rage.cd` · `qte.hits`, `qte.limit_s`, `qte.chance.<enemy>` · `poke.units` · `timer.<difficulty>`, `timer.floor_s`, `timer.divisor` · `fairy.lumi.{mp_start, mp_min, mp_max, regen, sleep_mult, hint_cost[1..4], dawn_cost}` · `chrono.per_turn_pct` · `rescue.hp_pct` · `enemy.<id>.behavior` (bảng trọng số theo HP%), `enemy.<id>.heal_limit` · `xp.base`, `xp.hint_pct[1..4]`, `xp.qte_mult`, `xp.wrong_pct`, `xp.echo_pct`, `xp.cap_before_independent`, `xp.speed_curve`.

## 10. Bố cục Godot và test

```text
game/                                 # dự án Godot 4.7 (EN-03)
  engine/combat/combat_engine.gd      # class_name CombatEngine: start, step, why_rejected
  engine/combat/damage.gd             # pipeline, ceil_unit, cứu sống
  engine/combat/enemy_ai.gd           # chọn move bằng RNG trong state
  engine/progression/progression.gd   # record, mastery
  engine/config/combat_fixture.json   # test fixture
  tests/run_tests.gd                  # extends SceneTree, exit code ≠ 0 khi fail (EN-02)
  tests/test_cases.gd                 # C01–C23
  tests/test_invariants.gd            # I1–I14, chạy N seed ngẫu nhiên × chuỗi action hợp lệ
  combat_view/                        # presenter: đọc event, không chứa luật
```

Lệnh chạy test: `<godot>_console.exe --headless --path game --script res://tests/run_tests.gd`.

Mỗi ca kiểm map sang một test:
- C01–C06 và C15–C19: combat.
- C07–C10 và C14: tài nguyên và cứu sống.
- C11 và C20: poke.
- C12 và C21–C23: progression.
- C13: Casual.

Test invariant chạy mỗi seed hai lần và so chuỗi event (I1).

## 11. Thứ tự triển khai đề xuất

1. `damage.gd` cùng test đơn vị: ceil_unit, pipeline, cứu sống (C03, C04, C06, C10, C20).
2. `combat_engine.gd`: phase, lượt, opening, attack/defense, end_turn (C01, C02, C07–C09, C14).
3. QTE, Stun, stack, Rage (C05, C15–C19).
4. Timeout và poke (C11), Casual (C13).
5. `progression.gd` (C12, C21–C23).
6. Test invariant với nhiều seed.
7. Sau cùng mới làm presenter với placeholder art.
