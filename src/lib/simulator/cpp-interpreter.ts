import type { PinState, SimDiagnostic } from "@/types/arduino";

export interface SimEnvironment {
  distanceCm: number;
  temperatureC: number;
  humidityPct: number;
  lightPct: number;
  gasPpm: number;
  soilMoisturePct: number;
  irCode: number;
  keypadKey: string;
  mpuTiltX: number;
}

export interface SimSnapshot {
  pins: Record<string, PinState>;
  serialLines: string[];
  plotterValues: number[];
  currentLine: number;
  elapsedMs: number;
  lcdText: [string, string];
  oledLines: string[];
  servoAngles: Record<string, number>;
  neopixelColors: string[];
  buzzerFreq: number;
  motorSpeeds: { left: number; right: number };
  pinTransitions: Record<string, number>;
}

export interface SimTickResult {
  snapshot: SimSnapshot;
  halted: boolean;
  error?: SimDiagnostic;
}

// ==================== TOKENIZER ====================

type TokenType =
  | "IDENT"
  | "NUMBER"
  | "STRING"
  | "CHAR"
  | "OP"
  | "PUNC"
  | "EOF";

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

const TWO_CHAR_OPS = new Set([
  "==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/=", "%=", "<<", ">>", "::", "->",
]);

function stripCommentsPreserveLines(code: string): string {
  let out = "";
  let i = 0;
  let inStr = false;
  let inChar = false;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (!inStr && !inChar && ch === "/" && next === "/") {
      while (i < code.length && code[i] !== "\n") {
        out += " ";
        i++;
      }
      continue;
    }
    if (!inStr && !inChar && ch === "/" && next === "*") {
      out += "  ";
      i += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) {
        out += code[i] === "\n" ? "\n" : " ";
        i++;
      }
      if (i < code.length) {
        out += "  ";
        i += 2;
      }
      continue;
    }
    if (ch === '"' && !inChar && code[i - 1] !== "\\") {
      inStr = !inStr;
    } else if (ch === "'" && !inStr && code[i - 1] !== "\\") {
      inChar = !inChar;
    }
    out += ch;
    i++;
  }
  return out;
}

function preprocessCode(rawCode: string): {
  cleaned: string;
  defines: Record<string, string>;
} {
  const noComments = stripCommentsPreserveLines(rawCode);
  const defines: Record<string, string> = {};
  const lines = noComments.split("\n");
  const outLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#include")) {
      outLines.push("");
      continue;
    }
    if (trimmed.startsWith("#define")) {
      const m = trimmed.match(/^#define\s+([A-Za-z_]\w*)\s+(.+)$/);
      if (m) {
        defines[m[1]] = m[2].trim();
      }
      outLines.push("");
      continue;
    }
    if (trimmed.startsWith("#")) {
      outLines.push("");
      continue;
    }
    outLines.push(line);
  }

  return { cleaned: outLines.join("\n"), defines };
}

function tokenize(code: string, defines: Record<string, string>): { tokens: Token[]; error?: SimDiagnostic } {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;

  while (i < code.length) {
    const ch = code[i];
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // String literal
    if (ch === '"') {
      const startLine = line;
      let val = "";
      i++;
      let closed = false;
      while (i < code.length) {
        if (code[i] === "\\") {
          const esc = code[i + 1];
          if (esc === "n") val += "\n";
          else if (esc === "t") val += "\t";
          else if (esc === "r") val += "\r";
          else val += esc ?? "";
          i += 2;
          continue;
        }
        if (code[i] === '"') {
          closed = true;
          i++;
          break;
        }
        if (code[i] === "\n") line++;
        val += code[i];
        i++;
      }
      if (!closed) {
        return {
          tokens,
          error: {
            id: `lex-str-${startLine}`,
            severity: "error",
            source: "code",
            line: startLine,
            message: "Unterminated string literal.",
            howToFix: 'Add a closing double quote (") at the end of the string.',
          },
        };
      }
      tokens.push({ type: "STRING", value: val, line: startLine });
      continue;
    }

    // Char literal
    if (ch === "'") {
      const startLine = line;
      i++;
      let val = "";
      if (code[i] === "\\") {
        const esc = code[i + 1];
        if (esc === "0") val = "\0";
        else if (esc === "n") val = "\n";
        else val = esc ?? "";
        i += 2;
      } else if (i < code.length) {
        val = code[i];
        i++;
      }
      if (code[i] !== "'") {
        return {
          tokens,
          error: {
            id: `lex-char-${startLine}`,
            severity: "error",
            source: "code",
            line: startLine,
            message: "Unterminated character literal.",
            howToFix: "Close single-quoted character literals with '.",
          },
        };
      }
      i++;
      tokens.push({ type: "CHAR", value: val, line: startLine });
      continue;
    }

    // Number (hex, binary, decimal, float)
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(code[i + 1] ?? ""))) {
      let numStr = "";
      if (ch === "0" && (code[i + 1] === "x" || code[i + 1] === "X")) {
        numStr += "0x";
        i += 2;
        while (i < code.length && /[0-9a-fA-F]/.test(code[i])) {
          numStr += code[i++];
        }
      } else if (ch === "0" && (code[i + 1] === "b" || code[i + 1] === "B")) {
        numStr += "0b";
        i += 2;
        while (i < code.length && /[01]/.test(code[i])) {
          numStr += code[i++];
        }
      } else {
        while (i < code.length && /[0-9.]/.test(code[i])) {
          numStr += code[i++];
        }
        if (code[i] === "UL" || code[i] === "L" || code[i] === "f" || code[i] === "F" || code[i] === "u" || code[i] === "U") {
          while (i < code.length && /[uUlLfF]/.test(code[i])) i++;
        }
      }
      tokens.push({ type: "NUMBER", value: numStr, line });
      continue;
    }

    // Identifier
    if (/[A-Za-z_]/.test(ch)) {
      let ident = "";
      while (i < code.length && /[A-Za-z0-9_]/.test(code[i])) {
        ident += code[i++];
      }
      if (Object.prototype.hasOwnProperty.call(defines, ident)) {
        const sub = tokenize(defines[ident], {});
        for (const t of sub.tokens) {
          if (t.type !== "EOF") tokens.push({ ...t, line });
        }
      } else {
        tokens.push({ type: "IDENT", value: ident, line });
      }
      continue;
    }

    // Two-char operator
    const two = code.slice(i, i + 2);
    if (TWO_CHAR_OPS.has(two)) {
      tokens.push({ type: "OP", value: two, line });
      i += 2;
      continue;
    }

    // Single-char op / punctuation
    if ("+-*/%<>=!&|^~?:.".includes(ch)) {
      tokens.push({ type: "OP", value: ch, line });
      i++;
      continue;
    }
    if ("(){}[],;".includes(ch)) {
      tokens.push({ type: "PUNC", value: ch, line });
      i++;
      continue;
    }

    return {
      tokens,
      error: {
        id: `lex-unk-${line}`,
        severity: "error",
        source: "code",
        line,
        message: `Unexpected character '${ch}'.`,
        howToFix: `Remove or fix the invalid character '${ch}' on line ${line}.`,
      },
    };
  }

  tokens.push({ type: "EOF", value: "", line });
  return { tokens };
}

// ==================== AST ====================

type Expr =
  | { kind: "lit"; value: number | string | boolean; line: number }
  | { kind: "ident"; name: string; line: number }
  | { kind: "arrayLit"; elements: Expr[]; line: number }
  | { kind: "index"; target: Expr; index: Expr; line: number }
  | { kind: "member"; target: Expr; prop: string; line: number }
  | { kind: "call"; callee: Expr; args: Expr[]; line: number }
  | { kind: "unary"; op: string; expr: Expr; prefix: boolean; line: number }
  | { kind: "binary"; op: string; left: Expr; right: Expr; line: number }
  | { kind: "assign"; op: string; left: Expr; right: Expr; line: number }
  | { kind: "ternary"; cond: Expr; thenExpr: Expr; elseExpr: Expr; line: number }
  | { kind: "cast"; targetType: string; expr: Expr; line: number };

type Stmt =
  | { kind: "block"; body: Stmt[]; line: number }
  | { kind: "varDecl"; varType: string; name: string; dims?: Expr[]; init?: Expr; ctorArgs?: Expr[]; line: number }
  | { kind: "multiVarDecl"; decls: Stmt[]; line: number }
  | { kind: "expr"; expr: Expr; line: number }
  | { kind: "if"; cond: Expr; thenBranch: Stmt; elseBranch?: Stmt; line: number }
  | { kind: "while"; cond: Expr; body: Stmt; line: number }
  | { kind: "doWhile"; body: Stmt; cond: Expr; line: number }
  | { kind: "for"; init?: Stmt; cond?: Expr; update?: Expr; body: Stmt; line: number }
  | { kind: "switch"; expr: Expr; cases: { value?: Expr; body: Stmt[] }[]; line: number }
  | { kind: "return"; expr?: Expr; line: number }
  | { kind: "break"; line: number }
  | { kind: "continue"; line: number }
  | { kind: "empty"; line: number };

interface FnDecl {
  name: string;
  returnType: string;
  params: { type: string; name: string }[];
  body: Stmt;
  line: number;
}

interface ProgramAST {
  globals: Stmt[];
  functions: Record<string, FnDecl>;
}

const TYPE_KEYWORDS = new Set([
  "void", "int", "long", "short", "float", "double", "bool", "boolean", "byte", "char", "String",
  "uint8_t", "int8_t", "uint16_t", "int16_t", "uint32_t", "int32_t", "size_t",
  "Servo", "LiquidCrystal", "LiquidCrystal_I2C", "DHT", "Adafruit_SSD1306", "Adafruit_NeoPixel", "Keypad",
]);

const TYPE_MODIFIERS = new Set(["const", "unsigned", "signed", "static", "volatile"]);

class Parser {
  private pos = 0;
  constructor(private tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const t = this.peek();
    if (t.type !== "EOF") this.pos++;
    return t;
  }

  private match(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    this.pos++;
    return true;
  }

  private expect(type: TokenType, value: string, hint: string): Token {
    const t = this.peek();
    if (t.type === type && t.value === value) {
      return this.advance();
    }
    throw new ParseError(
      t.line,
      `Expected '${value}' but found '${t.value || "end of file"}'.`,
      hint
    );
  }

  private isTypeStart(offset = 0): boolean {
    const t = this.peek(offset);
    if (t.type !== "IDENT") return false;
    return TYPE_KEYWORDS.has(t.value) || TYPE_MODIFIERS.has(t.value);
  }

  private parseTypeName(): string {
    const parts: string[] = [];
    while (this.peek().type === "IDENT" && TYPE_MODIFIERS.has(this.peek().value)) {
      parts.push(this.advance().value);
    }
    if (this.peek().type === "IDENT" && TYPE_KEYWORDS.has(this.peek().value)) {
      parts.push(this.advance().value);
    }
    // Consume optional pointer/ref
    while (this.match("OP", "*") || this.match("OP", "&")) {
      // ignore pointer/ref markers
    }
    return parts.join(" ") || "int";
  }

  parseProgram(): ProgramAST {
    const globals: Stmt[] = [];
    const functions: Record<string, FnDecl> = {};

    while (this.peek().type !== "EOF") {
      const startLine = this.peek().line;
      if (this.isTypeStart()) {
        const typeName = this.parseTypeName();
        const nameTok = this.peek();
        if (nameTok.type !== "IDENT") {
          throw new ParseError(nameTok.line, `Expected identifier after type '${typeName}'.`, "Provide a variable or function name.");
        }
        const name = this.advance().value;

        // Function definition: type name(...) { ... }
        if (this.peek().value === "(" && this.looksLikeFunctionDecl()) {
          this.advance(); // (
          const params: { type: string; name: string }[] = [];
          while (this.peek().value !== ")" && this.peek().type !== "EOF") {
            const pType = this.parseTypeName();
            const pName = this.peek().type === "IDENT" ? this.advance().value : `arg${params.length}`;
            if (this.match("PUNC", "[")) {
              this.match("PUNC", "]");
            }
            params.push({ type: pType, name: pName });
            if (!this.match("PUNC", ",")) break;
          }
          this.expect("PUNC", ")", "Close the function parameter list with ')'.");
          if (this.match("PUNC", ";")) {
            // Forward declaration
            continue;
          }
          const body = this.parseBlock();
          functions[name] = { name, returnType: typeName, params, body, line: startLine };
          continue;
        }

        // Global variable / object constructor
        globals.push(this.finishVarDecl(typeName, name, startLine));
        continue;
      }

      throw new ParseError(
        startLine,
        `Unexpected token '${this.peek().value}' at top level.`,
        "Top-level code must be variable declarations or function definitions like setup() and loop()."
      );
    }

    return { globals, functions };
  }

  private looksLikeFunctionDecl(): boolean {
    // Scan past matching (...) to see if '{' or ';' follows, and check if it's a known object type constructor
    // For object types like LiquidCrystal_I2C lcd(0x27, 16, 2); it ends with ';' and args are expressions, not types.
    let depth = 0;
    let i = this.pos;
    while (i < this.tokens.length) {
      const t = this.tokens[i];
      if (t.value === "(") depth++;
      else if (t.value === ")") {
        depth--;
        if (depth === 0) {
          const next = this.tokens[i + 1];
          return next?.value === "{";
        }
      }
      i++;
    }
    return false;
  }

  private finishVarDecl(varType: string, firstName: string, line: number): Stmt {
    const decls: Stmt[] = [];
    let name = firstName;

    while (true) {
      const dims: Expr[] = [];
      while (this.match("PUNC", "[")) {
        if (this.peek().value !== "]") {
          dims.push(this.parseExpr());
        } else {
          dims.push({ kind: "lit", value: -1, line });
        }
        this.expect("PUNC", "]", "Close array dimension with ']'.");
      }

      let init: Expr | undefined;
      let ctorArgs: Expr[] | undefined;

      if (this.match("OP", "=")) {
        init = this.peek().value === "{" ? this.parseArrayLit() : this.parseExpr();
      } else if (this.match("PUNC", "(")) {
        ctorArgs = [];
        while (this.peek().value !== ")" && this.peek().type !== "EOF") {
          ctorArgs.push(this.parseExpr());
          if (!this.match("PUNC", ",")) break;
        }
        this.expect("PUNC", ")", "Close constructor arguments with ')'.");
      }

      decls.push({
        kind: "varDecl",
        varType,
        name,
        dims: dims.length > 0 ? dims : undefined,
        init,
        ctorArgs,
        line,
      });

      if (this.match("PUNC", ",")) {
        const nextTok = this.peek();
        if (nextTok.type !== "IDENT") {
          throw new ParseError(nextTok.line, "Expected variable name after ','.", "Provide another variable name or end with ';'.");
        }
        name = this.advance().value;
      } else {
        break;
      }
    }

    this.expect("PUNC", ";", "End variable declaration with a semicolon ';'.");
    return decls.length === 1 ? decls[0] : { kind: "multiVarDecl", decls, line };
  }

  private parseArrayLit(): Expr {
    const line = this.peek().line;
    this.expect("PUNC", "{", "Start array literal with '{'.");
    const elements: Expr[] = [];
    while (this.peek().value !== "}" && this.peek().type !== "EOF") {
      elements.push(this.peek().value === "{" ? this.parseArrayLit() : this.parseExpr());
      if (!this.match("PUNC", ",")) break;
    }
    this.expect("PUNC", "}", "Close array literal with '}'.");
    return { kind: "arrayLit", elements, line };
  }

  private parseBlock(): Stmt {
    const line = this.peek().line;
    this.expect("PUNC", "{", "Start block with '{'.");
    const body: Stmt[] = [];
    while (this.peek().value !== "}" && this.peek().type !== "EOF") {
      body.push(this.parseStmt());
    }
    this.expect("PUNC", "}", "Close block with '}'.");
    return { kind: "block", body, line };
  }

  private parseStmt(): Stmt {
    const t = this.peek();
    const line = t.line;

    if (t.value === "{") return this.parseBlock();
    if (this.match("PUNC", ";")) return { kind: "empty", line };

    if (t.type === "IDENT" && t.value === "if") {
      this.advance();
      this.expect("PUNC", "(", "Add '(' after 'if'.");
      const cond = this.parseExpr();
      this.expect("PUNC", ")", "Close 'if' condition with ')'.");
      const thenBranch = this.parseStmt();
      let elseBranch: Stmt | undefined;
      if (this.peek().type === "IDENT" && this.peek().value === "else") {
        this.advance();
        elseBranch = this.parseStmt();
      }
      return { kind: "if", cond, thenBranch, elseBranch, line };
    }

    if (t.type === "IDENT" && t.value === "while") {
      this.advance();
      this.expect("PUNC", "(", "Add '(' after 'while'.");
      const cond = this.parseExpr();
      this.expect("PUNC", ")", "Close 'while' condition with ')'.");
      const body = this.parseStmt();
      return { kind: "while", cond, body, line };
    }

    if (t.type === "IDENT" && t.value === "do") {
      this.advance();
      const body = this.parseStmt();
      if (!(this.peek().type === "IDENT" && this.peek().value === "while")) {
        throw new ParseError(this.peek().line, "Expected 'while' after 'do' block.", "Add 'while (condition);'.");
      }
      this.advance();
      this.expect("PUNC", "(", "Add '(' after 'while'.");
      const cond = this.parseExpr();
      this.expect("PUNC", ")", "Close 'while' condition with ')'.");
      this.expect("PUNC", ";", "End do-while loop with ';'.");
      return { kind: "doWhile", body, cond, line };
    }

    if (t.type === "IDENT" && t.value === "for") {
      this.advance();
      this.expect("PUNC", "(", "Add '(' after 'for'.");
      let init: Stmt | undefined;
      if (!this.match("PUNC", ";")) {
        if (this.isTypeStart()) {
          const vt = this.parseTypeName();
          const vn = this.advance().value;
          init = this.finishVarDecl(vt, vn, line);
        } else {
          const e = this.parseExpr();
          this.expect("PUNC", ";", "Separate 'for' clauses with ';'.");
          init = { kind: "expr", expr: e, line };
        }
      }
      let cond: Expr | undefined;
      if (this.peek().value !== ";") cond = this.parseExpr();
      this.expect("PUNC", ";", "Separate 'for' condition and increment with ';'.");
      let update: Expr | undefined;
      if (this.peek().value !== ")") update = this.parseExpr();
      this.expect("PUNC", ")", "Close 'for' header with ')'.");
      const body = this.parseStmt();
      return { kind: "for", init, cond, update, body, line };
    }

    if (t.type === "IDENT" && t.value === "switch") {
      this.advance();
      this.expect("PUNC", "(", "Add '(' after 'switch'.");
      const expr = this.parseExpr();
      this.expect("PUNC", ")", "Close 'switch' expression with ')'.");
      this.expect("PUNC", "{", "Open 'switch' body with '{'.");
      const cases: { value?: Expr; body: Stmt[] }[] = [];
      while (this.peek().value !== "}" && this.peek().type !== "EOF") {
        if (this.peek().type === "IDENT" && this.peek().value === "case") {
          this.advance();
          const val = this.parseExpr();
          this.expect("OP", ":", "Add ':' after case value.");
          const body: Stmt[] = [];
          while (
            this.peek().value !== "}" &&
            !(this.peek().type === "IDENT" && (this.peek().value === "case" || this.peek().value === "default"))
          ) {
            body.push(this.parseStmt());
          }
          cases.push({ value: val, body });
        } else if (this.peek().type === "IDENT" && this.peek().value === "default") {
          this.advance();
          this.expect("OP", ":", "Add ':' after default.");
          const body: Stmt[] = [];
          while (
            this.peek().value !== "}" &&
            !(this.peek().type === "IDENT" && (this.peek().value === "case" || this.peek().value === "default"))
          ) {
            body.push(this.parseStmt());
          }
          cases.push({ body });
        } else {
          throw new ParseError(this.peek().line, "Expected 'case' or 'default' inside switch.", "Wrap statements in 'case X: ... break;'.");
        }
      }
      this.expect("PUNC", "}", "Close 'switch' body with '}'.");
      return { kind: "switch", expr, cases, line };
    }

    if (t.type === "IDENT" && t.value === "return") {
      this.advance();
      let expr: Expr | undefined;
      if (this.peek().value !== ";") expr = this.parseExpr();
      this.expect("PUNC", ";", "End return statement with ';'.");
      return { kind: "return", expr, line };
    }

    if (t.type === "IDENT" && t.value === "break") {
      this.advance();
      this.expect("PUNC", ";", "End 'break' with ';'.");
      return { kind: "break", line };
    }

    if (t.type === "IDENT" && t.value === "continue") {
      this.advance();
      this.expect("PUNC", ";", "End 'continue' with ';'.");
      return { kind: "continue", line };
    }

    if (this.isTypeStart()) {
      const vt = this.parseTypeName();
      const nameTok = this.peek();
      if (nameTok.type !== "IDENT") {
        throw new ParseError(nameTok.line, `Expected variable name after '${vt}'.`, "Provide a valid variable name.");
      }
      return this.finishVarDecl(vt, this.advance().value, line);
    }

    const expr = this.parseExpr();
    this.expect("PUNC", ";", "Add a semicolon ';' at the end of the statement.");
    return { kind: "expr", expr, line };
  }

  private parseExpr(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    const left = this.parseTernary();
    const t = this.peek();
    if (
      t.type === "OP" &&
      (t.value === "=" || t.value === "+=" || t.value === "-=" || t.value === "*=" || t.value === "/=" || t.value === "%=")
    ) {
      this.advance();
      const right = this.parseAssign();
      return { kind: "assign", op: t.value, left, right, line: t.line };
    }
    return left;
  }

  private parseTernary(): Expr {
    const cond = this.parseOr();
    if (this.match("OP", "?")) {
      const thenExpr = this.parseExpr();
      this.expect("OP", ":", "Expected ':' in ternary expression.");
      const elseExpr = this.parseTernary();
      return { kind: "ternary", cond, thenExpr, elseExpr, line: cond.line };
    }
    return cond;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.match("OP", "||")) {
      const right = this.parseAnd();
      left = { kind: "binary", op: "||", left, right, line: left.line };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseBitOr();
    while (this.match("OP", "&&")) {
      const right = this.parseBitOr();
      left = { kind: "binary", op: "&&", left, right, line: left.line };
    }
    return left;
  }

  private parseBitOr(): Expr {
    let left = this.parseBitXor();
    while (this.match("OP", "|")) {
      const right = this.parseBitXor();
      left = { kind: "binary", op: "|", left, right, line: left.line };
    }
    return left;
  }

  private parseBitXor(): Expr {
    let left = this.parseBitAnd();
    while (this.match("OP", "^")) {
      const right = this.parseBitAnd();
      left = { kind: "binary", op: "^", left, right, line: left.line };
    }
    return left;
  }

  private parseBitAnd(): Expr {
    let left = this.parseEquality();
    while (this.match("OP", "&")) {
      const right = this.parseEquality();
      left = { kind: "binary", op: "&", left, right, line: left.line };
    }
    return left;
  }

  private parseEquality(): Expr {
    let left = this.parseRelational();
    while (this.peek().type === "OP" && (this.peek().value === "==" || this.peek().value === "!=")) {
      const op = this.advance().value;
      const right = this.parseRelational();
      left = { kind: "binary", op, left, right, line: left.line };
    }
    return left;
  }

  private parseRelational(): Expr {
    let left = this.parseShift();
    while (
      this.peek().type === "OP" &&
      (this.peek().value === "<" || this.peek().value === ">" || this.peek().value === "<=" || this.peek().value === ">=")
    ) {
      const op = this.advance().value;
      const right = this.parseShift();
      left = { kind: "binary", op, left, right, line: left.line };
    }
    return left;
  }

  private parseShift(): Expr {
    let left = this.parseAdd();
    while (this.peek().type === "OP" && (this.peek().value === "<<" || this.peek().value === ">>")) {
      const op = this.advance().value;
      const right = this.parseAdd();
      left = { kind: "binary", op, left, right, line: left.line };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === "OP" && (this.peek().value === "+" || this.peek().value === "-")) {
      const op = this.advance().value;
      const right = this.parseMul();
      left = { kind: "binary", op, left, right, line: left.line };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === "OP" && (this.peek().value === "*" || this.peek().value === "/" || this.peek().value === "%")) {
      const op = this.advance().value;
      const right = this.parseUnary();
      left = { kind: "binary", op, left, right, line: left.line };
    }
    return left;
  }

  private parseUnary(): Expr {
    const t = this.peek();
    if (t.type === "OP" && (t.value === "!" || t.value === "-" || t.value === "+" || t.value === "~" || t.value === "&" || t.value === "*" || t.value === "++" || t.value === "--")) {
      this.advance();
      return { kind: "unary", op: t.value, expr: this.parseUnary(), prefix: true, line: t.line };
    }
    // C-style cast: (int)x
    if (t.value === "(" && this.isTypeStart(1) && this.peek(2).value === ")") {
      this.advance();
      const targetType = this.parseTypeName();
      this.advance();
      return { kind: "cast", targetType, expr: this.parseUnary(), line: t.line };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match("PUNC", "(")) {
        const args: Expr[] = [];
        while (this.peek().value !== ")" && this.peek().type !== "EOF") {
          args.push(this.parseExpr());
          if (!this.match("PUNC", ",")) break;
        }
        this.expect("PUNC", ")", "Close function call with ')'.");
        expr = { kind: "call", callee: expr, args, line: expr.line };
      } else if (this.match("PUNC", "[")) {
        const index = this.parseExpr();
        this.expect("PUNC", "]", "Close array index with ']'.");
        expr = { kind: "index", target: expr, index, line: expr.line };
      } else if (this.match("OP", ".")) {
        const prop = this.peek();
        if (prop.type !== "IDENT") {
          throw new ParseError(prop.line, "Expected property or method name after '.'.", "Provide a valid method name.");
        }
        this.advance();
        expr = { kind: "member", target: expr, prop: prop.value, line: prop.line };
      } else if (this.peek().type === "OP" && (this.peek().value === "++" || this.peek().value === "--")) {
        const op = this.advance().value;
        expr = { kind: "unary", op, expr, prefix: false, line: expr.line };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === "NUMBER") {
      this.advance();
      const n = t.value.startsWith("0b") || t.value.startsWith("0B")
        ? parseInt(t.value.slice(2), 2)
        : Number(t.value);
      return { kind: "lit", value: n, line: t.line };
    }
    if (t.type === "STRING") {
      this.advance();
      return { kind: "lit", value: t.value, line: t.line };
    }
    if (t.type === "CHAR") {
      this.advance();
      return { kind: "lit", value: t.value, line: t.line };
    }
    if (t.type === "IDENT") {
      this.advance();
      if (t.value === "true") return { kind: "lit", value: true, line: t.line };
      if (t.value === "false") return { kind: "lit", value: false, line: t.line };
      return { kind: "ident", name: t.value, line: t.line };
    }
    if (this.match("PUNC", "(")) {
      const expr = this.parseExpr();
      this.expect("PUNC", ")", "Close parenthesized expression with ')'.");
      return expr;
    }
    throw new ParseError(
      t.line,
      `Unexpected token '${t.value || "EOF"}' in expression.`,
      "Check for missing operands, extra operators, or a missing semicolon on the previous line."
    );
  }
}

class ParseError extends Error {
  constructor(
    public line: number,
    message: string,
    public howToFix: string
  ) {
    super(message);
  }
}

// ==================== RUNTIME VALUES & INTERPRETER ====================

type SimValue = number | string | boolean | SimValue[] | SimObject;

interface SimObject {
  __kind: string;
  [key: string]: unknown;
}

class ReturnSignal {
  constructor(public value: SimValue) {}
}
class BreakSignal {}
class ContinueSignal {}

type YieldSignal = { type: "delay"; ms: number; line: number };

const UNO_PIN_NAMES = [
  "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13",
  "A0", "A1", "A2", "A3", "A4", "A5",
];

function createDefaultPin(): PinState {
  return {
    mode: "INPUT",
    digital: 0,
    analog: 0,
    pwm: 0,
    toneFreq: 0,
    voltage: 0,
  };
}

function normalizePin(val: SimValue): string {
  if (typeof val === "string") {
    const up = val.toUpperCase();
    if (up.startsWith("A")) return up;
    return String(Number(val));
  }
  const n = Math.trunc(Number(val));
  if (n >= 14 && n <= 19) return `A${n - 14}`;
  return String(n);
}

function toNum(v: SimValue): number {
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "string") {
    if (v.length === 1 && (v === "\0" || isNaN(Number(v)))) return v.charCodeAt(0);
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}

function toBool(v: SimValue): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v.length > 0 && v !== "\0";
  return true;
}

export class ArduinoInterpreter {
  private ast: ProgramAST | null = null;
  private pins: Record<string, PinState> = {};
  private externalPins: Record<string, { analog: number; digital: 0 | 1 }> = {};
  private pinTransitions: Record<string, number> = {};
  private env: SimEnvironment = {
    distanceCm: 100,
    temperatureC: 24,
    humidityPct: 45,
    lightPct: 50,
    gasPpm: 200,
    soilMoisturePct: 50,
    irCode: 0,
    keypadKey: "",
    mpuTiltX: 0,
  };

  private serialLines: string[] = [];
  private serialPartial = "";
  private serialInputBuffer: string[] = [];
  private plotterValues: number[] = [];
  private lcdRows: [string, string] = ["                ", "                "];
  private lcdCursor = { col: 0, row: 0 };
  private oledLines: string[] = [];
  private oledBuffer: string[] = [];
  private servoAngles: Record<string, number> = {};
  private neopixelColors: string[] = [];
  private buzzerFreq = 0;
  private motorSpeeds = { left: 0, right: 0 };
  private eeprom = new Uint8Array(1024);

  private currentLine = 1;
  private elapsedMs = 0;
  private delayRemainingMs = 0;
  private halted = false;
  private runtimeError?: SimDiagnostic;

  private scopes: Record<string, SimValue>[] = [];
  private runner: Generator<YieldSignal, void, void> | null = null;

  constructor() {
    this.reset();
  }

  compile(code: string): { ok: boolean; errors: SimDiagnostic[] } {
    const { cleaned, defines } = preprocessCode(code);
    const lex = tokenize(cleaned, defines);
    if (lex.error) {
      return { ok: false, errors: [lex.error] };
    }

    try {
      const parser = new Parser(lex.tokens);
      const ast = parser.parseProgram();
      const errors: SimDiagnostic[] = [];
      if (!ast.functions["setup"]) {
        errors.push({
          id: "missing-setup",
          severity: "error",
          source: "code",
          line: 1,
          message: "Missing required 'void setup()' function.",
          howToFix: "Add 'void setup() { ... }' to initialize your pins and Serial.",
        });
      }
      if (!ast.functions["loop"]) {
        errors.push({
          id: "missing-loop",
          severity: "error",
          source: "code",
          line: 1,
          message: "Missing required 'void loop()' function.",
          howToFix: "Add 'void loop() { ... }' for the main repeating code.",
        });
      }
      if (errors.length > 0) {
        return { ok: false, errors };
      }
      this.ast = ast;
      this.reset();
      return { ok: true, errors: [] };
    } catch (err) {
      if (err instanceof ParseError) {
        return {
          ok: false,
          errors: [
            {
              id: `parse-${err.line}`,
              severity: "error",
              source: "code",
              line: err.line,
              message: err.message,
              howToFix: err.howToFix,
            },
          ],
        };
      }
      return {
        ok: false,
        errors: [
          {
            id: "parse-unknown",
            severity: "error",
            source: "code",
            line: 1,
            message: err instanceof Error ? err.message : "Syntax error.",
            howToFix: "Check your syntax for missing semicolons or unmatched braces.",
          },
        ],
      };
    }
  }

  reset(): void {
    this.pins = {};
    for (const p of UNO_PIN_NAMES) {
      this.pins[p] = createDefaultPin();
    }
    this.pinTransitions = {};
    this.serialLines = [];
    this.serialPartial = "";
    this.serialInputBuffer = [];
    this.plotterValues = [];
    this.lcdRows = ["                ", "                "];
    this.lcdCursor = { col: 0, row: 0 };
    this.oledLines = [];
    this.oledBuffer = [];
    this.servoAngles = {};
    this.neopixelColors = [];
    this.buzzerFreq = 0;
    this.motorSpeeds = { left: 0, right: 0 };
    this.currentLine = 1;
    this.elapsedMs = 0;
    this.delayRemainingMs = 0;
    this.halted = false;
    this.runtimeError = undefined;
    this.scopes = [this.createBuiltinScope()];
    this.runner = this.ast ? this.createProgramGenerator() : null;
  }

  private createBuiltinScope(): Record<string, SimValue> {
    return {
      HIGH: 1,
      LOW: 0,
      INPUT: 0,
      OUTPUT: 1,
      INPUT_PULLUP: 2,
      LED_BUILTIN: 13,
      A0: "A0",
      A1: "A1",
      A2: "A2",
      A3: "A3",
      A4: "A4",
      A5: "A5",
      DHT22: 22,
      DHT11: 11,
      SSD1306_SWITCHCAPVCC: 2,
      NEO_GRB: 6,
      NEO_KHZ800: 800,
      DEC: 10,
      HEX: 16,
      BIN: 2,
      Serial: { __kind: "Serial" },
      EEPROM: { __kind: "EEPROM" },
      Wire: { __kind: "Wire" },
    };
  }

  setExternalPin(pin: string, analogVal: number, digitalVal?: 0 | 1): void {
    const key = normalizePin(pin);
    const clampedAnalog = Math.max(0, Math.min(1023, Math.round(analogVal)));
    const dig: 0 | 1 = digitalVal !== undefined ? digitalVal : clampedAnalog >= 512 ? 1 : 0;
    this.externalPins[key] = { analog: clampedAnalog, digital: dig };
    if (this.pins[key] && this.pins[key].mode !== "OUTPUT") {
      this.pins[key].analog = clampedAnalog;
      this.pins[key].digital = dig;
      this.pins[key].voltage = Number(((clampedAnalog / 1023) * 5).toFixed(2));
    }
  }

  setEnvironment(env: Partial<SimEnvironment>): void {
    this.env = { ...this.env, ...env };
  }

  pushSerialInput(text: string): void {
    for (const ch of text) {
      this.serialInputBuffer.push(ch);
    }
  }

  step(): SimTickResult {
    if (!this.runner || this.halted) {
      return { snapshot: this.getSnapshot(), halted: this.halted, error: this.runtimeError };
    }
    if (this.delayRemainingMs > 0) {
      const stepMs = Math.min(10, this.delayRemainingMs);
      this.delayRemainingMs -= stepMs;
      this.elapsedMs += stepMs;
      return { snapshot: this.getSnapshot(), halted: false };
    }
    this.advanceGenerator(1);
    return { snapshot: this.getSnapshot(), halted: this.halted, error: this.runtimeError };
  }

  runTicks(dtMs: number): SimTickResult {
    if (!this.runner || this.halted) {
      return { snapshot: this.getSnapshot(), halted: this.halted, error: this.runtimeError };
    }
    let remaining = Math.max(0, dtMs);
    this.elapsedMs += remaining;

    if (this.delayRemainingMs > 0) {
      if (remaining < this.delayRemainingMs) {
        this.delayRemainingMs -= remaining;
        return { snapshot: this.getSnapshot(), halted: false };
      }
      remaining -= this.delayRemainingMs;
      this.delayRemainingMs = 0;
    }

    let budget = 5000;
    while (budget > 0 && !this.halted && this.delayRemainingMs <= 0) {
      const res = this.runner.next();
      budget--;
      if (res.done) {
        this.halted = true;
        break;
      }
      if (res.value && res.value.type === "delay") {
        const d = res.value.ms;
        if (d <= remaining) {
          remaining -= d;
        } else {
          this.delayRemainingMs = d - remaining;
          remaining = 0;
          break;
        }
      }
    }

    return { snapshot: this.getSnapshot(), halted: this.halted, error: this.runtimeError };
  }

  private advanceGenerator(maxYields: number): void {
    if (!this.runner) return;
    for (let i = 0; i < maxYields; i++) {
      const res = this.runner.next();
      if (res.done) {
        this.halted = true;
        return;
      }
      if (res.value && res.value.type === "delay") {
        this.delayRemainingMs = res.value.ms;
        return;
      }
    }
  }

  getSnapshot(): SimSnapshot {
    const pinsCopy: Record<string, PinState> = {};
    for (const [k, v] of Object.entries(this.pins)) {
      pinsCopy[k] = { ...v };
    }
    return {
      pins: pinsCopy,
      serialLines: this.serialPartial
        ? [...this.serialLines, this.serialPartial]
        : [...this.serialLines],
      plotterValues: [...this.plotterValues],
      currentLine: this.currentLine,
      elapsedMs: this.elapsedMs,
      lcdText: [this.lcdRows[0], this.lcdRows[1]],
      oledLines: [...this.oledLines],
      servoAngles: { ...this.servoAngles },
      neopixelColors: [...this.neopixelColors],
      buzzerFreq: this.buzzerFreq,
      motorSpeeds: { ...this.motorSpeeds },
      pinTransitions: { ...this.pinTransitions },
    };
  }

  // ==================== EXECUTION ENGINE ====================

  private *createProgramGenerator(): Generator<YieldSignal, void, void> {
    if (!this.ast) return;
    try {
      for (const g of this.ast.globals) {
        yield* this.execStmt(g);
      }
      if (this.ast.functions["setup"]) {
        yield* this.callUserFunction("setup", []);
      }
      while (!this.halted && this.ast.functions["loop"]) {
        yield* this.callUserFunction("loop", []);
        // Yield 0ms between loop() iterations so infinite empty loops don't hang
        yield { type: "delay", ms: 1, line: this.ast.functions["loop"].line };
      }
    } catch (err) {
      this.halted = true;
      this.runtimeError = {
        id: "runtime-err",
        severity: "error",
        source: "code",
        line: this.currentLine,
        message: err instanceof Error ? err.message : "Runtime error.",
        howToFix: "Check array bounds, division by zero, or variable names.",
      };
    }
  }

  private lookupVar(name: string): SimValue {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(this.scopes[i], name)) {
        return this.scopes[i][name];
      }
    }
    return 0;
  }

  private assignVar(name: string, val: SimValue): void {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(this.scopes[i], name)) {
        this.scopes[i][name] = val;
        return;
      }
    }
    this.scopes[this.scopes.length - 1][name] = val;
  }

  private *execStmt(stmt: Stmt): Generator<YieldSignal, void, void> {
    this.currentLine = stmt.line;
    switch (stmt.kind) {
      case "empty":
        return;
      case "block": {
        this.scopes.push({});
        try {
          for (const s of stmt.body) {
            yield* this.execStmt(s);
          }
        } finally {
          this.scopes.pop();
        }
        return;
      }
      case "multiVarDecl": {
        for (const d of stmt.decls) {
          yield* this.execStmt(d);
        }
        return;
      }
      case "varDecl": {
        const val = yield* this.initVariable(stmt);
        this.scopes[this.scopes.length - 1][stmt.name] = val;
        return;
      }
      case "expr": {
        yield* this.evalExpr(stmt.expr);
        return;
      }
      case "if": {
        const cond = yield* this.evalExpr(stmt.cond);
        if (toBool(cond)) {
          yield* this.execStmt(stmt.thenBranch);
        } else if (stmt.elseBranch) {
          yield* this.execStmt(stmt.elseBranch);
        }
        return;
      }
      case "while": {
        while (toBool(yield* this.evalExpr(stmt.cond))) {
          try {
            yield* this.execStmt(stmt.body);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        return;
      }
      case "doWhile": {
        do {
          try {
            yield* this.execStmt(stmt.body);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        } while (toBool(yield* this.evalExpr(stmt.cond)));
        return;
      }
      case "for": {
        this.scopes.push({});
        try {
          if (stmt.init) yield* this.execStmt(stmt.init);
          while (!stmt.cond || toBool(yield* this.evalExpr(stmt.cond))) {
            try {
              yield* this.execStmt(stmt.body);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) {
                if (stmt.update) yield* this.evalExpr(stmt.update);
                continue;
              }
              throw sig;
            }
            if (stmt.update) yield* this.evalExpr(stmt.update);
          }
        } finally {
          this.scopes.pop();
        }
        return;
      }
      case "switch": {
        const target = yield* this.evalExpr(stmt.expr);
        let matched = false;
        try {
          for (const c of stmt.cases) {
            if (!matched && c.value !== undefined) {
              const cv = yield* this.evalExpr(c.value);
              if (target === cv || toNum(target) === toNum(cv)) matched = true;
            } else if (!matched && c.value === undefined) {
              matched = true;
            }
            if (matched) {
              for (const s of c.body) yield* this.execStmt(s);
            }
          }
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig;
        }
        return;
      }
      case "return": {
        const val = stmt.expr ? yield* this.evalExpr(stmt.expr) : 0;
        throw new ReturnSignal(val);
      }
      case "break":
        throw new BreakSignal();
      case "continue":
        throw new ContinueSignal();
    }
  }

  private *initVariable(
    stmt: Extract<Stmt, { kind: "varDecl" }>
  ): Generator<YieldSignal, SimValue, void> {
    if (stmt.varType === "Servo") {
      return { __kind: "Servo", pin: null, angle: 90 };
    }
    if (stmt.varType === "LiquidCrystal_I2C" || stmt.varType === "LiquidCrystal") {
      return { __kind: "LCD" };
    }
    if (stmt.varType === "DHT") {
      return { __kind: "DHT" };
    }
    if (stmt.varType === "Adafruit_SSD1306") {
      return { __kind: "OLED" };
    }
    if (stmt.varType === "Adafruit_NeoPixel") {
      const args: SimValue[] = [];
      for (const a of stmt.ctorArgs ?? []) args.push(yield* this.evalExpr(a));
      const count = Math.max(1, Math.min(256, Math.trunc(toNum(args[0] ?? 16))));
      this.neopixelColors = Array(count).fill("#000000");
      return { __kind: "NeoPixel", count, brightness: 255 };
    }
    if (stmt.varType === "Keypad") {
      return { __kind: "Keypad" };
    }

    if (stmt.init) {
      return yield* this.evalExpr(stmt.init);
    }

    if (stmt.dims && stmt.dims.length > 0) {
      const size = Math.max(0, Math.trunc(toNum(yield* this.evalExpr(stmt.dims[0]))));
      return Array(size).fill(stmt.varType === "String" ? "" : 0);
    }

    if (stmt.varType === "String") return "";
    if (stmt.varType === "bool" || stmt.varType === "boolean") return false;
    return 0;
  }

  private *evalExpr(expr: Expr): Generator<YieldSignal, SimValue, void> {
    this.currentLine = expr.line;
    switch (expr.kind) {
      case "lit":
        return expr.value;
      case "ident":
        return this.lookupVar(expr.name);
      case "arrayLit": {
        const arr: SimValue[] = [];
        for (const el of expr.elements) arr.push(yield* this.evalExpr(el));
        return arr;
      }
      case "index": {
        const target = yield* this.evalExpr(expr.target);
        const idx = Math.trunc(toNum(yield* this.evalExpr(expr.index)));
        if (Array.isArray(target)) return target[idx] ?? 0;
        if (typeof target === "string") return target[idx] ?? "\0";
        return 0;
      }
      case "member": {
        const target = yield* this.evalExpr(expr.target);
        if (target && typeof target === "object" && !Array.isArray(target)) {
          return (target as SimObject)[expr.prop] as SimValue;
        }
        return 0;
      }
      case "cast": {
        const v = yield* this.evalExpr(expr.expr);
        if (expr.targetType === "String") return String(v);
        if (expr.targetType === "int" || expr.targetType === "long" || expr.targetType === "byte") {
          return Math.trunc(toNum(v));
        }
        if (expr.targetType === "float" || expr.targetType === "double") return toNum(v);
        return v;
      }
      case "unary": {
        if (expr.op === "++" || expr.op === "--") {
          const delta = expr.op === "++" ? 1 : -1;
          const cur = toNum(yield* this.evalExpr(expr.expr));
          const next = cur + delta;
          yield* this.writeLValue(expr.expr, next);
          return expr.prefix ? next : cur;
        }
        const v = yield* this.evalExpr(expr.expr);
        if (expr.op === "!") return !toBool(v);
        if (expr.op === "-") return -toNum(v);
        if (expr.op === "+") return +toNum(v);
        if (expr.op === "~") return ~Math.trunc(toNum(v));
        return v;
      }
      case "binary": {
        if (expr.op === "&&") {
          const l = yield* this.evalExpr(expr.left);
          if (!toBool(l)) return false;
          return toBool(yield* this.evalExpr(expr.right));
        }
        if (expr.op === "||") {
          const l = yield* this.evalExpr(expr.left);
          if (toBool(l)) return true;
          return toBool(yield* this.evalExpr(expr.right));
        }
        const l = yield* this.evalExpr(expr.left);
        const r = yield* this.evalExpr(expr.right);
        switch (expr.op) {
          case "+":
            if (typeof l === "string" || typeof r === "string") return String(l) + String(r);
            return toNum(l) + toNum(r);
          case "-": return toNum(l) - toNum(r);
          case "*": return toNum(l) * toNum(r);
          case "/": {
            const denom = toNum(r);
            return denom === 0 ? 0 : toNum(l) / denom;
          }
          case "%": {
            const denom = toNum(r);
            return denom === 0 ? 0 : Math.trunc(toNum(l)) % Math.trunc(denom);
          }
          case "==": return l === r || toNum(l) === toNum(r);
          case "!=": return l !== r && toNum(l) !== toNum(r);
          case "<": return toNum(l) < toNum(r);
          case ">": return toNum(l) > toNum(r);
          case "<=": return toNum(l) <= toNum(r);
          case ">=": return toNum(l) >= toNum(r);
          case "&": return Math.trunc(toNum(l)) & Math.trunc(toNum(r));
          case "|": return Math.trunc(toNum(l)) | Math.trunc(toNum(r));
          case "^": return Math.trunc(toNum(l)) ^ Math.trunc(toNum(r));
          case "<<": return Math.trunc(toNum(l)) << Math.trunc(toNum(r));
          case ">>": return Math.trunc(toNum(l)) >> Math.trunc(toNum(r));
          default: return 0;
        }
      }
      case "ternary": {
        const c = yield* this.evalExpr(expr.cond);
        return toBool(c) ? yield* this.evalExpr(expr.thenExpr) : yield* this.evalExpr(expr.elseExpr);
      }
      case "assign": {
        const r = yield* this.evalExpr(expr.right);
        if (expr.op === "=") {
          yield* this.writeLValue(expr.left, r);
          return r;
        }
        const cur = yield* this.evalExpr(expr.left);
        let next: SimValue = r;
        if (expr.op === "+=") {
          next = typeof cur === "string" || typeof r === "string" ? String(cur) + String(r) : toNum(cur) + toNum(r);
        } else if (expr.op === "-=") next = toNum(cur) - toNum(r);
        else if (expr.op === "*=") next = toNum(cur) * toNum(r);
        else if (expr.op === "/=") next = toNum(r) === 0 ? 0 : toNum(cur) / toNum(r);
        else if (expr.op === "%=") next = toNum(r) === 0 ? 0 : Math.trunc(toNum(cur)) % Math.trunc(toNum(r));
        yield* this.writeLValue(expr.left, next);
        return next;
      }
      case "call": {
        const args: SimValue[] = [];
        for (const a of expr.args) args.push(yield* this.evalExpr(a));

        if (expr.callee.kind === "member") {
          const obj = yield* this.evalExpr(expr.callee.target);
          return this.callObjectMethod(obj, expr.callee.prop, args);
        }
        if (expr.callee.kind === "ident") {
          return yield* this.callNamedFunction(expr.callee.name, args, expr.line);
        }
        return 0;
      }
    }
  }

  private *writeLValue(target: Expr, val: SimValue): Generator<YieldSignal, void, void> {
    if (target.kind === "ident") {
      this.assignVar(target.name, val);
      return;
    }
    if (target.kind === "index") {
      const arr = yield* this.evalExpr(target.target);
      const idx = Math.trunc(toNum(yield* this.evalExpr(target.index)));
      if (Array.isArray(arr) && idx >= 0) {
        arr[idx] = val;
      }
    }
  }

  private *callUserFunction(name: string, args: SimValue[]): Generator<YieldSignal, SimValue, void> {
    const fn = this.ast?.functions[name];
    if (!fn) return 0;
    const frame: Record<string, SimValue> = {};
    fn.params.forEach((p, idx) => {
      frame[p.name] = args[idx] ?? 0;
    });
    this.scopes.push(frame);
    try {
      yield* this.execStmt(fn.body);
      return 0;
    } catch (sig) {
      if (sig instanceof ReturnSignal) return sig.value;
      throw sig;
    } finally {
      this.scopes.pop();
    }
  }

  private *callNamedFunction(
    name: string,
    args: SimValue[],
    line: number
  ): Generator<YieldSignal, SimValue, void> {
    if (this.ast?.functions[name]) {
      return yield* this.callUserFunction(name, args);
    }

    switch (name) {
      case "pinMode": {
        const p = normalizePin(args[0] ?? 0);
        const m = Math.trunc(toNum(args[1] ?? 0));
        const mode = m === 1 ? "OUTPUT" : m === 2 ? "INPUT_PULLUP" : "INPUT";
        if (!this.pins[p]) this.pins[p] = createDefaultPin();
        this.pins[p].mode = mode;
        if (mode === "INPUT_PULLUP" && !this.externalPins[p]) {
          this.pins[p].digital = 1;
          this.pins[p].voltage = 5;
        }
        return 0;
      }
      case "digitalWrite": {
        const p = normalizePin(args[0] ?? 0);
        const val: 0 | 1 = toNum(args[1] ?? 0) !== 0 ? 1 : 0;
        if (!this.pins[p]) this.pins[p] = createDefaultPin();
        const prev = this.pins[p].digital;
        this.pins[p].digital = val;
        this.pins[p].pwm = val ? 255 : 0;
        this.pins[p].voltage = val ? 5 : 0;
        if (prev !== val) {
          this.pinTransitions[p] = (this.pinTransitions[p] ?? 0) + 1;
        }
        return 0;
      }
      case "digitalRead": {
        const p = normalizePin(args[0] ?? 0);
        if (this.externalPins[p]) return this.externalPins[p].digital;
        const st = this.pins[p];
        if (!st) return 0;
        if (st.mode === "INPUT_PULLUP") return 1;
        return st.digital;
      }
      case "analogRead": {
        const p = normalizePin(args[0] ?? 0);
        const key = p.startsWith("A") ? p : `A${p}`;
        if (this.externalPins[key]) return this.externalPins[key].analog;
        if (this.externalPins[p]) return this.externalPins[p].analog;
        return this.pins[key]?.analog ?? 0;
      }
      case "analogWrite": {
        const p = normalizePin(args[0] ?? 0);
        const pwm = Math.max(0, Math.min(255, Math.round(toNum(args[1] ?? 0))));
        if (!this.pins[p]) this.pins[p] = createDefaultPin();
        const prevPwm = this.pins[p].pwm;
        this.pins[p].pwm = pwm;
        this.pins[p].voltage = Number(((pwm / 255) * 5).toFixed(2));
        this.pins[p].digital = pwm >= 128 ? 1 : 0;
        if (prevPwm !== pwm) {
          this.pinTransitions[p] = (this.pinTransitions[p] ?? 0) + 1;
        }
        return 0;
      }
      case "delay": {
        const ms = Math.max(0, toNum(args[0] ?? 0));
        if (ms > 0) yield { type: "delay", ms, line };
        return 0;
      }
      case "delayMicroseconds": {
        const us = Math.max(0, toNum(args[0] ?? 0));
        if (us >= 1000) yield { type: "delay", ms: us / 1000, line };
        return 0;
      }
      case "millis":
        return Math.round(this.elapsedMs);
      case "micros":
        return Math.round(this.elapsedMs * 1000);
      case "tone": {
        const p = normalizePin(args[0] ?? 0);
        const freq = Math.max(0, Math.round(toNum(args[1] ?? 0)));
        if (!this.pins[p]) this.pins[p] = createDefaultPin();
        this.pins[p].toneFreq = freq;
        this.buzzerFreq = freq;
        return 0;
      }
      case "noTone": {
        const p = normalizePin(args[0] ?? 0);
        if (this.pins[p]) this.pins[p].toneFreq = 0;
        this.buzzerFreq = 0;
        return 0;
      }
      case "pulseIn": {
        return Math.round(this.env.distanceCm * 58.2);
      }
      case "map": {
        const [x, inMin, inMax, outMin, outMax] = args.map(toNum);
        if (inMax === inMin) return outMin;
        return ((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
      }
      case "constrain": {
        const [x, a, b] = args.map(toNum);
        return Math.min(Math.max(x, a), b);
      }
      case "min":
        return Math.min(toNum(args[0] ?? 0), toNum(args[1] ?? 0));
      case "max":
        return Math.max(toNum(args[0] ?? 0), toNum(args[1] ?? 0));
      case "abs":
        return Math.abs(toNum(args[0] ?? 0));
      case "pow":
        return Math.pow(toNum(args[0] ?? 0), toNum(args[1] ?? 0));
      case "sqrt":
        return Math.sqrt(Math.max(0, toNum(args[0] ?? 0)));
      case "random": {
        if (args.length === 1) {
          return Math.floor(Math.random() * Math.max(1, toNum(args[0])));
        }
        const lo = toNum(args[0] ?? 0);
        const hi = toNum(args[1] ?? 1);
        return Math.floor(lo + Math.random() * Math.max(1, hi - lo));
      }
      case "randomSeed":
      case "makeKeymap":
        return args[0] ?? 0;
      case "String":
        return String(args[0] ?? "");
      case "int":
        return Math.trunc(toNum(args[0] ?? 0));
      case "float":
        return toNum(args[0] ?? 0);
      default:
        return 0;
    }
  }

  private callObjectMethod(obj: SimValue, method: string, args: SimValue[]): SimValue {
    if (typeof obj === "string") {
      if (method === "length") return obj.length;
      if (method === "toInt") return parseInt(obj, 10) || 0;
      if (method === "toFloat") return parseFloat(obj) || 0;
      if (method === "substring") return obj.substring(toNum(args[0] ?? 0), args[1] !== undefined ? toNum(args[1]) : undefined);
      if (method === "indexOf") return obj.indexOf(String(args[0] ?? ""));
      if (method === "equals") return obj === String(args[0] ?? "");
      if (method === "trim") return obj.trim();
      if (method === "startsWith") return obj.startsWith(String(args[0] ?? ""));
      if (method === "endsWith") return obj.endsWith(String(args[0] ?? ""));
      if (method === "charAt") return obj.charAt(toNum(args[0] ?? 0));
      if (method === "toUpperCase") return obj.toUpperCase();
      if (method === "toLowerCase") return obj.toLowerCase();
      return 0;
    }
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return 0;
    const o = obj as SimObject;

    switch (o.__kind) {
      case "Serial": {
        if (method === "begin") return 0;
        if (method === "print" || method === "println") {
          const text = args.length > 0 ? this.formatSerialArg(args[0], args[1]) : "";
          if (args.length > 0 && typeof args[0] === "number" && !Number.isNaN(args[0])) {
            this.plotterValues.push(args[0]);
            if (this.plotterValues.length > 200) this.plotterValues.shift();
          }
          if (method === "print") {
            this.serialPartial += text;
          } else {
            this.serialLines.push(this.serialPartial + text);
            this.serialPartial = "";
            if (this.serialLines.length > 200) this.serialLines.shift();
          }
          return 0;
        }
        if (method === "available") return this.serialInputBuffer.length;
        if (method === "read") {
          const ch = this.serialInputBuffer.shift();
          return ch !== undefined ? ch.charCodeAt(0) : -1;
        }
        if (method === "parseInt") {
          const str = this.serialInputBuffer.join("");
          const m = str.match(/^\s*(-?\d+)/);
          if (!m) {
            this.serialInputBuffer = [];
            return 0;
          }
          this.serialInputBuffer = str.slice(m[0].length).split("");
          return parseInt(m[1], 10);
        }
        if (method === "readString") {
          const s = this.serialInputBuffer.join("");
          this.serialInputBuffer = [];
          return s;
        }
        if (method === "readStringUntil") {
          const delim = typeof args[0] === "number" ? String.fromCharCode(args[0]) : String(args[0] ?? "\n");
          const joined = this.serialInputBuffer.join("");
          const idx = joined.indexOf(delim);
          if (idx === -1) {
            this.serialInputBuffer = [];
            return joined;
          }
          const out = joined.slice(0, idx);
          this.serialInputBuffer = joined.slice(idx + delim.length).split("");
          return out;
        }
        return 0;
      }

      case "Servo": {
        if (method === "attach") {
          o.pin = normalizePin(args[0] ?? 9);
          return 0;
        }
        if (method === "write") {
          const angle = Math.max(0, Math.min(180, Math.round(toNum(args[0] ?? 0))));
          o.angle = angle;
          const pinKey = typeof o.pin === "string" ? o.pin : "9";
          this.servoAngles[pinKey] = angle;
          return 0;
        }
        if (method === "read") {
          return typeof o.angle === "number" ? o.angle : 90;
        }
        return 0;
      }

      case "LCD": {
        if (method === "init" || method === "begin" || method === "backlight" || method === "noBacklight") {
          return 0;
        }
        if (method === "clear") {
          this.lcdRows = ["                ", "                "];
          this.lcdCursor = { col: 0, row: 0 };
          return 0;
        }
        if (method === "setCursor") {
          this.lcdCursor = {
            col: Math.max(0, Math.min(15, Math.trunc(toNum(args[0] ?? 0)))),
            row: Math.max(0, Math.min(1, Math.trunc(toNum(args[1] ?? 0)))),
          };
          return 0;
        }
        if (method === "print") {
          const str = String(args[0] ?? "");
          const rowIdx = this.lcdCursor.row;
          const chars = this.lcdRows[rowIdx].split("");
          for (let i = 0; i < str.length && this.lcdCursor.col + i < 16; i++) {
            chars[this.lcdCursor.col + i] = str[i];
          }
          this.lcdRows[rowIdx] = chars.join("");
          this.lcdCursor.col = Math.min(16, this.lcdCursor.col + str.length);
          return str.length;
        }
        return 0;
      }

      case "OLED": {
        if (method === "begin" || method === "setTextSize" || method === "setTextColor" || method === "setCursor") {
          return true;
        }
        if (method === "clearDisplay") {
          this.oledBuffer = [];
          return 0;
        }
        if (method === "print" || method === "println") {
          this.oledBuffer.push(String(args[0] ?? ""));
          return 0;
        }
        if (method === "display") {
          this.oledLines = [...this.oledBuffer];
          return 0;
        }
        return 0;
      }

      case "DHT": {
        if (method === "begin") return 0;
        if (method === "readTemperature") return this.env.temperatureC;
        if (method === "readHumidity") return this.env.humidityPct;
        return 0;
      }

      case "NeoPixel": {
        if (method === "begin") return 0;
        if (method === "clear") {
          this.neopixelColors.fill("#000000");
          return 0;
        }
        if (method === "Color") {
          const r = Math.max(0, Math.min(255, Math.trunc(toNum(args[0] ?? 0))));
          const g = Math.max(0, Math.min(255, Math.trunc(toNum(args[1] ?? 0))));
          const b = Math.max(0, Math.min(255, Math.trunc(toNum(args[2] ?? 0))));
          return (r << 16) | (g << 8) | b;
        }
        if (method === "setPixelColor") {
          const idx = Math.trunc(toNum(args[0] ?? 0));
          const col = Math.trunc(toNum(args[1] ?? 0));
          const hex = `#${((col >> 16) & 0xff).toString(16).padStart(2, "0")}${((col >> 8) & 0xff)
            .toString(16)
            .padStart(2, "0")}${(col & 0xff).toString(16).padStart(2, "0")}`;
          if (idx >= 0 && idx < this.neopixelColors.length) {
            this.neopixelColors[idx] = hex;
          }
          return 0;
        }
        if (method === "numPixels") return Number(o.count ?? 16);
        if (method === "show") return 0;
        return 0;
      }

      case "Keypad": {
        if (method === "getKey") {
          const k = this.env.keypadKey;
          if (!k) return "\0";
          this.env.keypadKey = "";
          return k[0];
        }
        return 0;
      }

      case "EEPROM": {
        const addr = Math.max(0, Math.min(1023, Math.trunc(toNum(args[0] ?? 0))));
        if (method === "read") return this.eeprom[addr];
        if (method === "write" || method === "update") {
          this.eeprom[addr] = Math.trunc(toNum(args[1] ?? 0)) & 0xff;
          return 0;
        }
        if (method === "length") return 1024;
        return 0;
      }
    }

    return 0;
  }

  private formatSerialArg(val: SimValue, baseArg?: SimValue): string {
    if (typeof val === "number") {
      if (baseArg !== undefined) {
        const base = Math.trunc(toNum(baseArg));
        if (base === 16) return Math.trunc(val).toString(16).toUpperCase();
        if (base === 2) return Math.trunc(val).toString(2);
      }
      if (!Number.isInteger(val)) return val.toFixed(2);
      return String(val);
    }
    return String(val);
  }
}
