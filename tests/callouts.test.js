// Step callouts: link a step to another; the number follows the step when steps move.
const { ok, run, openApp, fs } = require("./lib");
const { devices } = require("playwright");
const { execFileSync } = require("child_process");
const os = require("os"), path = require("path");
run("callouts", async b => {
  const { p, errs } = await openApp(b, devices["iPad Pro 11 landscape"]);
  await p.evaluate(() => { D = blankDoc(); D.tasks = []; for (let k = 0; k < 10; k++) { const t = blankTask("4 Picture Landscape"); t.caption = "Step text " + (k + 1); D.tasks.push(t); } t = null; render(); });
  ok(await p.evaluate(() => new Set(D.tasks.map(t => t.uid)).size === 10), "Every step gets its own permanent id");
  await p.locator('[data-link="2"]').tap(); await p.waitForSelector(".lklist");
  ok(!(await p.isVisible("#lkNote")), "The 'own wording' box stays hidden until you pick My own wording");
  await p.selectOption("#lkKind", "fail"); await p.fill("#lkFind", "9"); 
  ok(await p.locator(".lkrow:not([hidden])").count() === 1, "Finding by step number narrows the list");
  await p.locator('.lkrow[data-j="8"]').tap();
  ok(/will show: ↪ If it fails, go to Step 9/.test(await p.textContent("#lkPrev")), "Dialog previews the callout wording");
  await p.locator("#dlg [data-ok]").tap(); await p.waitForTimeout(150);
  ok(/If it fails, go to Step 9/.test(await p.textContent('.scard[data-row="2"] .calls')), "Step 3 shows the callout");
  ok(/Called out from\s*step 3/.test(await p.textContent('.scard[data-row="8"] .calls')), "Step 9 shows it's called out from step 3");
  // custom wording, drawing
  await p.locator('[data-link="2"]').tap(); await p.waitForSelector(".lklist"); await p.selectOption("#lkKind", "custom"); await p.waitForSelector("#lkNote", { state: "visible" }); await p.fill("#lkNote", "If pressure drops, go to");
  await p.locator('.lkrow[data-j="9"]').tap(); await p.locator("#dlg [data-ok]").tap(); await p.waitForTimeout(100);
  ok(/If pressure drops, go to Step 10/.test(await p.textContent('.scard[data-row="2"] .calls')), "Own wording works");
  // move the target: insert two steps above and move things around
  await p.evaluate(() => { D.tasks.splice(0, 0, blankTask(), blankTask()); const [m] = D.tasks.splice(10, 1); D.tasks.splice(6, 0, m); render(); });
  const now = await p.evaluate(() => { const i = D.tasks.findIndex(t => t.caption === "Step text 3"); return [i, D.tasks[i].callouts.map(c => calloutText(c))]; });
  ok(now[0] === 4 && now[1][0] === "If it fails, go to Step 7" && now[1][1] === "If pressure drops, go to Step 12", "Numbers follow the steps when they move " + JSON.stringify(now));
  await p.locator('.scard[data-row="4"] .callout .cgo').first().tap(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => sel.has(6) && sel.size === 1), "Tapping a callout jumps to that step");
  ok(await p.evaluate(() => { const d = parseSoe(new TextDecoder("iso-8859-1").decode(serializeSoe(D))); D = d; render(); const i = D.tasks.findIndex(t => t.caption === "Step text 3"); return calloutText(D.tasks[i].callouts[0]) === "If it fails, go to Step 7"; }), ".soe keeps the links");
  // PDF
  const pdf = await p.evaluate(async () => { D.tasks.forEach(t => t.pics_per_page = "4 Picture Landscape"); const u = await buildInstructions(D, "t.pdf"); const a = new Uint8Array(u instanceof Blob ? await u.arrayBuffer() : u); let s = ""; for (const c of a) s += String.fromCharCode(c); return btoa(s); });
  const f = path.join(os.tmpdir(), "co.pdf"); const buf = Buffer.from(pdf, "base64"); fs.writeFileSync(f, buf);
  const txt = execFileSync("pdftotext", ["-layout", f, "-"]).toString();
  ok(/» If it fails, go to Step 7/.test(txt) && /» If pressure drops, go to Step 12/.test(txt), "PDF shows the callouts");
  const s = buf.toString("latin1");
  ok((s.match(/\/Subtype \/Link/g) || []).length === 2 && /\/Dest \[\d+ 0 R \/Fit\]/.test(s), "PDF callouts are tappable links to the step's page");
  // delete the target: callout says so
  await p.evaluate(() => { const i = D.tasks.findIndex(t => t.caption === "Step text 9"); D.tasks.splice(i, 1); render(); });
  ok(await p.locator(".callout.broken").count() === 1, "Deleting the linked step marks the callout instead of pointing at the wrong step");
  await p.locator(".callout.broken .cx").tap(); await p.waitForTimeout(100);
  ok(await p.locator(".callout.broken").count() === 0, "× removes a callout");
  // duplicate a linked-to step: links stay with the original
  await p.evaluate(() => { const i = D.tasks.findIndex(t => t.caption === "Step text 10"); sel = new Set([i]); render(); });
  await p.locator('#stepbar [data-act="dup"]').tap(); await p.waitForTimeout(100);
  ok(await p.evaluate(() => new Set(D.tasks.map(t => t.uid)).size === D.tasks.length), "Duplicated steps get new ids (links stay with the original)");
  // reformat keeps ids; a bundle takes over callouts to the steps it merged
  await p.evaluate(() => { D = blankDoc(); D.tasks = []; for (let k = 0; k < 5; k++) { const t = blankTask(); t.caption = "S" + (k + 1); D.tasks.push(t); } ensureUids();
    D.tasks[0].callouts = [{ to: D.tasks[4].uid, kind: "drawing", note: "" }, { to: D.tasks[3].uid, kind: "see", note: "" }]; render();
    reviewPaste(parseSteps("1. [Work Content] {1} S1 new\n2. [Work Content] {2} S2\n3. [Work Content] {3} S3\n4. [Work Content] {4,5} S4 and S5")); });
  await p.waitForSelector(".revlist"); await p.click("#dlg [data-apply]"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => D.tasks.length === 4 && D.tasks[0].callouts.map(c => calloutText(c)).join("|") === "Reference drawing: Step 4|See Step 4"), "After Reformat, callouts still point at the right (bundled) step");
  // ---- Copilot: links travel as [Link: ... Step {N}] ----
  await p.evaluate(() => { D = blankDoc(); D.tasks = []; for (let k = 0; k < 6; k++) { const t = blankTask(); t.caption = "S" + (k + 1); D.tasks.push(t); } ensureUids();
    D.tasks[1].callouts = [{ to: D.tasks[5].uid, kind: "fail", note: "" }, { to: D.tasks[4].uid, kind: "see", note: "If pressure drops, go to" }]; render(); });
  const txt2 = await p.evaluate(() => stepsText());
  ok(/2\. \[Work Content\] S2 \[Link: If it fails, go to Step \{6\}\] \[Link: If pressure drops, go to Step \{5\}\]/.test(txt2), "Copied steps carry link tags with the original step number in braces");
  ok(await p.evaluate(() => /MY original step number; do not renumber it/.test(vwiSourceText())), "Reformat request tells Copilot how to keep links");
  ok(await p.evaluate(() => { const r = parseSteps("1. [Work Content] A [Link: To diagnose, see Step {6}] [Code: ABYC H-24]\n2. [Check] B [link: Reference drawing: step 3]"); const a = r.steps[0], b = r.steps[1];
    return r.hasLinks && a.caption === "A" && a.code === "ABYC H-24" && a.links[0].kind === "diag" && a.links[0].orig && a.links[0].n === 6 && b.links[0].kind === "drawing" && !b.links[0].orig && b.links[0].n === 3; }), "Paste reads link tags (with or without braces) next to code tags");
  // Copilot bundles 1+2, renumbers, keeps {6} and {5}, and adds a new link from new step 4 to new step 1
  await p.evaluate(() => reviewPaste(parseSteps("1. [Work Content] {1,2} S1 and S2 [Link: If it fails, go to Step {6}] [Link: If pressure drops, go to Step {5}]\n2. [Work Content] {3} S3\n3. [Work Content] {4} S4\n4. [Verify] {5} S5 [Link: Go to Step 1]\n5. [Work Content] {6} S6")));
  await p.waitForSelector(".revlist");
  const rv = await p.textContent(".revlist");
  ok(/If it fails, go to Step 5 · S6/.test(rv) && /If pressure drops, go to Step 4 · S5/.test(rv) && /Go to Step 1 · S1 and S2/.test(rv), "Review shows each link with the step number it will have after Apply");
  await p.click("#dlg [data-apply]"); await p.waitForTimeout(200);
  const res = await p.evaluate(() => D.tasks.map(t => (t.callouts || []).map(c => calloutText(c)).join("|")));
  ok(JSON.stringify(res) === JSON.stringify(["If it fails, go to Step 5|If pressure drops, go to Step 4", "", "", "Go to Step 1", ""]), "After Apply the links point at the right steps " + JSON.stringify(res));
  // Copilot dropped all link tags: steps keep their links
  await p.evaluate(() => reviewPaste(parseSteps("1. [Work Content] {1} X1\n2. [Work Content] {2} X2\n3. [Work Content] {3} X3\n4. [Verify] {4} X4\n5. [Work Content] {5} X5")));
  await p.waitForSelector(".revlist"); await p.click("#dlg [data-apply]"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => calloutText(D.tasks[0].callouts[0]) === "If it fails, go to Step 5" && calloutText(D.tasks[3].callouts[0]) === "Go to Step 1"), "If Copilot leaves out every link tag, steps keep their links");
  // Add to bottom: {N} = existing step, bare N = pasted step
  await p.evaluate(() => copilotDo("paste")); await p.waitForSelector("#pasteBox");
  await p.fill("#pasteBox", "1. [Check] Leak check [Link: If it fails, go to Step 2] [Link: Reference drawing: Step {3}]\n2. [Work Content] Find the leak");
  await p.click('#dlg [data-a="append"]'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => D.tasks.length === 7 && D.tasks[5].callouts.map(c => calloutText(c)).join("|") === "If it fails, go to Step 7|Reference drawing: Step 3"), "Add to bottom links to new and existing steps");
  ok(!errs.length, "No console errors " + JSON.stringify(errs));
});
