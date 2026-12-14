const path = require('path');

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function section(title, problems) {
  if (problems.length === 0) return [];
  const lines = [`${title} (${problems.length})`, ''];
  const files = [...new Set(problems.map((p) => p.file))].sort();
  for (const file of files) {
    lines.push(file);
    for (const p of problems.filter((problem) => problem.file === file)) {
      // React Compiler messages include a multi-line code frame, keep only the summary
      const message = p.message.split('\n')[0];
      lines.push(`  ${`${p.line}:${p.column}`.padEnd(7)} ${message}  (${p.ruleId ?? 'parser'})`);
    }
    lines.push('');
  }
  return lines;
}

module.exports = (results, context) => {
  const problems = results.flatMap((result) =>
    result.messages.map((message) => ({
      ...message,
      file: path.relative(context.cwd, result.filePath).split(path.sep).join('/'),
    })),
  );
  const warnings = problems.filter((p) => p.severity === 1);
  const errors = problems.filter((p) => p.severity === 2);
  if (problems.length === 0) return 'No problems found.';

  return [
    ...section('WARNINGS', warnings),
    ...section('ERRORS', errors),
    `${plural(errors.length, 'error')}, ${plural(warnings.length, 'warning')}`,
  ].join('\n');
};
