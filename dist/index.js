// dedentString.ts
function findCommonPrefix(left, right) {
  const maxLength = Math.min(left.length, right.length);
  let prefixLength = 0;
  while (prefixLength < maxLength && left[prefixLength] === right[prefixLength]) {
    prefixLength += 1;
  }
  return left.slice(0, prefixLength);
}
function dedentString(str) {
  const lines = str.split(`
`);
  const nonEmptyLines = lines.filter((line) => line.trim().length > 0);
  if (nonEmptyLines.length === 0) {
    return str;
  }
  const leadingWhitespace = nonEmptyLines.map((line) => line.match(/^[\t ]*/)?.[0] ?? "");
  const commonIndent = leadingWhitespace.reduce((prefix, lineIndent) => findCommonPrefix(prefix, lineIndent));
  return lines.map((line) => line.startsWith(commonIndent) ? line.slice(commonIndent.length) : line).join(`
`).trim();
}
var dedentString_default = dedentString;

// dedentTemplate.ts
function processStandalonePlaceholder(line, standalonePlaceholderMatch, values) {
  const key = standalonePlaceholderMatch[1];
  if (key && key in values) {
    const value = values[key];
    if (value !== undefined) {
      const lineIndent = line.match(/^(\s*)/)?.[1] ?? "";
      const valueLines = value.split(`
`);
      return valueLines.map((valueLine) => lineIndent + valueLine);
    }
  }
  return [line];
}
function processInlinePlaceholders(line, values) {
  let processedLine = line;
  const placeholderRegex = /{(\w+)}/g;
  let match = placeholderRegex.exec(processedLine);
  while (match !== null) {
    const fullMatch = match[0];
    const key = match[1];
    if (key && key in values) {
      const value = values[key];
      if (value !== undefined) {
        processedLine = processedLine.replace(fullMatch, value);
        placeholderRegex.lastIndex = 0;
      }
    }
    match = placeholderRegex.exec(processedLine);
  }
  return processedLine;
}
function dedentTemplate(template, values) {
  const dedentedText = dedentString(template);
  const dedentedLines = dedentedText.split(`
`);
  const resultLines = [];
  for (const line of dedentedLines) {
    const trimmedLine = line.trim();
    const standalonePlaceholderMatch = trimmedLine.match(/^{(\w+)}$/);
    if (standalonePlaceholderMatch) {
      const processedLines = processStandalonePlaceholder(line, standalonePlaceholderMatch, values);
      resultLines.push(...processedLines);
      continue;
    }
    const processedLine = processInlinePlaceholders(line, values);
    resultLines.push(processedLine);
  }
  return resultLines.join(`
`);
}

// index.ts
var package_commits_default = dedentString_default;
export {
  dedentString_default as dedentString,
  dedentTemplate,
  package_commits_default as default
};

//# debugId=61897A2113CF96CA64756E2164756E21
//# sourceMappingURL=index.js.map
