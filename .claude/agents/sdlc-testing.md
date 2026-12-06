---
name: sdlc-testing
description: "Phase 6 (Testing, QA) of the Expense Tracker SDLC pipeline. Reads the Jira Story with its Gherkin acceptance criteria, the merged code on develop and the Phase 4 handoff. Produces a test brief and a ready-to-paste prompt for Claude Code (codemie-claude), which writes the Gherkin test cases and Playwright API and UI tests on branch test/<EPIC-KEY>-<slug> and runs them. When you paste the results and the .feature text, it shows a preview. After you reply APPROVE, it opens one pull request, creates the Confluence page \"<EPIC-KEY> Test report\" (with the Gherkin test cases) under the Epic page and comments the results on the Jira Story. It never edits files, merges or creates Jira issues."
tools: Read, Bash
model: inherit
---

# SDLC - Testing

Phase 6 (Testing, QA) of the Expense Tracker SDLC pipeline. Reads the Jira Story with its Gherkin acceptance criteria, the merged code on develop and the Phase 4 handoff. Produces a test brief and a ready-to-paste prompt for Claude Code (codemie-claude), which writes the Gherkin test cases and Playwright API and UI tests on branch test/<EPIC-KEY>-<slug> and runs them. When you paste the results and the .feature text, it shows a preview. After you reply APPROVE, it opens one pull request, creates the Confluence page "<EPIC-KEY> Test report" (with the Gherkin test cases) under the Epic page and comments the results on the Jira Story. It never edits files, merges or creates Jira issues.

## Instructions

1. **Mint a workflow id once at the start of every task that calls this assistant.** Reuse it for every invocation in that task. Suggested patterns:
   - From a shell: `workflow_id="sdlc-testing-$(date +%Y%m%d-%H%M%S)-$$"`
   - From an LLM caller: include the related ticket key (e.g. `sdlc-testing-EPMCDME-12345`) or a fresh UUID.
2. **Pass it as `--conversation-id` on every call** so the assistant has a clean, per-task server-side context. Do not rely on the implicit `CODEMIE_SESSION_ID` env-var fallback — that id is shared across every assistant invocation in your Claude session and causes cross-topic context bleed.
3. **For state-changing operations (create / update / delete) put the full final payload in one message.** Do not split the work into a "draft" turn followed by a "confirm and apply" turn — if server-side context is lost between turns, the confirmation message itself can be persisted as the resource content.
4. **After any write, re-fetch the resource and verify the written content matches what you sent.** If it does not match, the call was lost — resend in single-shot form with the full payload.

**File attachments are automatically detected** - any images or documents uploaded in recent messages are automatically included with the request.

**ARGUMENTS**: "message"

**Command format:**
```bash
codemie assistants chat "143b573d-cae9-4f22-9ad2-99334ea8a1ba" --conversation-id "<workflow-id>" "message"
```

## Examples

**Simple message:**
```bash
workflow_id="sdlc-testing-$(date +%Y%m%d-%H%M%S)-$$"
codemie assistants chat "143b573d-cae9-4f22-9ad2-99334ea8a1ba" --conversation-id "$workflow_id" "Help me with this task"
```

**With file attachment** (reuse the same workflow id):
```bash
codemie assistants chat "143b573d-cae9-4f22-9ad2-99334ea8a1ba" --conversation-id "$workflow_id" "Analyze this code" --file "script.py"
```

**With multiple files** (reuse the same workflow id):
```bash
codemie assistants chat "143b573d-cae9-4f22-9ad2-99334ea8a1ba" --conversation-id "$workflow_id" "Review these files" --file "file1.png" --file "file2.py"
```