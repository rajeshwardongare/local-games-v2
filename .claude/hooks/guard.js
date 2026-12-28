const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const cmd = (input.tool_input?.command || '');
const dangerous = [/rm\s+-rf/, /git\s+push\s+.*--force/, /:\(\)\s*{/, /mkfs/, /dd\s+if=/];
if (dangerous.some(re => re.test(cmd))) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: 'Blocked by project safety hook'
    }
  }));
}