// =========================================================
// HelloCode - Live C Compiler Playground (Wandbox GCC) & AST Offline Simulator
// Module loaded after js/curriculum-data.js and before js/app.js
// =========================================================
const WANDBOX_COMPILE_URL = "https://wandbox.org/api/compile.json";
const WANDBOX_COMPILERS = ["gcc-head-c", "gcc-13.2.0-c"];
let activePlaygroundKey = "1_0";

function getPlaygroundPreset(key) {
  if (typeof playgroundStarterCode === 'object' && playgroundStarterCode[key]) {
    return playgroundStarterCode[key];
  }
  return {
    code: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, HelloCode!\\n");\n    return 0;\n}`,
    stdin: ""
  };
}

function insertCPlaygroundSymbol(symbol, cursorBackOffset = 0) {
  const editor = document.getElementById("cPlaygroundEditor");
  if (!editor) return;
  const token = symbol === "NEWLINE_ESC"
    ? "\\n"
    : (symbol === "QUOTES_PAIR" ? '""' : String(symbol ?? ""));
  const start = typeof editor.selectionStart === "number" ? editor.selectionStart : editor.value.length;
  const end = typeof editor.selectionEnd === "number" ? editor.selectionEnd : editor.value.length;
  const val = editor.value;
  editor.value = val.substring(0, start) + token + val.substring(end);
  const back = Math.max(0, Number(cursorBackOffset) || 0);
  const nextPos = Math.max(start, start + token.length - back);
  editor.focus();
  if (typeof editor.setSelectionRange === "function") {
    editor.setSelectionRange(nextPos, nextPos);
  }
  if (typeof playSfx === "function") playSfx("click");
}

function getLiveCPlaygroundHtml(topicKey) {
  const preset = getPlaygroundPreset(topicKey);
  return `
    <div class="c-playground-card animate-fade" id="cPlaygroundBox">
      <div class="c-playground-header">
        <div class="c-playground-title">
          <span class="svg-ico" style="color:#38BDF8;">${getSymbolIcon('terminal', 18)}</span>
          <span>ทดลองเขียนและรันโค้ดภาษา C จริง (Live C Playground)</span>
        </div>
        <span class="c-status-pill" id="cPlaygroundStatusPill">GCC Online Compiler Ready</span>
      </div>

      <div class="c-mobile-symbol-bar" role="toolbar" aria-label="แถบแทรกสัญลักษณ์ภาษา C บนมือถือ">
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol(';')" title="Semicolon">;</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('{}', 1)" title="วงเล็บปีกกา">{ }</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('()', 1)" title="วงเล็บ">( )</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('[]', 1)" title="วงเล็บเหลี่ยมอาร์เรย์">[ ]</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('QUOTES_PAIR', 1)" title="เครื่องหมายคำพูด">" "</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('=')" title="Assignment">=</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('==')" title="Equal">==</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('!=')" title="Not Equal">!=</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('&lt;')" title="Less Than">&lt;</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('&gt;')" title="Greater Than">&gt;</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('&amp;')" title="Address-of Operator">&amp;</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('#')" title="Preprocessor #">#</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('%d')" title="Format Integer">%d</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('%f')" title="Format Float">%f</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('%s')" title="Format String">%s</button>
        <button type="button" class="c-sym-chip" onclick="insertCPlaygroundSymbol('NEWLINE_ESC')" title="ขึ้นบรรทัดใหม่">\\n</button>
        <button type="button" class="c-sym-chip c-sym-tab" onclick="insertCPlaygroundSymbol('    ')" title="ย่อหน้า 4 ช่อง">Tab</button>
      </div>

      <textarea id="cPlaygroundEditor" class="c-editor-textarea" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" inputmode="text" aria-label="C Source Code Editor">${escapeHTML(preset.code)}</textarea>

      <div class="c-playground-toolbar">
        <span class="c-toolbar-hint">กดปุ่ม Tab ในกล่องโค้ดเพื่อย่อหน้า 4 ช่อง · รองรับ Standard Input (scanf)</span>
        <div class="c-toolbar-actions">
          <button type="button" class="btn btn-outline c-btn-secondary" onclick="downloadCPlaygroundCode()">
            ${getSymbolIcon('download', 14)} บันทึกไฟล์ .c
          </button>
          <button type="button" class="btn btn-outline c-btn-secondary" onclick="resetCPlaygroundCode()">
            ${getSymbolIcon('refreshCw', 14)} รีเซ็ตโค้ดเริ่มต้น
          </button>
          <button type="button" class="btn btn-success c-btn-run" id="btnRunCPlayground" onclick="runLiveCPlayground()">
            ${getSymbolIcon('play', 14)} คอมไพล์ &amp; รันโค้ด (Run C)
          </button>
        </div>
      </div>

      <div class="c-playground-io-grid">
        <div>
          <label for="cPlaygroundStdin" style="display:block; font-size:0.75rem; font-weight:700; color:#94A3B8; margin-bottom:4px;">Input (stdin สำหรับ scanf):</label>
          <textarea id="cPlaygroundStdin" class="c-stdin-input" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" inputmode="text" placeholder="กรอกค่าจำลองที่ผู้ใช้ป้อน เช่น 65 หรือ 12 10">${escapeHTML(preset.stdin || "")}</textarea>
        </div>
        <div>
          <label style="display:block; font-size:0.75rem; font-weight:700; color:#94A3B8; margin-bottom:4px;">Output Console:</label>
          <div id="cPlaygroundOutput" class="c-output-console">กด "คอมไพล์ & รันโค้ด (Run C)" เพื่อดูผลลัพธ์การทำงานจริง...</div>
          <div id="cPlaygroundErrorTip" class="c-output-error-tip hidden"></div>
        </div>
      </div>
    </div>
  `;
}

function initLiveCPlayground(topicKey) {
  activePlaygroundKey = topicKey;
  const editor = document.getElementById("cPlaygroundEditor");
  if (!editor) return;

  editor.addEventListener("keydown", function(e) {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const val = this.value;
      this.value = val.substring(0, start) + "    " + val.substring(end);
      this.selectionStart = this.selectionEnd = start + 4;
    }
  });
}

function resetCPlaygroundCode() {
  const preset = getPlaygroundPreset(activePlaygroundKey);
  const editor = document.getElementById("cPlaygroundEditor");
  const stdinEl = document.getElementById("cPlaygroundStdin");
  const outEl = document.getElementById("cPlaygroundOutput");
  const tipEl = document.getElementById("cPlaygroundErrorTip");
  const pillEl = document.getElementById("cPlaygroundStatusPill");

  if (editor) editor.value = preset.code;
  if (stdinEl) stdinEl.value = preset.stdin || "";
  if (outEl) {
    outEl.classList.remove("is-error");
    outEl.textContent = "รีเซ็ตโค้ดเริ่มต้นเรียบร้อย — กด Run C เพื่อทดสอบได้เลย";
  }
  if (tipEl) {
    tipEl.classList.add("hidden");
    tipEl.innerHTML = "";
  }
  if (pillEl) pillEl.innerText = "GCC Online Compiler Ready";
  playSfx('pop');
}

function downloadCPlaygroundCode() {
  try {
    const editor = document.getElementById("cPlaygroundEditor");
    const sourceCode = editor ? editor.value : "";
    if (!sourceCode.trim()) {
      showToast("ยังไม่มีโค้ดภาษา C สำหรับดาวน์โหลด", "warning");
      return;
    }
    const blob = new Blob([sourceCode], { type: "text/x-csrc;charset=utf-8" });
    const safeKey = String(activePlaygroundKey || "main").replace(/[^a-zA-Z0-9_-]/g, "_");
    triggerBlobDownload(blob, `hellocode_${safeKey}.c`);
    playSfx('pop');
    showToast(`ดาวน์โหลดไฟล์ hellocode_${safeKey}.c เรียบร้อยแล้ว`, "success");
  } catch (err) {
    showToast("ไม่สามารถดาวน์โหลดไฟล์โค้ดได้: " + (err.message || err), "error");
  }
}

function explainCCompilerErrorThai(stderrText) {
  const raw = String(stderrText || "");
  const lower = raw.toLowerCase();
  const tips = [];

  if (lower.includes("expected ';'") || lower.includes("expected ';' before")) {
    tips.push("• ลืมใส่เครื่องหมายเซมิโคลอน (;) ท้ายคำสั่งก่อนหน้าบรรทัดที่แจ้งเตือน");
  }
  if (lower.includes("expected '}'") || lower.includes("expected ')'") || lower.includes("expected ']'") || lower.includes("unbalanced") || lower.includes("unexpected '}'")) {
    tips.push("• เปิดวงเล็บปีกกา { ... }, วงเล็บโค้ง ( ... ) หรือก้ามปู [ ... ] ไม่ครบคู่ ลองตรวจนับวงเล็บเปิด-ปิดให้ตรงกัน");
  }
  if (lower.includes("missing terminating")) {
    tips.push("• ลืมปิดเครื่องหมายคำพูด \"...\" หรือเครื่องหมายอักขระ '...' ในบรรทัดดังกล่าว");
  }
  if (lower.includes("undeclared") || lower.includes("not declared")) {
    tips.push("• มีชื่อตัวแปรที่ยังไม่ได้ประกาศชนิดข้อมูล (เช่น int, float, char) หรือพิมพ์ตัวพิมพ์เล็ก-ใหญ่ไม่ตรงกัน (Case-Sensitive)");
  }
  if (lower.includes("implicit declaration of function") || lower.includes("stdio.h")) {
    tips.push("• อาจลืม #include <stdio.h> (สำหรับ printf/scanf) หรือ #include <string.h> (สำหรับ strlen/strcpy)");
  }
  if ((lower.includes("format") && lower.includes("expects argument of type")) || /scanf[\s\S]*expects\s+type/i.test(raw)) {
    tips.push("• ชนิดข้อมูลใน printf/scanf ไม่ตรงกับรหัสจัดรูปแบบ (เช่น %d ใช้กับ int, %f ใช้กับ float) และอย่าลืมใส่ & หน้าตัวแปรใน scanf()");
  }
  if (lower.includes("undefined reference to") && lower.includes("main")) {
    tips.push("• ไม่พบฟังก์ชันหลัก int main(void) { ... } ที่เป็นจุดเริ่มต้นของโปรแกรมภาษา C");
  }
  if (lower.includes("division by zero") || lower.includes("modulo by zero")) {
    tips.push("• เกิดข้อผิดพลาดขณะรัน (Runtime Error): ห้ามนำตัวเลขไปหาร (/) หรือหารเอาเศษ (%) ด้วยศูนย์ (0)");
  }

  if (tips.length === 0) {
    tips.push("• ตรวจสอบเครื่องหมาย ; ท้ายคำสั่ง, ปีกกา { } ที่ครอบบล็อกคำสั่ง, และฟันหนู \" \" ให้ครบคู่");
  }
  return `<b>คำแนะนำจุดแก้ไขเบื้องต้น:</b><br>${tips.join("<br>")}`;
}

function runOfflineCSimulator(sourceCode, stdinRaw) {
  const code = String(sourceCode || "");

  // Strip comments safely without corrupting string/char literals containing // or /*
  const stripComments = (src) => {
    let res = "";
    let inStr = false;
    let inChar = false;
    let inLine = false;
    let inBlock = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      const nx = src[i + 1] || "";
      if (inLine) {
        if (ch === "\n") { inLine = false; res += "\n"; }
        continue;
      }
      if (inBlock) {
        if (ch === "*" && nx === "/") { inBlock = false; i++; }
        else if (ch === "\n") res += "\n";
        continue;
      }
      if (inStr) {
        res += ch;
        if (ch === "\\" && i + 1 < src.length) { res += src[++i]; continue; }
        if (ch === '"' || ch === "\n") inStr = false;
        continue;
      }
      if (inChar) {
        res += ch;
        if (ch === "\\" && i + 1 < src.length) { res += src[++i]; continue; }
        if (ch === "'" || ch === "\n") inChar = false;
        continue;
      }
      if (ch === '"') { inStr = true; res += ch; continue; }
      if (ch === "'") { inChar = true; res += ch; continue; }
      if (ch === "/" && nx === "/") { inLine = true; i++; continue; }
      if (ch === "/" && nx === "*") { inBlock = true; i++; continue; }
      res += ch;
    }
    return res;
  };

  const noComments = stripComments(code);
  const codeLines = noComments.split(/\r?\n/);

  // 1. Check unclosed "..." or '...' literals on the same line (ignoring preprocessor lines)
  for (let idx = 0; idx < codeLines.length; idx++) {
    const rawLine = codeLines[idx];
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    let inStr = false;
    let inChar = false;
    for (let c = 0; c < rawLine.length; c++) {
      const ch = rawLine[c];
      if (inStr) {
        if (ch === "\\" && c + 1 < rawLine.length) { c++; continue; }
        if (ch === '"') inStr = false;
        continue;
      }
      if (inChar) {
        if (ch === "\\" && c + 1 < rawLine.length) { c++; continue; }
        if (ch === "'") inChar = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === "'") inChar = true;
    }
    if (inStr && !rawLine.trimEnd().endsWith("\\")) {
      return {
        ok: false,
        stderr: `line ${idx + 1}: error: missing terminating '"' character -> ${trimmed}`,
        stdout: ""
      };
    }
    if (inChar) {
      return {
        ok: false,
        stderr: `line ${idx + 1}: error: missing terminating "'" character -> ${trimmed}`,
        stdout: ""
      };
    }
  }

  // 2. Check all 3 bracket types { }, ( ), [ ] outside string/char literals
  const bracketPairs = { "{": "}", "(": ")", "[": "]" };
  const bracketStack = [];
  for (let idx = 0; idx < codeLines.length; idx++) {
    const rawLine = codeLines[idx];
    if (rawLine.trim().startsWith("#")) continue;
    let inStr = false;
    let inChar = false;
    for (let c = 0; c < rawLine.length; c++) {
      const ch = rawLine[c];
      if (inStr) {
        if (ch === "\\" && c + 1 < rawLine.length) { c++; continue; }
        if (ch === '"') inStr = false;
        continue;
      }
      if (inChar) {
        if (ch === "\\" && c + 1 < rawLine.length) { c++; continue; }
        if (ch === "'") inChar = false;
        continue;
      }
      if (ch === '"') { inStr = true; continue; }
      if (ch === "'") { inChar = true; continue; }
      if (ch === "{" || ch === "(" || ch === "[") {
        bracketStack.push({ ch, line: idx + 1 });
      } else if (ch === "}" || ch === ")" || ch === "]") {
        if (bracketStack.length === 0) {
          return {
            ok: false,
            stderr: `line ${idx + 1}: error: unexpected '${ch}' (unbalanced brackets)`,
            stdout: ""
          };
        }
        const top = bracketStack.pop();
        const expectedClose = bracketPairs[top.ch];
        if (ch !== expectedClose) {
          return {
            ok: false,
            stderr: `line ${idx + 1}: error: expected '${expectedClose}' before '${ch}' (opened '${top.ch}' at line ${top.line})`,
            stdout: ""
          };
        }
      }
    }
  }
  if (bracketStack.length > 0) {
    const unclosed = bracketStack[bracketStack.length - 1];
    const expectedClose = bracketPairs[unclosed.ch];
    return {
      ok: false,
      stderr: `line ${unclosed.line}: error: expected '${expectedClose}' to match '${unclosed.ch}' (unbalanced brackets)`,
      stdout: ""
    };
  }

  if (!/\bmain\s*\(/.test(noComments)) {
    return {
      ok: false,
      stderr: "undefined reference to 'main': missing int main() function",
      stdout: ""
    };
  }
  if (/\b(printf|scanf)\s*\(/.test(noComments) && !/#include\s*<\s*stdio\.h\s*>/.test(code)) {
    return {
      ok: false,
      stderr: "warning/error: implicit declaration of function 'printf'/'scanf' (missing #include <stdio.h>)",
      stdout: ""
    };
  }

  // 3. Expanded missing semicolon (;) check (supports statements with & without parentheses, safe for multi-line & headers)
  let parenDepth = 0;
  let sqBracketDepth = 0;
  const countDelimsOutsideQuotes = (lineStr) => {
    let pDelta = 0;
    let sDelta = 0;
    let inStr = false;
    let inChar = false;
    for (let c = 0; c < lineStr.length; c++) {
      const ch = lineStr[c];
      if (inStr) { if (ch === "\\" && c + 1 < lineStr.length) { c++; continue; } if (ch === '"') inStr = false; continue; }
      if (inChar) { if (ch === "\\" && c + 1 < lineStr.length) { c++; continue; } if (ch === "'") inChar = false; continue; }
      if (ch === '"') { inStr = true; continue; }
      if (ch === "'") { inChar = true; continue; }
      if (ch === "(") pDelta++;
      else if (ch === ")") pDelta--;
      else if (ch === "[") sDelta++;
      else if (ch === "]") sDelta--;
    }
    return { pDelta, sDelta };
  };

  const getNextNonEmptyLine = (startIdx) => {
    for (let k = startIdx + 1; k < codeLines.length; k++) {
      const t = codeLines[k].trim();
      if (t) return t;
    }
    return "";
  };

  for (let idx = 0; idx < codeLines.length; idx++) {
    const trimmed = codeLines[idx].trim();
    const parenBefore = parenDepth;
    const sqBefore = sqBracketDepth;

    if (!trimmed || trimmed.startsWith("#")) continue;

    const deltas = countDelimsOutsideQuotes(trimmed);
    parenDepth = Math.max(0, parenDepth + deltas.pDelta);
    sqBracketDepth = Math.max(0, sqBracketDepth + deltas.sDelta);

    // Skip multi-line expressions inside open () or []
    if (parenBefore > 0 || parenDepth > 0 || sqBefore > 0 || sqBracketDepth > 0) continue;

    // Skip block delimiters, already-terminated statements, commas, labels, and line continuations
    if (trimmed === "{" || trimmed === "}" || /[;{},:\\]$/.test(trimmed)) continue;

    // Skip control-flow headers & labels (if/else/for/while/do/switch/case/default)
    if (/^(if|else|for|while|do|switch|case|default)\b/.test(trimmed) || /^\}\s*else\b/.test(trimmed)) {
      continue;
    }

    // Skip function definition headers (e.g. int main(void) with '{' on next line)
    if (/^(?:(?:const|static|inline|unsigned|long|short)\s+)*(?:void|int|float|double|char|long|short|unsigned)\s+\*?\s*[a-zA-Z_]\w*\s*\([^;]*\)\s*$/.test(trimmed)) {
      continue;
    }

    // Skip multi-line continuation ending with binary operator or followed directly by '{'
    if (/(?:[+\-*/%&|^=<>?!]|&&|\|\|)\s*$/.test(trimmed) && !/(?:\+\+|--)\s*$/.test(trimmed)) {
      continue;
    }
    const nextLine = getNextNonEmptyLine(idx);
    if (nextLine.startsWith("{")) continue;

    // Detect statements that require a trailing semicolon ';'
    const isDoWhileClose = /^\}\s*while\s*\([\s\S]*\)\s*$/.test(trimmed);
    const isReturnStmt = /^return(?:\s|$|\()/.test(trimmed);
    const isJumpStmt = /^(?:break|continue)\s*$/.test(trimmed);
    const isVarDecl = /^(?:(?:const|unsigned|long|short)\s+)*(?:int|float|double|char|long|short|unsigned)\s+[a-zA-Z_]/.test(trimmed);
    const isFuncCall = /^[a-zA-Z_]\w*\s*\([\s\S]*\)\s*$/.test(trimmed);
    const isAssignStmt = /^[a-zA-Z_]\w*(?:\s*\[[^\]]*\]){0,2}\s*(?:\+=|-=|\*=|\/=|%=|=)\s*.+/.test(trimmed);
    const isIncDecStmt = /^(?:(?:\+\+|--)\s*[a-zA-Z_]\w*(?:\s*\[[^\]]*\]){0,2}|[a-zA-Z_]\w*(?:\s*\[[^\]]*\]){0,2}\s*(?:\+\+|--))\s*$/.test(trimmed);

    if (isDoWhileClose || isReturnStmt || isJumpStmt || isVarDecl || isFuncCall || isAssignStmt || isIncDecStmt) {
      return {
        ok: false,
        stderr: `line ${idx + 1}: error: expected ';' at end of statement -> ${trimmed}`,
        stdout: ""
      };
    }
  }

  // Tokenize stdin & helper parsers
  const tokens = String(stdinRaw || "").trim() ? String(stdinRaw).trim().split(/\s+/) : [];
  let tokenCursor = 0;
  let output = "";
  let stepCounter = 0;
  const MAX_SIM_STEPS = 5000;

  const tickStep = () => {
    if (++stepCounter > MAX_SIM_STEPS) {
      throw new Error("error: offline simulator exceeded 5000 execution steps (possible infinite loop)");
    }
  };

  const unescapeCString = (s) => String(s || "")
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "\r")
    .replace(/\\0/g, "\0")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\");

  const decodeCharLiteral = (lit) => {
    const inner = lit.slice(1, -1);
    if (inner === "\\n") return 10;
    if (inner === "\\t") return 9;
    if (inner === "\\0") return 0;
    if (inner === "\\\\") return 92;
    if (inner === "\\'") return 39;
    return inner.length ? inner.charCodeAt(0) : 0;
  };

  const findBalanced = (src, startIdx, openCh, closeCh) => {
    let depth = 0;
    let inStr = false;
    let inChar = false;
    for (let i = startIdx; i < src.length; i++) {
      const ch = src[i];
      if (inStr) { if (ch === "\\") i++; else if (ch === '"') inStr = false; continue; }
      if (inChar) { if (ch === "\\") i++; else if (ch === "'") inChar = false; continue; }
      if (ch === '"') { inStr = true; continue; }
      if (ch === "'") { inChar = true; continue; }
      if (ch === openCh) depth++;
      else if (ch === closeCh) {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  };

  const splitTopLevel = (str, sep = ',') => {
    const parts = [];
    let pDepth = 0, bDepth = 0, sDepth = 0;
    let inStr = false, inChar = false, start = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inStr) { if (ch === "\\") i++; else if (ch === '"') inStr = false; continue; }
      if (inChar) { if (ch === "\\") i++; else if (ch === "'") inChar = false; continue; }
      if (ch === '"') { inStr = true; continue; }
      if (ch === "'") { inChar = true; continue; }
      if (ch === '(') pDepth++;
      else if (ch === ')') pDepth--;
      else if (ch === '{') bDepth++;
      else if (ch === '}') bDepth--;
      else if (ch === '[') sDepth++;
      else if (ch === ']') sDepth--;
      else if (ch === sep && pDepth === 0 && bDepth === 0 && sDepth === 0) {
        parts.push(str.slice(start, i).trim());
        start = i + 1;
      }
    }
    const tail = str.slice(start).trim();
    if (tail || parts.length > 0) parts.push(tail);
    return parts;
  };

  const normalizeScalarType = (rawType) => {
    const t = String(rawType || "int").toLowerCase();
    if (t === "float") return "float";
    if (t === "double") return "double";
    if (t === "char") return "char";
    return "int";
  };

  const isIntegerType = (t) => t === "int" || t === "char";
  const isFloatType = (t) => t === "float" || t === "double";

  const coerceForType = (val, type) => {
    if (type === "int") return Math.trunc(Number(val) || 0);
    if (type === "char") {
      if (typeof val === "string") return val.length ? val.charCodeAt(0) : 0;
      return Math.trunc(Number(val) || 0);
    }
    if (type === "float" || type === "double") return Number(val) || 0;
    if (type === "string") return String(val ?? "");
    return val;
  };

  const getVarEntry = (name, scopes) => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(scopes[i], name)) {
        const entry = scopes[i][name];
        return {
          scope: scopes[i],
          entry,
          val: entry.val,
          type: entry.type,
          elemType: entry.elemType || null
        };
      }
    }
    return null;
  };

  const setVarValue = (name, val, scopes, declareLocal = false, explicitType = null, elemType = null) => {
    if (declareLocal) {
      const varType = explicitType
        || (typeof val === "string" ? "string" : (Array.isArray(val) ? "array" : "int"));
      const varElemType = varType === "array" ? normalizeScalarType(elemType || "int") : null;
      const storedVal = varType === "array" ? val : coerceForType(val, varType);
      scopes[scopes.length - 1][name] = { val: storedVal, type: varType, elemType: varElemType };
      return;
    }
    const found = getVarEntry(name, scopes);
    if (found) {
      const varType = explicitType || found.type || "int";
      found.entry.val = varType === "array" ? val : coerceForType(val, varType);
      if (explicitType) found.entry.type = explicitType;
      if (elemType && varType === "array") found.entry.elemType = normalizeScalarType(elemType);
    } else {
      const varType = explicitType
        || (typeof val === "string" ? "string" : (Array.isArray(val) ? "array" : "int"));
      const varElemType = varType === "array" ? normalizeScalarType(elemType || "int") : null;
      const storedVal = varType === "array" ? val : coerceForType(val, varType);
      scopes[scopes.length - 1][name] = { val: storedVal, type: varType, elemType: varElemType };
    }
  };

  const C_TYPE_KEYWORDS = new Set(["int", "float", "double", "char", "short", "long", "unsigned", "signed", "const"]);

  const tokenizeExpr = (expr) => {
    const toks = [];
    let i = 0;
    const len = expr.length;
    while (i < len) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }

      // String literal
      if (ch === '"') {
        let j = i + 1;
        while (j < len) {
          if (expr[j] === "\\") j += 2;
          else if (expr[j] === '"') { j++; break; }
          else j++;
        }
        toks.push({ kind: "str", value: unescapeCString(expr.slice(i + 1, j - 1)) });
        i = j;
        continue;
      }

      // Char literal
      if (ch === "'") {
        let j = i + 1;
        while (j < len) {
          if (expr[j] === "\\") j += 2;
          else if (expr[j] === "'") { j++; break; }
          else j++;
        }
        toks.push({ kind: "char", value: decodeCharLiteral(expr.slice(i, j)) });
        i = j;
        continue;
      }

      // Number literal (hex, float/double, integer)
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(expr[i + 1] || ""))) {
        const hexM = expr.slice(i).match(/^0[xX][0-9a-fA-F]+(?:[uUlL]+)?/);
        if (hexM) {
          const cleanHex = hexM[0].replace(/[uUlL]+$/g, "");
          toks.push({ kind: "num", value: parseInt(cleanHex, 16) || 0, numType: "int" });
          i += hexM[0].length;
          continue;
        }
        const numM = expr.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:[fFlLuU]+)?/);
        if (numM) {
          const rawNum = numM[0];
          const isFloatSuffix = /[fF]$/.test(rawNum);
          const cleanNum = rawNum.replace(/[fFlLuU]+$/g, "");
          const hasDecimal = cleanNum.includes(".") || /[eE]/.test(cleanNum);
          const numType = isFloatSuffix ? "float" : (hasDecimal ? "double" : "int");
          const parsed = Number(cleanNum);
          toks.push({
            kind: "num",
            value: numType === "int" ? Math.trunc(parsed || 0) : (Number.isFinite(parsed) ? parsed : 0),
            numType
          });
          i += rawNum.length;
          continue;
        }
      }

      // Identifier
      if (/[a-zA-Z_]/.test(ch)) {
        const idM = expr.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
        toks.push({ kind: "ident", value: idM[0] });
        i += idM[0].length;
        continue;
      }

      // Multi-character operators
      const two = expr.slice(i, i + 2);
      if (two === "++" || two === "--" || two === "<=" || two === ">=" || two === "==" || two === "!=" || two === "&&" || two === "||") {
        toks.push({ kind: "op", value: two });
        i += 2;
        continue;
      }

      // Single-character operators & delimiters
      if ("+-*/%<>!?:()[],".includes(ch)) {
        toks.push({ kind: "op", value: ch });
        i++;
        continue;
      }

      throw new Error(`error: unexpected character '${ch}' in expression`);
    }
    return toks;
  };

  const readLValueTyped = (name, indices, scopes) => {
    const found = getVarEntry(name, scopes);
    if (!found) {
      if (name === "true") return { val: 1, type: "int" };
      if (name === "false" || name === "NULL") return { val: 0, type: "int" };
      return { val: 0, type: "int" };
    }
    if (indices.length === 0) {
      return { val: found.val, type: found.type || "int" };
    }
    if (typeof found.val === "string") {
      const idx = indices[0];
      const code = (idx >= 0 && idx < found.val.length) ? found.val.charCodeAt(idx) : 0;
      return { val: code, type: "char" };
    }
    if (Array.isArray(found.val)) {
      const elemType = found.elemType || "int";
      if (indices.length === 1) {
        const idx = indices[0];
        const v = (idx >= 0 && idx < found.val.length) ? found.val[idx] : 0;
        return { val: v, type: Array.isArray(v) ? "array" : elemType };
      }
      const r = indices[0], c = indices[1];
      const row = (r >= 0 && r < found.val.length) ? found.val[r] : null;
      const v = (Array.isArray(row) && c >= 0 && c < row.length) ? row[c] : 0;
      return { val: v, type: elemType };
    }
    return { val: found.val, type: found.type || "int" };
  };

  const writeLValueTyped = (name, indices, newVal, scopes) => {
    const found = getVarEntry(name, scopes);
    if (!found) {
      if (indices.length === 0) setVarValue(name, newVal, scopes, false);
      return;
    }
    if (indices.length === 0) {
      found.entry.val = coerceForType(newVal, found.type || "int");
      return;
    }
    if (typeof found.val === "string") {
      const idx = indices[0];
      if (idx >= 0) {
        const chars = found.val.split("");
        const ch = typeof newVal === "number" ? String.fromCharCode(Math.trunc(newVal)) : String(newVal).charAt(0);
        chars[idx] = ch;
        found.entry.val = chars.join("");
      }
      return;
    }
    if (Array.isArray(found.val)) {
      const elemType = found.elemType || "int";
      const coerced = coerceForType(newVal, elemType);
      if (indices.length === 1) {
        const idx = indices[0];
        if (idx >= 0 && idx < found.val.length) found.val[idx] = coerced;
      } else {
        const r = indices[0], c = indices[1];
        if (r >= 0 && r < found.val.length && Array.isArray(found.val[r]) && c >= 0 && c < found.val[r].length) {
          found.val[r][c] = coerced;
        }
      }
    }
  };

  // Pure-JS Recursive Descent C Expression Evaluator (zero eval / zero Function)
  function evalExprTyped(expr, scopes) {
    const raw = String(expr || "").trim();
    if (!raw) return { val: 0, type: "int" };

    const toks = tokenizeExpr(raw);
    if (toks.length === 0) return { val: 0, type: "int" };
    let pos = 0;

    const peek = (offset = 0) => toks[pos + offset] || null;
    const matchOp = (opStr) => {
      const t = peek();
      if (t && t.kind === "op" && t.value === opStr) {
        pos++;
        return true;
      }
      return false;
    };

    const promoteNumType = (t1, t2) => {
      if (t1 === "double" || t2 === "double") return "double";
      if (t1 === "float" || t2 === "float") return "float";
      return "int";
    };

    const isTruthy = (typed) => {
      if (typed.type === "string") return true;
      return Boolean(typed.val);
    };

    // Lookahead to detect C-style cast: (int), (float), (double), (char), (unsigned int), etc.
    const tryConsumeCastType = () => {
      const t0 = peek(0);
      if (!t0 || t0.kind !== "op" || t0.value !== "(") return null;
      let k = pos + 1;
      const typeParts = [];
      while (k < toks.length && toks[k].kind === "ident" && C_TYPE_KEYWORDS.has(toks[k].value)) {
        typeParts.push(toks[k].value);
        k++;
      }
      if (typeParts.length > 0 && k < toks.length && toks[k].kind === "op" && toks[k].value === ")") {
        pos = k + 1;
        if (typeParts.includes("double")) return "double";
        if (typeParts.includes("float")) return "float";
        if (typeParts.includes("char")) return "char";
        return "int";
      }
      return null;
    };

    const parseLValueParts = (execute) => {
      const idTok = peek();
      if (!idTok || idTok.kind !== "ident") {
        throw new Error("error: expected variable identifier for increment/decrement");
      }
      pos++;
      const indices = [];
      while (matchOp("[")) {
        const idxTyped = parseTernary(execute);
        matchOp("]");
        indices.push(execute ? Math.trunc(Number(idxTyped.val) || 0) : 0);
      }
      return { name: idTok.value, indices };
    };

    const parseTernary = (execute) => {
      const cond = parseLogicalOr(execute);
      if (matchOp("?")) {
        const condTrue = execute && isTruthy(cond);
        const thenRes = parseTernary(execute && condTrue);
        if (!matchOp(":")) {
          throw new Error("error: expected ':' in ternary expression");
        }
        const elseRes = parseTernary(execute && !condTrue);
        return condTrue ? thenRes : elseRes;
      }
      return cond;
    };

    const parseLogicalOr = (execute) => {
      let left = parseLogicalAnd(execute);
      while (matchOp("||")) {
        const leftTrue = execute && isTruthy(left);
        // Short-circuit: skip evaluating RHS when LHS is already true
        const right = parseLogicalAnd(execute && !leftTrue);
        if (execute) {
          left = { val: (leftTrue || isTruthy(right)) ? 1 : 0, type: "int" };
        }
      }
      return left;
    };

    const parseLogicalAnd = (execute) => {
      let left = parseEquality(execute);
      while (matchOp("&&")) {
        const leftTrue = execute && isTruthy(left);
        // Short-circuit: skip evaluating RHS when LHS is already false
        const right = parseEquality(execute && leftTrue);
        if (execute) {
          left = { val: (leftTrue && isTruthy(right)) ? 1 : 0, type: "int" };
        }
      }
      return left;
    };

    const parseEquality = (execute) => {
      let left = parseRelational(execute);
      while (true) {
        if (matchOp("==")) {
          const right = parseRelational(execute);
          if (execute) {
            const eq = (left.type === "string" || right.type === "string")
              ? String(left.val) === String(right.val)
              : Number(left.val) === Number(right.val);
            left = { val: eq ? 1 : 0, type: "int" };
          }
        } else if (matchOp("!=")) {
          const right = parseRelational(execute);
          if (execute) {
            const neq = (left.type === "string" || right.type === "string")
              ? String(left.val) !== String(right.val)
              : Number(left.val) !== Number(right.val);
            left = { val: neq ? 1 : 0, type: "int" };
          }
        } else {
          break;
        }
      }
      return left;
    };

    const parseRelational = (execute) => {
      let left = parseAdditive(execute);
      while (true) {
        if (matchOp("<=")) {
          const right = parseAdditive(execute);
          if (execute) left = { val: Number(left.val) <= Number(right.val) ? 1 : 0, type: "int" };
        } else if (matchOp(">=")) {
          const right = parseAdditive(execute);
          if (execute) left = { val: Number(left.val) >= Number(right.val) ? 1 : 0, type: "int" };
        } else if (matchOp("<")) {
          const right = parseAdditive(execute);
          if (execute) left = { val: Number(left.val) < Number(right.val) ? 1 : 0, type: "int" };
        } else if (matchOp(">")) {
          const right = parseAdditive(execute);
          if (execute) left = { val: Number(left.val) > Number(right.val) ? 1 : 0, type: "int" };
        } else {
          break;
        }
      }
      return left;
    };

    const parseAdditive = (execute) => {
      let left = parseMultiplicative(execute);
      while (true) {
        if (matchOp("+")) {
          const right = parseMultiplicative(execute);
          if (execute) {
            const resType = promoteNumType(left.type, right.type);
            const sum = (Number(left.val) || 0) + (Number(right.val) || 0);
            left = { val: resType === "int" ? Math.trunc(sum) : sum, type: resType };
          }
        } else if (matchOp("-")) {
          const right = parseMultiplicative(execute);
          if (execute) {
            const resType = promoteNumType(left.type, right.type);
            const diff = (Number(left.val) || 0) - (Number(right.val) || 0);
            left = { val: resType === "int" ? Math.trunc(diff) : diff, type: resType };
          }
        } else {
          break;
        }
      }
      return left;
    };

    const parseMultiplicative = (execute) => {
      let left = parseUnary(execute);
      while (true) {
        if (matchOp("*")) {
          const right = parseUnary(execute);
          if (execute) {
            const resType = promoteNumType(left.type, right.type);
            const prod = (Number(left.val) || 0) * (Number(right.val) || 0);
            left = { val: resType === "int" ? Math.trunc(prod) : prod, type: resType };
          }
        } else if (matchOp("/")) {
          const right = parseUnary(execute);
          if (execute) {
            const lNum = Number(left.val) || 0;
            const rNum = Number(right.val) || 0;
            if (rNum === 0) {
              throw new Error("error: runtime error: division by zero");
            }
            if (isIntegerType(left.type) && isIntegerType(right.type)) {
              left = { val: Math.trunc(lNum / rNum), type: "int" };
            } else {
              const resType = promoteNumType(left.type, right.type);
              left = { val: lNum / rNum, type: resType };
            }
          }
        } else if (matchOp("%")) {
          const right = parseUnary(execute);
          if (execute) {
            const lNum = Math.trunc(Number(left.val) || 0);
            const rNum = Math.trunc(Number(right.val) || 0);
            if (rNum === 0) {
              throw new Error("error: runtime error: modulo by zero");
            }
            left = { val: lNum % rNum, type: "int" };
          }
        } else {
          break;
        }
      }
      return left;
    };

    const parseUnary = (execute) => {
      const castType = tryConsumeCastType();
      if (castType) {
        const operand = parseUnary(execute);
        if (!execute) return { val: 0, type: castType };
        return { val: coerceForType(operand.val, castType), type: castType };
      }

      if (matchOp("+")) {
        const operand = parseUnary(execute);
        if (!execute) return { val: 0, type: "int" };
        const resType = isFloatType(operand.type) ? operand.type : "int";
        return { val: resType === "int" ? Math.trunc(Number(operand.val) || 0) : (Number(operand.val) || 0), type: resType };
      }

      if (matchOp("-")) {
        const operand = parseUnary(execute);
        if (!execute) return { val: 0, type: "int" };
        const resType = isFloatType(operand.type) ? operand.type : "int";
        const neg = -(Number(operand.val) || 0);
        return { val: resType === "int" ? Math.trunc(neg) : neg, type: resType };
      }

      if (matchOp("!")) {
        const operand = parseUnary(execute);
        if (!execute) return { val: 0, type: "int" };
        return { val: isTruthy(operand) ? 0 : 1, type: "int" };
      }

      if (matchOp("++")) {
        const lv = parseLValueParts(execute);
        if (!execute) return { val: 0, type: "int" };
        const cur = readLValueTyped(lv.name, lv.indices, scopes);
        const nextVal = coerceForType((Number(cur.val) || 0) + 1, cur.type);
        writeLValueTyped(lv.name, lv.indices, nextVal, scopes);
        return { val: nextVal, type: cur.type };
      }

      if (matchOp("--")) {
        const lv = parseLValueParts(execute);
        if (!execute) return { val: 0, type: "int" };
        const cur = readLValueTyped(lv.name, lv.indices, scopes);
        const nextVal = coerceForType((Number(cur.val) || 0) - 1, cur.type);
        writeLValueTyped(lv.name, lv.indices, nextVal, scopes);
        return { val: nextVal, type: cur.type };
      }

      return parsePostfix(execute);
    };

    const parsePostfix = (execute) => {
      const t = peek();
      if (!t) return { val: 0, type: "int" };

      // Variable / Array element / Built-in function call (strlen, strcmp)
      if (t.kind === "ident") {
        pos++;
        const ident = t.value;

        // Built-in function calls: strlen(s), strcmp(s1, s2)
        if (matchOp("(")) {
          const argVals = [];
          if (!matchOp(")")) {
            while (pos < toks.length) {
              argVals.push(parseTernary(execute));
              if (!matchOp(",")) break;
            }
            matchOp(")");
          }
          if (!execute) return { val: 0, type: "int" };
          if (ident === "strlen") {
            const s = argVals[0] ? String(argVals[0].val ?? "") : "";
            return { val: s.length, type: "int" };
          }
          if (ident === "strcmp") {
            const s1 = argVals[0] ? String(argVals[0].val ?? "") : "";
            const s2 = argVals[1] ? String(argVals[1].val ?? "") : "";
            return { val: s1 === s2 ? 0 : (s1 < s2 ? -1 : 1), type: "int" };
          }
          return { val: 0, type: "int" };
        }

        // Optional 1D/2D array indexing
        const indices = [];
        while (matchOp("[")) {
          const idxTyped = parseTernary(execute);
          matchOp("]");
          indices.push(execute ? Math.trunc(Number(idxTyped.val) || 0) : 0);
        }

        // Postfix ++ / --
        if (matchOp("++")) {
          if (!execute) return { val: 0, type: "int" };
          const cur = readLValueTyped(ident, indices, scopes);
          const nextVal = coerceForType((Number(cur.val) || 0) + 1, cur.type);
          writeLValueTyped(ident, indices, nextVal, scopes);
          return { val: cur.val, type: cur.type };
        }
        if (matchOp("--")) {
          if (!execute) return { val: 0, type: "int" };
          const cur = readLValueTyped(ident, indices, scopes);
          const nextVal = coerceForType((Number(cur.val) || 0) - 1, cur.type);
          writeLValueTyped(ident, indices, nextVal, scopes);
          return { val: cur.val, type: cur.type };
        }

        if (!execute) return { val: 0, type: "int" };
        return readLValueTyped(ident, indices, scopes);
      }

      return parsePrimary(execute);
    };

    const parsePrimary = (execute) => {
      const t = peek();
      if (!t) return { val: 0, type: "int" };

      if (t.kind === "num") {
        pos++;
        return { val: t.value, type: t.numType };
      }
      if (t.kind === "str") {
        pos++;
        return { val: t.value, type: "string" };
      }
      if (t.kind === "char") {
        pos++;
        return { val: t.value, type: "char" };
      }
      if (matchOp("(")) {
        const inner = parseTernary(execute);
        if (!matchOp(")")) {
          throw new Error("error: expected ')' in expression");
        }
        return inner;
      }

      throw new Error(`error: unexpected token '${t.value}' in expression`);
    };

    const result = parseTernary(true);
    if (pos < toks.length) {
      throw new Error(`error: unexpected token '${toks[pos].value}' in expression`);
    }
    return result;
  }

  function evalExpr(expr, scopes) {
    const res = evalExprTyped(expr, scopes);
    return res ? res.val : 0;
  }

  const formatPrintf = (fmtRaw, args) => {
    let argIdx = 0;
    let out = unescapeCString(fmtRaw).replace(/%%/g, "\u0000PCT\u0000");
    out = out.replace(/%(?:\.(\d+))?(?:l|z|h)*(d|i|u|f|lf|c|s)/gi, (match, prec, spec) => {
      const val = args[argIdx++];
      if (val === undefined) return "";
      const s = spec.toLowerCase();
      if (s === "d" || s === "i" || s === "u") return String(Math.trunc(Number(val) || 0));
      if (s === "f" || s === "lf") {
        const num = Number(val) || 0;
        return prec !== undefined ? num.toFixed(parseInt(prec, 10)) : num.toFixed(6);
      }
      if (s === "c") return typeof val === "number" ? String.fromCharCode(val) : String(val).charAt(0);
      if (s === "s") return String(val);
      return String(val);
    });
    return out.replace(/\u0000PCT\u0000/g, "%");
  };

  const getTargetMeta = (targetRaw, scopes) => {
    const lhs = targetRaw.trim();
    const arrM = lhs.match(/^([a-zA-Z_]\w*)(?:\[([^\]]+)\])(?:\[([^\]]+)\])?$/);
    if (arrM) {
      const found = getVarEntry(arrM[1], scopes);
      if (!found) return { val: 0, type: "int" };
      const idx1 = Math.trunc(Number(evalExpr(arrM[2], scopes)) || 0);
      if (arrM[3] !== undefined) {
        const idx2 = Math.trunc(Number(evalExpr(arrM[3], scopes)) || 0);
        return readLValueTyped(arrM[1], [idx1, idx2], scopes);
      }
      return readLValueTyped(arrM[1], [idx1], scopes);
    }
    return readLValueTyped(lhs, [], scopes);
  };

  const assignVariableTarget = (lhsRaw, newValOrFn, scopes) => {
    const lhs = lhsRaw.trim();
    const arrM = lhs.match(/^([a-zA-Z_]\w*)(?:\[([^\]]+)\])(?:\[([^\]]+)\])?$/);
    if (arrM) {
      const found = getVarEntry(arrM[1], scopes);
      if (!found) return;
      const idx1 = Math.trunc(Number(evalExpr(arrM[2], scopes)) || 0);
      const indices = arrM[3] !== undefined
        ? [idx1, Math.trunc(Number(evalExpr(arrM[3], scopes)) || 0)]
        : [idx1];
      const curMeta = readLValueTyped(arrM[1], indices, scopes);
      const nextVal = typeof newValOrFn === "function" ? newValOrFn(curMeta.val, curMeta.type) : newValOrFn;
      writeLValueTyped(arrM[1], indices, nextVal, scopes);
      return;
    }
    const curMeta = readLValueTyped(lhs, [], scopes);
    const nextVal = typeof newValOrFn === "function" ? newValOrFn(curMeta.val, curMeta.type) : newValOrFn;
    setVarValue(lhs, nextVal, scopes, false);
  };

  // Recursive AST block parser for C subset
  const parseCBlock = (src) => {
    const nodes = [];
    let pos = 0;

    const skipWs = () => {
      while (pos < src.length && /\s/.test(src[pos])) pos++;
    };

    const readNextNode = () => {
      skipWs();
      if (pos >= src.length) return null;

      if (src[pos] === ";") {
        pos++;
        return { type: "noop" };
      }

      if (src[pos] === "{") {
        const end = findBalanced(src, pos, "{", "}");
        if (end < 0) { pos = src.length; return null; }
        const inner = src.slice(pos + 1, end);
        pos = end + 1;
        return { type: "block", body: parseCBlock(inner) };
      }

      const rest = src.slice(pos);
      const matchKw = rest.match(/^(for|while|do|if|switch)\b/);
      if (matchKw) {
        const kw = matchKw[1];
        if (kw === "for" || kw === "while" || kw === "switch") {
          const openP = src.indexOf("(", pos + kw.length);
          if (openP >= 0 && /^\s*$/.test(src.slice(pos + kw.length, openP))) {
            const closeP = findBalanced(src, openP, "(", ")");
            if (closeP >= 0) {
              const header = src.slice(openP + 1, closeP);
              pos = closeP + 1;
              if (kw === "switch") {
                skipWs();
                const openB = src[pos] === "{" ? pos : -1;
                if (openB >= 0) {
                  const closeB = findBalanced(src, openB, "{", "}");
                  const rawBody = src.slice(openB + 1, closeB);
                  pos = closeB + 1;
                  return { type: "switch", expr: header.trim(), rawBody };
                }
              }
              const bodyNode = readNextNode();
              if (kw === "for") {
                const hParts = splitTopLevel(header, ";");
                return {
                  type: "for",
                  init: hParts[0] || "",
                  cond: hParts[1] || "1",
                  step: hParts[2] || "",
                  body: bodyNode
                };
              }
              return { type: "while", cond: header.trim(), body: bodyNode };
            }
          }
        } else if (kw === "do" && /[\s{]/.test(src[pos + 2] || "")) {
          pos += 2;
          const bodyNode = readNextNode();
          skipWs();
          let cond = "0";
          if (src.slice(pos).startsWith("while")) {
            const openP = src.indexOf("(", pos + 5);
            const closeP = openP >= 0 ? findBalanced(src, openP, "(", ")") : -1;
            if (closeP >= 0) {
              cond = src.slice(openP + 1, closeP).trim();
              pos = closeP + 1;
              skipWs();
              if (src[pos] === ";") pos++;
            }
          }
          return { type: "do", body: bodyNode, cond };
        } else if (kw === "if") {
          const openP = src.indexOf("(", pos + 2);
          if (openP >= 0 && /^\s*$/.test(src.slice(pos + 2, openP))) {
            const closeP = findBalanced(src, openP, "(", ")");
            if (closeP >= 0) {
              const cond = src.slice(openP + 1, closeP).trim();
              pos = closeP + 1;
              const thenBody = readNextNode();
              skipWs();
              let elseBody = null;
              if (/^else(?=\b|\s|\{)/.test(src.slice(pos))) {
                pos += 4;
                elseBody = readNextNode();
              }
              return { type: "if", cond, thenBody, elseBody };
            }
          }
        }
      }

      // Simple statement ending in ';'
      let inStr = false, inChar = false, bDepth = 0, pDepth = 0;
      const start = pos;
      while (pos < src.length) {
        const ch = src[pos];
        if (inStr) { if (ch === "\\") pos += 2; else { if (ch === '"') inStr = false; pos++; } continue; }
        if (inChar) { if (ch === "\\") pos += 2; else { if (ch === "'") inChar = false; pos++; } continue; }
        if (ch === '"') { inStr = true; pos++; continue; }
        if (ch === "'") { inChar = true; pos++; continue; }
        if (ch === "(") pDepth++;
        else if (ch === ")") pDepth--;
        else if (ch === "{") bDepth++;
        else if (ch === "}") {
          if (bDepth === 0) break;
          bDepth--;
        } else if (ch === ";" && bDepth === 0 && pDepth === 0) {
          const raw = src.slice(start, pos).trim();
          pos++;
          return { type: "stmt", raw };
        }
        pos++;
      }
      const rawTail = src.slice(start, pos).trim();
      return rawTail ? { type: "stmt", raw: rawTail } : null;
    };

    while (pos < src.length) {
      const node = readNextNode();
      if (!node) break;
      if (node.type !== "noop") nodes.push(node);
    }
    return nodes;
  };

  const execSimpleStmt = (rawStmt, scopes, declareInCurrentScope = false) => {
    const s = String(rawStmt || "").trim();
    if (!s) return "normal";
    if (s === "break") return "break";
    if (s === "continue") return "continue";
    if (/^return\b/.test(s)) return "return";

    // Handle multi-expression comma inside for-step like i++, j--
    if (!/^(?:const\s+)?(?:int|float|double|char|unsigned|long|short|printf|scanf|strcat|strcpy)\b/.test(s) && s.includes(",")) {
      const subExprs = splitTopLevel(s, ",");
      if (subExprs.length > 1) {
        for (const sub of subExprs) {
          const sig = execSimpleStmt(sub, scopes, declareInCurrentScope);
          if (sig !== "normal") return sig;
        }
        return "normal";
      }
    }

    // Variable & Array Declarations (with tracked C types in scope)
    const declM = s.match(/^(?:const\s+)?(?:(?:unsigned|signed|long|short)\s+)*(int|float|double|char|unsigned|long|short)\s+([\s\S]+)$/);
    if (declM) {
      const baseType = normalizeScalarType(declM[1]);
      const declarators = splitTopLevel(declM[2], ",");
      declarators.forEach(part => {
        const eqIdx = part.indexOf("=");
        const left = (eqIdx > -1 ? part.slice(0, eqIdx) : part).trim();
        const right = eqIdx > -1 ? part.slice(eqIdx + 1).trim() : "";

        // 2D array: name[rows][cols]
        const arr2M = left.match(/^([a-zA-Z_]\w*)\[\s*([^\]]*)\s*\]\[\s*([^\]]*)\s*\]$/);
        if (arr2M) {
          const rSize = Math.max(1, Math.trunc(Number(evalExpr(arr2M[2] || "0", scopes)) || 0) || 2);
          const cSize = Math.max(1, Math.trunc(Number(evalExpr(arr2M[3] || "0", scopes)) || 0) || 2);
          const mat = Array.from({ length: rSize }, () => Array(cSize).fill(0));
          if (right.startsWith("{") && right.endsWith("}")) {
            const rowItems = splitTopLevel(right.slice(1, -1), ",");
            rowItems.forEach((rowStr, rIdx) => {
              if (rIdx >= rSize) return;
              const cleanRow = rowStr.trim();
              if (cleanRow.startsWith("{") && cleanRow.endsWith("}")) {
                const cells = splitTopLevel(cleanRow.slice(1, -1), ",");
                cells.forEach((cellExpr, cIdx) => {
                  if (cIdx < cSize) mat[rIdx][cIdx] = coerceForType(evalExpr(cellExpr, scopes), baseType);
                });
              }
            });
          }
          setVarValue(arr2M[1], mat, scopes, declareInCurrentScope, "array", baseType);
          return;
        }

        // 1D array or char[] string: name[size]
        const arr1M = left.match(/^([a-zA-Z_]\w*)\[\s*([^\]]*)\s*\]$/);
        if (arr1M) {
          const varName = arr1M[1];
          if (baseType === "char") {
            const strM = right.match(/^"([\s\S]*)"$/);
            setVarValue(varName, strM ? unescapeCString(strM[1]) : "", scopes, declareInCurrentScope, "string");
          } else {
            const items = (right.startsWith("{") && right.endsWith("}"))
              ? splitTopLevel(right.slice(1, -1), ",").filter(Boolean).map(x => coerceForType(evalExpr(x, scopes), baseType))
              : [];
            const declLen = arr1M[2] ? (Math.trunc(Number(evalExpr(arr1M[2], scopes)) || 0) || items.length) : items.length;
            const arr = Array.from({ length: Math.max(declLen, items.length) }, (_, idx) => (idx < items.length ? items[idx] : 0));
            setVarValue(varName, arr, scopes, declareInCurrentScope, "array", baseType);
          }
          return;
        }

        // Scalar variable (coerces int via Math.trunc, keeps float/double precision)
        const scalarName = left.trim();
        if (!scalarName) return;
        let initVal = 0;
        if (right) {
          const ev = evalExpr(right, scopes);
          initVal = coerceForType(ev, baseType);
        }
        setVarValue(scalarName, initVal, scopes, declareInCurrentScope, baseType);
      });
      return "normal";
    }

    // <string.h> mutating statements: strcat(dest, src) & strcpy(dest, src)
    const strFnM = s.match(/^(strcat|strcpy)\s*\(([\s\S]*)\)$/);
    if (strFnM) {
      const args = splitTopLevel(strFnM[2], ",");
      if (args.length >= 2) {
        const destName = args[0].trim();
        const srcVal = String(evalExpr(args[1], scopes) ?? "");
        if (strFnM[1] === "strcpy") {
          setVarValue(destName, srcVal, scopes, false, "string");
        } else {
          const cur = getVarEntry(destName, scopes);
          setVarValue(destName, String(cur ? cur.val : "") + srcVal, scopes, false, "string");
        }
      }
      return "normal";
    }

    // scanf(...)
    const scanfM = s.match(/^scanf\s*\(\s*"([^"]*)"\s*,\s*([\s\S]+)\)$/);
    if (scanfM) {
      const fmt = scanfM[1];
      const specMatches = [...fmt.matchAll(/%\d*([a-zA-Z]+)/g)].map(x => x[1].toLowerCase());
      const targets = splitTopLevel(scanfM[2], ",").map(v => v.trim().replace(/^&/, ""));
      targets.forEach((target, idx) => {
        const spec = specMatches[idx] || "d";
        const tok = tokenCursor < tokens.length ? tokens[tokenCursor++] : (spec.includes("s") ? "" : "0");
        let parsedVal = tok;
        if (spec.includes("s")) parsedVal = String(tok);
        else if (spec.includes("c")) parsedVal = String(tok).charCodeAt(0) || 0;
        else {
          const num = Number(tok);
          parsedVal = Number.isNaN(num) ? 0 : num;
        }
        assignVariableTarget(target, parsedVal, scopes);
      });
      return "normal";
    }

    // printf(...)
    const printfM = s.match(/^printf\s*\(([\s\S]*)\)$/);
    if (printfM) {
      const args = splitTopLevel(printfM[1], ",");
      if (args.length > 0) {
        const fmtArg = args[0].trim();
        const fmtStrM = fmtArg.match(/^"([\s\S]*)"$/);
        const fmt = fmtStrM ? fmtStrM[1] : String(evalExpr(fmtArg, scopes) ?? "");
        const evalArgs = args.slice(1).map(a => evalExpr(a, scopes));
        output += formatPrintf(fmt, evalArgs);
      }
      return "normal";
    }

    // Pre/post increment or decrement: i++, ++i, i--, --i
    const incM = s.match(/^(?:(\+\+|--)\s*([a-zA-Z_]\w*(?:\[[^\]]+\]){0,2})|([a-zA-Z_]\w*(?:\[[^\]]+\]){0,2})\s*(\+\+|--))$/);
    if (incM) {
      const op = incM[1] || incM[4];
      const target = incM[2] || incM[3];
      const delta = op === "++" ? 1 : -1;
      assignVariableTarget(target, (cur) => (Number(cur) || 0) + delta, scopes);
      return "normal";
    }

    // Compound assignment & standard assignment: += -= *= /= %= =
    const assignM = s.match(/^([a-zA-Z_]\w*(?:\[[^\]]+\]){0,2})\s*(\+=|-=|\*=|\/=|%=|=)\s*([\s\S]+)$/);
    if (assignM) {
      const [, lhs, op, rhs] = assignM;
      const rTyped = evalExprTyped(rhs, scopes);
      if (op === "=") {
        assignVariableTarget(lhs, rTyped.val, scopes);
      } else {
        const nR = Number(rTyped.val) || 0;
        assignVariableTarget(lhs, (cur, lhsType) => {
          const nL = Number(cur) || 0;
          if (op === "+=") return nL + nR;
          if (op === "-=") return nL - nR;
          if (op === "*=") return nL * nR;
          if (op === "/=") {
            if (nR === 0) throw new Error("error: runtime error: division by zero");
            return (isIntegerType(lhsType) && isIntegerType(rTyped.type)) ? Math.trunc(nL / nR) : (nL / nR);
          }
          if (op === "%=") {
            if (Math.trunc(nR) === 0) throw new Error("error: runtime error: modulo by zero");
            return Math.trunc(nL) % Math.trunc(nR);
          }
          return nR;
        }, scopes);
      }
      return "normal";
    }

    return "normal";
  };

  const execSwitch = (exprRaw, rawBody, scopes) => {
    const targetVal = evalExpr(exprRaw, scopes);
    // Split rawBody into labeled sections cleanly at top brace level
    const stmts = parseCBlock(rawBody);
    const flatItems = [];
    const labelMap = [];
    let defaultIdx = -1;

    stmts.forEach(node => {
      if (node.type === "stmt" && /^(case\s+|default\s*:)/.test(node.raw)) {
        // Parse colon chains e.g. "case 1: printf(...)" that readNextNode stopped only at ';'
        let rem = node.raw;
        while (rem) {
          const caseM = rem.match(/^case\s+([^:]+):([\s\S]*)$/);
          const defM = rem.match(/^default\s*:([\s\S]*)$/);
          if (caseM) {
            labelMap.push({ val: evalExpr(caseM[1], scopes), idx: flatItems.length });
            rem = caseM[2].trim();
          } else if (defM) {
            defaultIdx = flatItems.length;
            rem = defM[1].trim();
          } else {
            flatItems.push({ type: "stmt", raw: rem });
            rem = "";
          }
        }
      } else {
        flatItems.push(node);
      }
    });

    const matchEntry = labelMap.find(l => l.val == targetVal);
    const startIdx = matchEntry ? matchEntry.idx : defaultIdx;
    if (startIdx < 0) return "normal";

    for (let i = startIdx; i < flatItems.length; i++) {
      const sig = execNode(flatItems[i], scopes);
      if (sig === "break") return "normal";
      if (sig === "return" || sig === "continue") return sig;
    }
    return "normal";
  };

  const execNodeList = (list, scopes) => {
    for (const node of list) {
      const sig = execNode(node, scopes);
      if (sig !== "normal") return sig;
    }
    return "normal";
  };

  function execNode(node, scopes) {
    if (!node) return "normal";
    tickStep();
    switch (node.type) {
      case "stmt":
        return execSimpleStmt(node.raw, scopes, true);
      case "block": {
        const innerScopes = [...scopes, {}];
        return execNodeList(node.body, innerScopes);
      }
      case "if": {
        const condVal = evalExpr(node.cond, scopes);
        if (condVal) return execNode(node.thenBody, scopes);
        if (node.elseBody) return execNode(node.elseBody, scopes);
        return "normal";
      }
      case "for": {
        const loopScopes = [...scopes, {}];
        if (node.init) execSimpleStmt(node.init, loopScopes, true);
        while (true) {
          tickStep();
          if (node.cond && !evalExpr(node.cond, loopScopes)) break;
          const sig = execNode(node.body, loopScopes);
          if (sig === "break") break;
          if (sig === "return") return "return";
          if (node.step) execSimpleStmt(node.step, loopScopes, false);
        }
        return "normal";
      }
      case "while": {
        while (evalExpr(node.cond, scopes)) {
          tickStep();
          const sig = execNode(node.body, scopes);
          if (sig === "break") break;
          if (sig === "return") return "return";
        }
        return "normal";
      }
      case "do": {
        do {
          tickStep();
          const sig = execNode(node.body, scopes);
          if (sig === "break") break;
          if (sig === "return") return "return";
        } while (evalExpr(node.cond, scopes));
        return "normal";
      }
      case "switch":
        return execSwitch(node.expr, node.rawBody, scopes);
      default:
        return "normal";
    }
  }

  // Locate main() body with balanced braces instead of greedy regex
  let body = noComments;
  const mainHdr = noComments.match(/\bmain\s*\([^)]*\)\s*\{/);
  if (mainHdr) {
    const braceStart = mainHdr.index + mainHdr[0].length - 1;
    const braceEnd = findBalanced(noComments, braceStart, "{", "}");
    if (braceEnd > braceStart) {
      body = noComments.slice(braceStart + 1, braceEnd);
    }
  }

  try {
    const ast = parseCBlock(body);
    execNodeList(ast, [{}]);
    return {
      ok: true,
      stdout: output || "(รันสำเร็จในโหมดจำลองออฟไลน์ — ไม่มีข้อความแสดงผล)",
      stderr: ""
    };
  } catch (err) {
    return {
      ok: false,
      stderr: err.message || String(err),
      stdout: output
    };
  }
}

async function compileWithWandbox(sourceCode, stdin) {
  let lastErr = null;

  for (let i = 0; i < WANDBOX_COMPILERS.length; i++) {
    const compiler = WANDBOX_COMPILERS[i];
    const hasFallback = i < WANDBOX_COMPILERS.length - 1;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;

    try {
      const response = await fetch(WANDBOX_COMPILE_URL, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        signal: controller ? controller.signal : undefined,
        body: JSON.stringify({
          compiler,
          code: sourceCode,
          stdin: stdin || "",
          options: "warning,c17",
          save: false
        })
      });

      if (!response.ok) {
        let errBody = "";
        try { errBody = await response.text(); } catch (e) {}
        const err = new Error(`HTTP_${response.status}${errBody ? `: ${errBody.slice(0, 120)}` : ""}`);
        if (hasFallback && (response.status === 400 || response.status === 404 || response.status === 500 || /compiler/i.test(errBody))) {
          lastErr = err;
          continue;
        }
        throw err;
      }

      const data = await response.json();
      const apiErrText = String((data && (data.error || data.compiler_error || data.compiler_message)) || "");
      if (hasFallback && ((data && data.error) || /compiler.*not found|invalid compiler|unknown compiler/i.test(apiErrText))) {
        lastErr = new Error(apiErrText || `COMPILER_UNAVAILABLE_${compiler}`);
        continue;
      }

      return { data, compiler };
    } catch (err) {
      lastErr = err;
      if (hasFallback && err && err.name !== "AbortError") {
        // Retry once with fallback compiler if primary compiler endpoint errored
        if (/HTTP_(400|404|500)|compiler/i.test(String(err.message || ""))) {
          continue;
        }
      }
      throw err;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  throw lastErr || new Error("WANDBOX_COMPILE_FAILED");
}

async function runLiveCPlayground() {
  const editor = document.getElementById("cPlaygroundEditor");
  const stdinEl = document.getElementById("cPlaygroundStdin");
  const outEl = document.getElementById("cPlaygroundOutput");
  const tipEl = document.getElementById("cPlaygroundErrorTip");
  const pillEl = document.getElementById("cPlaygroundStatusPill");
  const btnEl = document.getElementById("btnRunCPlayground");
  if (!editor || !outEl) return;

  const sourceCode = editor.value;
  const stdin = stdinEl ? stdinEl.value : "";
  if (!sourceCode.trim()) {
    showToast("กรุณาเขียนโค้ดภาษา C ก่อนกดรัน", "warning");
    return;
  }

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `${getSymbolIcon('clock', 14)} กำลังคอมไพล์...`;
  }
  if (pillEl) pillEl.innerText = "กำลังคอมไพล์ด้วย GCC Online...";
  if (tipEl) {
    tipEl.classList.add("hidden");
    tipEl.innerHTML = "";
  }
  outEl.classList.remove("is-error");
  outEl.textContent = "Compiling and executing main.c...";

  try {
    if (!navigator.onLine) throw new Error("OFFLINE_DEVICE");

    const { data } = await compileWithWandbox(sourceCode, stdin);
    const statusStr = (data && data.status !== undefined && data.status !== null) ? String(data.status) : "";
    const compilerErrRaw = String((data && (data.compiler_error || data.compiler_message)) || "").trim();
    const programOutRaw = (data && data.program_output !== undefined && data.program_output !== null) ? String(data.program_output) : "";
    const programMsgRaw = (data && data.program_message !== undefined && data.program_message !== null) ? String(data.program_message) : "";
    const programErrRaw = String((data && data.program_error) || "").trim();
    const signalStr = String((data && data.signal) || "").trim();

    const hasCompileError = Boolean(
      compilerErrRaw &&
      statusStr !== "0" &&
      (
        !programOutRaw ||
        /\b(error|fatal error|undefined reference to):?/i.test(compilerErrRaw)
      )
    );

    if (hasCompileError) {
      outEl.classList.add("is-error");
      outEl.textContent = compilerErrRaw;
      if (pillEl) pillEl.innerText = "Compile Error (GCC)";
      if (tipEl) {
        tipEl.innerHTML = explainCCompilerErrorThai(compilerErrRaw);
        tipEl.classList.remove("hidden");
      }
      playSfx('error');
      showToast("พบข้อผิดพลาดระหว่างคอมไพล์ — ดูคำแนะนำด้านล่าง Output", "warning");
      return;
    }

    if (statusStr === "0" && !signalStr) {
      const displayOut = programOutRaw
        ? (programErrRaw ? `${programOutRaw}\n[stderr]\n${programErrRaw}` : programOutRaw)
        : (programMsgRaw || "(Program finished with exit code 0 and empty output)");
      outEl.classList.remove("is-error");
      outEl.textContent = displayOut;
      if (pillEl) pillEl.innerText = "Compiled & Executed (GCC Online)";
      playSfx('success');
      showToast("คอมไพล์และรันโค้ดภาษา C สำเร็จ!", "success");
      return;
    }

    // Runtime Error (non-zero status or signal such as Segmentation fault)
    const runtimeParts = [];
    if (programOutRaw) runtimeParts.push(programOutRaw);
    if (programErrRaw) runtimeParts.push(`[stderr]\n${programErrRaw}`);
    else if (!programOutRaw && programMsgRaw) runtimeParts.push(programMsgRaw);
    if (signalStr) runtimeParts.push(`[signal] ${signalStr}`);
    const runtimeText = runtimeParts.join("\n").trim() || `Runtime Error (exit status ${statusStr || "unknown"})`;

    outEl.classList.add("is-error");
    outEl.textContent = runtimeText;
    if (pillEl) pillEl.innerText = signalStr ? `Runtime Error (${signalStr})` : `Runtime Error (Exit ${statusStr || "?"})`;
    playSfx('error');
    showToast("พบข้อผิดพลาดขณะรันโปรแกรม (Runtime Error)", "warning");
  } catch (err) {
    // Graceful Offline Fallback Simulator
    const sim = runOfflineCSimulator(sourceCode, stdin);
    if (pillEl) pillEl.innerText = "โหมดจำลองในเครื่อง (Offline)";
    if (!sim.ok) {
      outEl.classList.add("is-error");
      outEl.textContent = sim.stderr;
      if (tipEl) {
        tipEl.innerHTML = explainCCompilerErrorThai(sim.stderr);
        tipEl.classList.remove("hidden");
      }
      playSfx('error');
      showToast("ตรวจพบข้อผิดพลาดในโค้ด (โหมดจำลอง)", "warning");
    } else {
      outEl.classList.remove("is-error");
      outEl.textContent = sim.stdout;
      playSfx('pop');
      showToast("รันสำเร็จในโหมดจำลองในเครื่อง", "info");
    }
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = `${getSymbolIcon('play', 14)} คอมไพล์ &amp; รันโค้ด (Run C)`;
    }
    if (window.innerWidth <= 767 && outEl && typeof outEl.scrollIntoView === "function") {
      setTimeout(() => {
        outEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    }
  }
}
