
(function(){
"use strict";

var CARDS = [
  ["Suspecți", ["Domnișoara Scarlett","Colonelul Mustard","Doamna White","Preotul Green","Doamna Peacock","Profesorul Plum"]],
  ["Arme", ["Pumnal","Candelabru","Revolver","Frânghie","Țeavă de plumb","Cheie franceză"]],
  ["Camere", ["Bucătărie","Sala de bal","Verandă","Sala de mese","Sala de biliard","Bibliotecă","Hol","Salon","Birou"]]
];

var KEY = "cluedo-notes.v1";
var MIN_P = 2, MAX_P = 6;
var rows = [], state = { names: [], cells: {} };

(function indexCards(){
  var i = 0;
  CARDS.forEach(function(g){
    g[1].forEach(function(name){ rows.push({ group: g[0], name: name, first: false, i: i++ }); });
    rows[rows.length - 1].last = true;
  });
  rows[0].first = true;
})();

function load(){
  try {
    var raw = localStorage.getItem(KEY);
    if(!raw) return;
    var s = JSON.parse(raw);
    if(s && Array.isArray(s.names) && s.cells && typeof s.cells === "object"){
      state.names = s.names.slice(0, MAX_P).map(function(n){ return String(n).slice(0, 18); });
      while(state.names.length < MIN_P) state.names.push("");
      state.cells = s.cells;
    }
  } catch(e) { /* corrupt storage: start clean */ }
}
function save(){
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e) {}
}
function name(i){ return state.names[i] || ("Jucător " + (i + 1)); }
function val(r, p){ return state.cells[r + ":" + p] || 0; }

function hasYes(r){
  for(var p = 0; p < state.names.length; p++) if(val(r, p) === 1) return p;
  return -1;
}
function isDead(r){
  for(var p = 0; p < state.names.length; p++) if(val(r, p) !== 2) return false;
  return true;
}

function build(){
  while(state.names.length < MIN_P) state.names.push("");
  var head = document.getElementById("head");
  head.innerHTML = "";
  var th = document.createElement("th");
  th.className = "cards"; th.scope = "col"; th.textContent = "Cartea";
  head.appendChild(th);
  state.names.forEach(function(n, p){
    var c = document.createElement("th");
    var inp = document.createElement("input");
    inp.type = "text";
    inp.value = n;
    inp.placeholder = "J" + (p + 1);
    inp.maxLength = 18;
    inp.setAttribute("aria-label", "Numele jucătorului " + (p + 1));
    inp.addEventListener("input", function(){
      state.names[p] = inp.value;
      save();
      paint();
    });
    c.appendChild(inp);
    head.appendChild(c);
  });

  var body = document.getElementById("body");
  body.innerHTML = "";
  rows.forEach(function(row){
    if(row.first){
      var g = document.createElement("tr");
      g.className = "group";
      var gth = document.createElement("th");
      gth.colSpan = state.names.length + 1;
      gth.scope = "colgroup";
      gth.textContent = row.group;
      g.appendChild(gth);
      body.appendChild(g);
    }
    var tr = document.createElement("tr");
    tr.dataset.row = row.i;
    var rh = document.createElement("th");
    rh.scope = "row";
    rh.textContent = row.name;
    tr.appendChild(rh);
    state.names.forEach(function(_, p){
      var td = document.createElement("td");
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.p = p;
      b.addEventListener("click", function(){
        var k = row.i + ":" + p;
        var v = (state.cells[k] || 0);
        v = v === 0 ? 1 : v === 1 ? 2 : 0;
        if(v === 0) delete state.cells[k]; else state.cells[k] = v;
        save(); paint();
      });
      td.appendChild(b);
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  addPlayerButton();
  paint();
}

function paint(){
  var dead = {};
  rows.forEach(function(row){ dead[row.i] = isDead(row.i); });
  var trs = document.getElementById("body").querySelectorAll("tr[data-row]");
  for(var t = 0; t < trs.length; t++){
    var tr = trs[t], r = +tr.dataset.row, owner = hasYes(r);
    tr.classList.toggle("dead", dead[r] && owner < 0);
    var btns = tr.querySelectorAll("td button");
    for(var b = 0; b < btns.length; b++){
      var btn = btns[b], p = +btn.dataset.p, v = val(r, p);
      var auto = (v === 0 && owner >= 0 && owner !== p) || (v === 0 && dead[r]);
      btn.className = v === 1 ? "yes" : v === 2 ? "no" : auto ? "auto" : "";
      var label = rowName(r) + ", " + name(p) + ": " +
        (v === 1 ? "are cartea" : v === 2 ? "nu are cartea" : auto ? "dedus: nu are" : "necunoscut");
      btn.setAttribute("aria-label", label);
    }
  }
}
function rowName(r){ for(var i = 0; i < rows.length; i++) if(rows[i].i === r) return rows[i].name; return ""; }

function addPlayerButton(){
  var head = document.getElementById("head");
  var c = document.createElement("th");
  c.style.whiteSpace = "nowrap";
  if(state.names.length < MAX_P){
    var add = document.createElement("button");
    add.type = "button"; add.textContent = "+";
    add.title = "Adaugă jucător";
    add.setAttribute("aria-label", "Adaugă jucător");
    add.addEventListener("click", function(){
      state.names.push(""); save(); build();
    });
    c.appendChild(add);
  }
  if(state.names.length > MIN_P){
    var del = document.createElement("button");
    del.type = "button"; del.textContent = "−";
    del.title = "Scoate ultimul jucător";
    del.setAttribute("aria-label", "Scoate ultimul jucător");
    del.addEventListener("click", function(){
      var gone = state.names.length - 1;
      state.names.pop();
      Object.keys(state.cells).forEach(function(k){
        if(k.split(":")[1] === String(gone)) delete state.cells[k];
      });
      save(); build();
    });
    del.style.marginLeft = ".2rem";
    c.appendChild(del);
  }
  head.appendChild(c);
}

document.getElementById("reset").addEventListener("click", function(){
  if(!confirm("Ștergi toate notele și numele jucătorilor?")) return;
  state = { names: state.names.map(function(){ return ""; }), cells: {} };
  save(); build();
});

load();
build();
})();
