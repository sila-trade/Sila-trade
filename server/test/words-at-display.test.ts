import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// A screen keeps words in both languages and says them as it draws: no state of a screen holds a sentence already
// rendered in one language (audit r2 FF-121, FD-111: the link pages and the account pages kept a refusal as text,
// written in the language of their first effect, English on an Arabic page, and kept it after the reader switched
// language; 20 places in 8 files, and every upload's reason beside them). Over every screen file: a useState setter is
// never given the result of say(…), tx(…) or L(…), nor of a function handed one of them, whichever branch of a condition, or an updater, gives it. Text a
// person then edits (a field prefilled from a sentence) is theirs, and named below.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx$/.test(e.name) ? [path.join(dir, e.name)] : []);
/** fields a sentence prefills for the person to edit: the text is theirs from then on */
// (and the date field's own text, written again in the new language when it changes: date-field.tsx `seen`)
const EDITED = new Set(["components/sila/file-view.tsx:setReason", "components/date-field.tsx:setText"]);
const RENDER = new Set(["say", "tx", "L"]);

/** The setters of the file's useState pairs. */
const setters = (sf: ts.SourceFile): Set<string> => {
  const out = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isVariableDeclaration(n) && ts.isArrayBindingPattern(n.name) && n.initializer && ts.isCallExpression(n.initializer)
      && /^(?:React\.)?useState$/.test(n.initializer.expression.getText(sf))) {
      const s = n.name.elements[1];
      if (s && ts.isBindingElement(s) && ts.isIdentifier(s.name)) out.add(s.name.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
};
/** The expressions a value can come from: both branches of a condition, either side of ?? and ||, an updater's body. */
const results = (e: ts.Expression): ts.Expression[] => {
  if (ts.isParenthesizedExpression(e)) return results(e.expression);
  if (ts.isConditionalExpression(e)) return [...results(e.whenTrue), ...results(e.whenFalse)];
  if (ts.isBinaryExpression(e) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(e.operatorToken.kind)) return [...results(e.left), ...results(e.right)];
  if (ts.isArrowFunction(e) && !ts.isBlock(e.body)) return results(e.body);
  return [e];
};
// (a renderer called, or any function handed one to write its words with: problemText(e, tx), uploadTrouble(fs, tx, e))
const rendered = (e: ts.Expression) => ts.isCallExpression(e) && ((ts.isIdentifier(e.expression) && RENDER.has(e.expression.text))
  || e.arguments.some((a) => ts.isIdentifier(a) && RENDER.has(a.text)));

export function frozenWords(): string[] {
  return files(WEB).flatMap((f) => {
    const rel = path.relative(WEB, f), sf = ts.createSourceFile(f, fs.readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const mine = setters(sf), bad: string[] = [];
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && mine.has(n.expression.text) && n.arguments[0]
        && !EDITED.has(`${rel}:${n.expression.text}`) && results(n.arguments[0]).some(rendered))
        bad.push(`${rel}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}: ${n.getText(sf).slice(0, 100)}`);
      ts.forEachChild(n, visit);
    };
    visit(sf);
    return bad;
  });
}

describe("a screen's words follow its language (FF-121, FD-111)", () => {
  it("no state holds a sentence already said in one language", () => expect(frozenWords()).toEqual([]));
});
