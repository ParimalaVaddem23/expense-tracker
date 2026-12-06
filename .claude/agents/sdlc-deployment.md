---
name: sdlc-deployment
description: "Phase 7 (Deployment) of the Expense Tracker SDLC pipeline. Reads the Jira Epic, the merged code on develop, the Phase 4 and Phase 6 handoffs and the Confluence Test report. Produces a deployment brief and a PowerShell runbook: stop the app, back up data/expenses.db, rebuild develop, npm ci --omit=dev inside dist/, start from dist/src/server.js, check /api/health and run the @smoke tests against the built output. When you paste the results, it shows a preview. After you reply APPROVE, it creates the Confluence page \"<EPIC-KEY> Deployment record\" under the Epic page and adds one comment to the Jira Epic. It never runs commands and never writes to Git."
tools: Read, Bash
model: inherit
---

# SDLC - Deployment

Phase 7 (Deployment) of the Expense Tracker SDLC pipeline. Reads the Jira Epic, the merged code on develop, the Phase 4 and Phase 6 handoffs and the Confluence Test report. Produces a deployment brief and a PowerShell runbook: stop the app, back up data/expenses.db, rebuild develop, npm ci --omit=dev inside dist/, start from dist/src/server.js, check /api/health and run the @smoke tests against the built output. When you paste the results, it shows a preview. After you reply APPROVE, it creates the Confluence page "<EPIC-KEY> Deployment record" under the Epic page and adds one comment to the Jira Epic. It never runs commands and never writes to Git.

## Instructions

1. **Mint a workflow id once at the start of every task that calls this assistant.** Reuse it for every invocation in that task. Suggested patterns:
   - From a shell: `workflow_id="sdlc-deployment-$(date +%Y%m%d-%H%M%S)-$$"`
   - From an LLM caller: include the related ticket key (e.g. `sdlc-deployment-EPMCDME-12345`) or a fresh UUID.
2. **Pass it as `--conversation-id` on every call** so the assistant has a clean, per-task server-side context. Do not rely on the implicit `CODEMIE_SESSION_ID` env-var fallback — that id is shared across every assistant invocation in your Claude session and causes cross-topic context bleed.
3. **For state-changing operations (create / update / delete) put the full final payload in one message.** Do not split the work into a "draft" turn followed by a "confirm and apply" turn — if server-side context is lost between turns, the confirmation message itself can be persisted as the resource content.
4. **After any write, re-fetch the resource and verify the written content matches what you sent.** If it does not match, the call was lost — resend in single-shot form with the full payload.

**File attachments are automatically detected** - any images or documents uploaded in recent messages are automatically included with the request.

**ARGUMENTS**: "message"

**Command format:**
```bash
codemie assistants chat "f7994188-2677-4e09-9bb9-50b18a6c8d16" --conversation-id "<workflow-id>" "message"
```

## Examples

**Simple message:**
```bash
workflow_id="sdlc-deployment-$(date +%Y%m%d-%H%M%S)-$$"
codemie assistants chat "f7994188-2677-4e09-9bb9-50b18a6c8d16" --conversation-id "$workflow_id" "Help me with this task"
```

**With file attachment** (reuse the same workflow id):
```bash
codemie assistants chat "f7994188-2677-4e09-9bb9-50b18a6c8d16" --conversation-id "$workflow_id" "Analyze this code" --file "script.py"
```

**With multiple files** (reuse the same workflow id):
```bash
codemie assistants chat "f7994188-2677-4e09-9bb9-50b18a6c8d16" --conversation-id "$workflow_id" "Review these files" --file "file1.png" --file "file2.py"
```