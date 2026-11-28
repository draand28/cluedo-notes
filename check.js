// Throwaway check for cluedo-notes/index.html. Not part of the project.
const fs = require("fs");
const { parseHTML } = require("linkedom");

const html = fs.readFileSync(process.argv[2], "utf8");
const store = {};
const { window, document } = parseHTML(html);
window.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
};
window.confirm = () => true;

const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const run = new Function("window", "document", "localStorage", "confirm", code);
run(window, document, window.localStorage, window.confirm);

const assert = (c, m) => { if (!c) { console.error("FAIL: " + m); process.exitCode = 1; } };
const cells = (row) => [...document.querySelectorAll(`#body tr[data-row="${row}"] td button`)];
const stateOf = (row) => cells(row).map((b) => b.className || "-");
const saved = () => JSON.parse(store["cluedo-notes.v1"] || "{}");
const players = () => document.querySelectorAll("#head input").length;

assert(players() === 3, "default players = 3");
assert(document.querySelectorAll("#body tr[data-row]").length === 21, "21 card rows");
assert(document.querySelectorAll("#body tr.group").length === 3, "3 group bars");
assert(stateOf(0).join() === "-,-,-", "starts empty");

cells(0)[0].click();
assert(stateOf(0)[0] === "yes", "first click marks 'has'");
assert(stateOf(0)[1] === "auto", "one 'has' auto-eliminates other players");
cells(0)[0].click();
assert(stateOf(0)[0] === "no", "second click marks 'no'");
cells(0)[0].click();
assert(stateOf(0)[0] === "-", "third click clears");

cells(5).forEach((b) => { b.click(); b.click(); });
assert(document.querySelector('#body tr[data-row="5"]').classList.contains("dead"), "dead row when everyone says no");
assert(Object.keys(saved().cells).length === 3, "state saved to localStorage");

const nameInput = document.querySelector("#head input");
nameInput.value = "Ana";
nameInput.dispatchEvent(new window.Event("input"));
assert(saved().names[0] === "Ana", "player name saved");

document.querySelector("#plus").click();
assert(players() === 4, "add player works");
assert(cells(0).length === 4, "cells follow player count");
assert(document.querySelector("#plus").disabled === false, "add stays enabled below max");

cells(1)[3].click();
document.querySelector("#minus").click();
assert(players() === 3, "remove player works");
assert(!("1:3" in saved().cells), "removed player's marks dropped");

const again = saved();
assert(again.names[0] === "Ana", "reload restores names");

document.querySelector("#reset").click();
assert(Object.keys(saved().cells).length === 0, "reset clears marks");
assert(saved().names[0] === "", "reset clears names");

if (!process.exitCode) console.log("ALL CHECKS PASSED");
