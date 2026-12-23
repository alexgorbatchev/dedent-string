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
export {
  dedentString,
  dedentString_default as default
};

//# debugId=848A67AA60865FEB64756E2164756E21
//# sourceMappingURL=dedentString.js.map
