const path = require('path');

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// Escape HTML outside `code` spans so text like Array<T> is not swallowed by markdown
const escapeMarkdown = (text) =>
  text
    .split('`')
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    )
    .join('`');

function section(title, icon, problems) {
  if (problems.length === 0) return [];
  const lines = [`#### ${icon} ${title} (${problems.length})`, ''];
  const files = [...new Set(problems.map((p) => p.file))].sort();
  for (const file of files) {
    lines.push(`**\`${file}\`**`, '');
    for (const p of problems.filter((problem) => problem.file === file)) {
      // React Compiler messages include a multi-line code frame, keep only the summary
      const message = escapeMarkdown(p.message.split('\n')[0]);
      lines.push(`- ${icon} \`${p.line}:${p.column}\` ${message} \`${p.ruleId ?? 'parser'}\``);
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
    `**${plural(errors.length, 'error')}, ${plural(warnings.length, 'warning')}**`,
    '',
    ...section('Warnings', '⚠️', warnings),
    ...section('Errors', '❌', errors),
  ].join('\n');
};
