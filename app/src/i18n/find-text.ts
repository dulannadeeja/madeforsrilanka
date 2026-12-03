import ts from "typescript";

/**
 * Finds page text typed straight into a .tsx file instead of messages/en.json (decisions.md 2026-12-03).
 * Flags: text between tags, text attributes (aria-label, placeholder, title, alt, label …) and strings that read like
 * a sentence or a label ("Add to basket", "Sending…"). Put "i18n-ignore" in a comment on a line that is not page text.
 */
const TEXT_ATTRS = new Set(["aria-label", "placeholder", "title", "alt", "label", "sub", "line", "heading", "hint", "subtitle", "effort"]);
const ALLOWED = new Set(["MadeForSriLanka", "EN", "DE"]);
const looksLikeText = (s: string) => /^[A-Z][a-z’']*(?:[ ,][^\n]*[A-Za-z]|[…?!.:]$)/.test(s.trim()) || /^[A-Z][a-z]+ /.test(s.trim());

export function findText(src: string, file = "x.tsx"): { line: number; text: string }[] {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), lines = src.split("\n"), out: { line: number; text: string }[] = [];
  const add = (n: ts.Node, text: string) => {
    const t = text.replace(/\s+/g, " ").trim(), line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line;
    if (!/[A-Za-z]{2,}/.test(t) || ALLOWED.has(t) || lines[line]?.includes("i18n-ignore")) return;
    out.push({ line: line + 1, text: t });
  };
  const visit = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (ts.isJsxText(n)) add(n, n.text);
    else if (ts.isJsxAttribute(n) && n.initializer && ts.isStringLiteral(n.initializer)) {
      if (TEXT_ATTRS.has(n.name.getText(sf))) add(n, n.initializer.text);
      return;
    } else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      if (looksLikeText(n.text) && !ts.isExpressionStatement(n.parent) && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)) add(n, n.text);
    } else if (ts.isTemplateExpression(n)) {
      const parts = [n.head.text, ...n.templateSpans.map((s) => s.literal.text)].join(" "), words = parts.split(/\s+/).filter(Boolean);
      const plain = words.filter((w) => /^[A-Za-z’']+[,.?!…:]?$/.test(w));
      if (plain.length >= 2 && plain.length >= words.length * 0.6) add(n, parts);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}
