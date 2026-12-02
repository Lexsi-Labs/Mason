# Runbook: driving `mason-tui run`

How a script, a CI job or another agent runs Mason with nobody watching. It covers the flags, what happens without a person, stream-json, the JSON result and the exit codes.

The published JSON Schemas (`run-result.schema.json`, `stream-output.schema.json`, `stream-input.schema.json`, `events.schema.json`) are the contract. When this page and a schema disagree, the schema is right.

## Run one task

```bash
export MASON_TOKEN=…        # never pass --token on the command line: other users can see arguments
mason-tui run --model <model> --output-format json "fix the failing test"
```

- Put flags **before** the task. A `run` flag after the task exits `2`.
- With no task argument and piped stdin, `run` reads the task from stdin (waits up to 30 s, reads at most 1 MiB). A task argument wins.
- `mason-tui -p` is the short form. Any launch whose first word is `run` uses this mode.
- Always pass `--model`. Without it the server's default applies and the result's `model_source` says so.

## Flags

| Flag | Default | What it does |
|---|---|---|
| `--model <name>` | the server's | The model to run. With it, routing is off: the model you name is the model called. |
| `--provider <name>` | `lexsi` with `--model` | The model backend. |
| `--permissions <mode>` | the server's | `gated`, `accept_edits`, `auto_risk` or `open`. Any other value exits `2`. |
| `--config <json or file>` | none | Start-frame config: inline JSON if it starts with `{`, else a file holding a JSON object. `--model`, `--provider` and `--permissions` win over it. |
| `--output-format` | `text` | `text` (the reply), `json` (one result line), `stream-json` (every frame and the result last), `events` (typed lines). |
| `--input-format` | `text` | `stream-json` reads commands from stdin. It needs `--output-format stream-json` or `events`. |
| `--resume <session id>` | none | Resume that session and send it the task. A task is required (an argument, or a `submit` line with `--input-format stream-json`); piped stdin is not read with `--resume`. A `--resume` with nothing to send exits `2`. |
| `-c`, `--continue` | off | Resume the last `run` session in this project. The task is then optional. Cannot be combined with `--resume`. |
| `--tag <text>` | none | A label stored on the server's run log (at most 128 characters), echoed in the result's `tag`. |
| `--trust-project` | off | Follow the repository's `AGENTS.md` / `CLAUDE.md` and load its `.mason` skills. |
| `--scratchpad` | off | Ask for the session scratchpad. Without it a headless run has none. |
| `--max-turns <n>` | server's (20) | Stop after this many tool-call iterations. |
| `--max-tokens <n>` | none | Stop after this many prompt and completion tokens. |
| `--timeout <seconds>` | none | Stop after this much wall-clock time. |
| `--effort low\|medium\|high` | server's | Reasoning effort, where the model supports it. |
| `--plan` | off | Plan mode: explore and plan, do not edit. |
| `--disallowed-tools <a,b>` | none | Tool ids the agent may not use, for example `shell,write`. |
| `-o`, `--output-last-message <file>` | none | Also write the final reply to a file. |
| `--project <path>` | current directory | The repository the agent works in. A missing path exits `2`. |
| `--server <url>` | the logged-in server | The gateway. |
| `--verbose` | off | More detail on stderr. |

`run` ignores choices made in the TUI's Home and Settings, so one command behaves the same on every machine.

## What happens with nobody watching

- **Approvals are denied.** The model is told no person is present and carries on without the call. Each denial goes to stderr and into the result's `denied_approvals`. To answer approvals yourself, use `--input-format stream-json`.
- **Questions are skipped.** The model states its assumption and carries on (`skipped_questions`).
- **The repository's instructions are ignored** unless you pass `--trust-project`.
- **Hooks fail closed.** An allowed `before_tool.sh` that exits non-zero, times out or cannot start denies the call. A hook that changed since it was allowed makes `run` exit `2` before connecting.
- **The config must apply as sent.** If the server ignores, replaces or rejects a key, `run` prints one line per key on stderr and exits `2` before any model is called.
- **The model must be the one you asked for.** With `--model`, a different called model cancels the turn, refuses every later tool call and exits `4`. This stops only tools this client runs: a server-run or sandbox tool from the mismatched call cannot be stopped.
- **Ctrl-C cancels.** The first SIGINT or SIGTERM kills a running shell command, cancels the turn and waits up to 10 s for the server, then up to 10 s more. Exit is `130` or `143`. A second signal exits at once.
- **A dropped connection is retried.** Up to 5 redials per drop. If they fail, or the server drops the connection more than 5 times with no turn finishing, `run` exits `3`. A drop during a turn ends with `error: turn_interrupted`: rerun with `--resume <session_id>`.
- **There is no client-side timeout.** A server that stays connected but sends nothing hangs the run. Always set `--timeout`, and an outer timeout in your harness.

## Stream-json: several turns, your own approvals

```bash
mason-tui run --model <model> --output-format stream-json --input-format stream-json
```

stdout carries only JSON lines: every server frame as it arrived (`ready`, `delta`, `tool_call`, `approval_request`, `question_request`, `usage`, `turn_done`, `done`, `error`), these lines the client writes itself, and the result last.

| Client line | When |
|---|---|
| `approval_denied` | The client denied an approval itself. |
| `question_skipped` | The client skipped a question. |
| `model_mismatch` | The server called a different model than `--model`. |
| `reconnecting` | The connection dropped and the client is redialling. |
| `input_error` | A stdin line was rejected and ignored. |
| `result` | Always last. |

Commands, one JSON object per line on stdin:

| Command | What it does |
|---|---|
| `{"type":"submit","text":"…"}` | Start a turn. A `submit` during a turn waits and starts its own turn after. |
| `{"type":"approval","id":"c1","decision":"allow"}` | Allow. `always` allows and stops asking for that tool this session; `deny` takes an optional `reason`. |
| `{"type":"approval","id":"c1","decision":"allow","typed_input":"…"}` | Allow an approval that has `requires_typing`; the text must match exactly. |
| `{"type":"question_answer","id":"q1","answer":"…"}` | Answer a question, or send `"skipped":true`. |
| `{"type":"cancel"}` | Cancel the running turn; the session stays open. |
| `{"type":"exit"}` | End the session. |

`run` reads stdin only after the server's `ready`. A line over 1 MiB, bad JSON, an unknown `type`, a missing or stale `id`, an empty `submit`, or a typed-input mismatch is answered with `input_error` and ignored. The project-trust question is answered by the client, never by your script. When stdin closes, waiting approvals are denied and questions skipped, queued `submit` lines still run, then the session closes.

`--output-format events` prints a fixed typed vocabulary instead of raw server frames: `session.started`, `message.delta`, `reasoning.delta`, `approval.requested`, `question.requested`, `tool.started`, `tool.finished` (`ok`, `error` or `refused`), `file.changed`, `usage`, `turn.completed` and `error`, then the result. `events_version` is `1`. Prefer it when you need to know what the agent did, because server frames can change.

## The JSON result

With `--output-format json`, `run` prints one line when it ends, whatever the exit code. (A flag error prints one `mason-tui run:` line on stderr and no JSON.) Fields you will use most:

| Field | Meaning |
|---|---|
| `schema_version` | `1`. Changes only when a field is removed, renamed or changes type. Ignore keys you do not know. |
| `exit_code`, `status`, `stop`, `stop_detail`, `reason` | How the last turn ended. |
| `ended_via_done` | `true` if the model called `done`, `false` for a plain answer, `null` if the turn ended another way. |
| `text` (also `result`) | The final reply. |
| `usage` | `tokens_input`, `tokens_output`, `tokens_cached_read` (or `null`), `cost_estimate_microusd`. |
| `turns`, `duration_ms`, `session_id`, `tag` | Run facts. |
| `model`, `provider`, `served_model`, `served_models`, `model_source` | What was asked for and what served it. |
| `denied_approvals`, `skipped_questions` | What the client decided without a person. |
| `unconfirmed_tool_calls`, `interrupted_approvals` | After a resume: calls that may or may not have run, and approvals lost to a drop. |
| `error`, `error_code`, `error_message` | A failure outside the turn (`config_rejected`, `not_logged_in`, `connection_lost`, `turn_interrupted`, `session_lost`, and more), and the failed turn's code (`rate_limit`, `auth`, `provider_error`, …). |
| `provider_failed`, `provider_status` | The model provider failed, and its HTTP status. |
| `client_version`, `run_settings_hash`, `capability_hash`, `effective_config` | Pin what a result was measured with. |

`stop` is one of `completed_verified`, `completed_unverified`, `agent_stopped_without_done`, `budget_exhausted` (`stop_detail`: `turns`, `tokens` or `no_progress`), `loop_blocked`, `provider_failed`, `timeout`, `cancelled` or `infra_failed`. Treat an unknown value as a failure.

## Exit codes

| Code | Meaning | What to do |
|---|---|---|
| `0` | The model called `done` (verified or not). | Use the result. |
| `1` | The turn ended without completing: a plain answer, a cap, the loop guard, a timeout, a cancel. | Read `stop` and `stop_detail`. |
| `2` | Retrying the same command cannot help: a flag or config error, not logged in or no gateway, a bad token, a `--project` that cannot be opened, a changed policy hook, a config the server did not apply, a session not found, a request the provider rejected. | Fix the command or setup. |
| `3` | The server or connection failed; a later retry may work. Includes a lost connection, a lost session, an unreachable identity backend, a session in use elsewhere, a provider failure, and the per-user turn limit (`reason: concurrent_turn_limit`, 8 running turns by default). | Wait and retry. |
| `4` | The server called a different model than `--model`. | Treat the run as invalid. |
| `130` / `143` | SIGINT / SIGTERM. | |

When several apply, a signal wins, then `4`; otherwise the first thing that ended the run decides. A stream-json session exits by the same order (signal, `4`, any `2`, any `3`), else the last turn's `0` or `1`.

## What you may rely on

- **The contract:** the flags above, the exit codes, the result keys in `run-result.schema.json`, and in stream-json the client's own lines and the stdin commands in the two stream schemas.
- **Not the contract:** the wording of stderr lines, any `error_message` or `input_error` text, fields the schemas do not list, and the fields of a server frame other than `type`.
- **Not supported yet:** a spend cap in dollars (there is a token cap), and a final answer checked against a JSON Schema (`--output-schema` is not available yet).

## Examples

A CI step that fails when the task does not complete:

```bash
export MASON_TOKEN=…
mason-tui run --model <model> --timeout 1200 --output-format json "make the failing test pass" > result.json
```
