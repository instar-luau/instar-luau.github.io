---
layout: ../../layouts/Guide.astro
description: Every Instar lint rule, including Luau diagnostics, Roblox checks, automatic fixes, and suppression directives.
---

[Configure rules](/docs/configuration/#linting) by exact, case-sensitive name. The [default](#default) rules look for likely mistakes. Turn on the [optional](#optional) ones by name, or all of them with `preset = "all"`.

**fix** marks an automatic correction. Inspect the diff with `instar lint --fix --preview` and apply it with `instar lint --fix`. See [rule options](/docs/configuration/#rule-options) to customize individual checks.

`deprecated_api`, `format_string`, and `table_operations` cover only cases detectable without type inference.

## Suppressing diagnostics

Suppress the next statement with `ignore`, a region with `off` and `on`, or the whole file with `ignore all`. Separate names with commas or spaces; omit them for all rules.

```luau
-- instar-lint ignore unused_variable
local unused = 1

-- instar-lint off must_use
math.floor(1)
-- instar-lint on

-- instar-lint ignore all global_usage
```

Rules shared with Luau also follow `--!nolint` with Luau's own names, such as `--!nolint LocalShadow`. `LocalUnused`, `FunctionUnused`, and `ImportUnused` stand for `unused_variable`, and `DeprecatedGlobal` for `deprecated_api`.

## Default

These run unless you turn them off.

| Rule                                    | Reports                                                                     |
| --------------------------------------- | --------------------------------------------------------------------------- |
| `bad_string_escape`                     | Unknown string escapes.                                                     |
| `compare_nan`                           | `==` or `~=` with NaN, even against itself.                                 |
| `constant_condition`                    | Conditions that always succeed or always fail, except in endless loops.     |
| `constant_table_comparison`             | `t == {}` tests identity, not emptiness.                                    |
| `length_as_condition`                   | `#t` as a condition; zero is truthy.                                        |
| `zero_step_loop`                        | Numeric `for` with a zero step.                                             |
| `divide_by_zero`                        | Division or modulo by literal zero.                                         |
| `empty_if`                              | Empty conditional branches.                                                 |
| `empty_loop`                            | Empty loop bodies.                                                          |
| `if_same_then_else`                     | Identical branch bodies.                                                    |
| `almost_swapped`                        | `a = b; b = a` instead of a swap.                                           |
| `must_use`                              | Discarded results of pure calls like `math.floor`.                          |
| `self_assignment`                       | Redundant assignments like `x = x`. **fix**                                 |
| `ignored_pcall_result`                  | Unchecked `pcall` or `xpcall` success flags.                                |
| `unscoped_variables`                    | Assignments to undeclared globals.                                          |
| `roblox_incorrect_color3_new_bounds`    | `Color3.new` components outside 0–1.                                        |
| `roblox_manual_fromscale_or_fromoffset` | Zero offsets (`fromScale`) or zero scales (`fromOffset`).                   |
| `roblox_prefer_get_players`             | `Players:GetChildren()` can include non-players.                            |
| `roblox_suspicious_udim2_new`           | Two numbers set X scale and offset, not X and Y.                            |
| `unused_variable`                       | Bindings and imports that are never read.                                   |
| `restricted_globals`                    | Access to globals listed in `names`.                                        |
| `restricted_module_paths`               | String imports listed in `paths`.                                           |
| `unknown_global`                        | Reads of globals that nothing defines, in files without type checking.      |
| `global_used_as_local`                  | Globals confined to one function.                                           |
| `local_shadow`                          | Names hiding locals or referenced globals.                                  |
| `same_line_statement`                   | Consecutive statements starting on one line.                                |
| `multi_line_statement`                  | Continuations not indented past the statement start.                        |
| `builtin_global_write`                  | Writes to declared globals.                                                 |
| `placeholder_read`                      | Reads of the `_` placeholder.                                               |
| `unreachable_code`                      | Statements after `return`, `break`, `continue`, or `error`.                 |
| `unknown_type`                          | Unknown names compared with `type` or `typeof`.                             |
| `for_range`                             | Suspicious loop bounds, direction, or indexing.                             |
| `unbalanced_assignment`                 | Mismatched value and binding counts.                                        |
| `implicit_return`                       | Mixed explicit and implicit returns outside strict mode.                    |
| `table_literal`                         | Duplicate table keys or indices.                                            |
| `uninitialized_local`                   | Locals read but never assigned.                                             |
| `duplicate_function`                    | Duplicate function definitions in one block.                                |
| `duplicate_condition`                   | Repeated conditions in `if`, `and`, or `or` chains.                         |
| `duplicate_local`                       | Names repeated in one declaration.                                          |
| `misleading_and_or`                     | `a and b or c` with `b` equal to `nil` or `false`.                          |
| `integer_parsing`                       | Numeric literals outside representable precision or range.                  |
| `comparison_precedence`                 | `not a == b` and other misleading comparisons.                              |
| `comment_directive`                     | Invalid, repeated, or misplaced `--!` directives.                           |
| `redundant_native_attribute`            | `@native` in a `--!native` module.                                          |
| `format_string`                         | Invalid format, pack, pattern, replacement, or date strings.                |
| `table_operations`                      | Off-by-one positions or a shared table in `table.create`.                   |
| `deprecated_api`                        | Deprecated table APIs, numeric `getfenv`/`setfenv`, or `@deprecated` calls. |

## Optional

These are matters of style, or need a closer look. Give them a level to turn them on.

| Rule                       | Reports                                                     |
| -------------------------- | ----------------------------------------------------------- |
| `mixed_table`              | Mixed list entries and keyed fields.                        |
| `non_const_require`        | `require` without one known path or instance.               |
| `type_check_inside_call`   | `type(x == 'number')` instead of `type(x) == 'number'`.     |
| `prefer_const`             | Locals never reassigned, even if their contents change.     |
| `and_or_conditional`       | `and`/`or` in place of an `if` expression.                  |
| `collapsible_if`           | Nested branches that can share one condition.               |
| `else_after_return`        | `else` after all earlier branches return.                   |
| `negated_condition`        | Negated conditions with swappable branches.                 |
| `parenthesized_conditions` | Unnecessary parentheses around conditions. **fix**          |
| `if_expression_assignment` | Branches assigning the same local.                          |
| `global_usage`             | All global reads and writes.                                |
| `loop_invariant_call`      | Repeated math calls with fixed inputs, like `math.sqrt(2)`. |
| `manual_table_clone`       | Entry-copying loops replaceable by `table.clone`.           |
| `string_concat_in_loop`    | Repeated copying of a growing string.                       |
