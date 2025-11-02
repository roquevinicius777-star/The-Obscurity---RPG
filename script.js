// === ANIMAÇÃO DE NÉVOA E PARTÍCULAS ===
const canvas = document.getElementById('backgroundCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createParticles() {
  particles = [];
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      alpha: Math.random() * 0.5 + 0.3
    });
  }
}
createParticles();

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(50, 0, 100, 0.05)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(120, 0, 255, ${p.alpha})`;
    ctx.fill();
    p.x += p.speedX;
    p.y += p.speedY;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();

// === FICHA ===
const pericias = [
  ["Atletismo", "FOR"], ["CAC", "FOR"], ["CAP", "FOR"],
  ["Acrobacia", "DES"], ["CAD", "DES"], ["CAL", "DES"], ["Furtividade", "DES"],
  ["Prestidigitação", "DES"], ["Montaria", "DES"], ["Reflexo", "DES"],
  ["Res. Física", "CON"], ["Engenharia", "INT"], ["História", "INT"], ["Medicina", "INT"],
  ["Investigação", "INT"], ["Percepção", "INT"], ["Sobrevivência", "INT"],
  ["Adestramento", "INT"], ["Navegação", "INT"], ["Arcanismo", "INT"], ["Orientação", "INT"],
  ["Conjuração", "SAB"], ["Controle de Mana", "SAB"], ["Res. Mental", "SAB"],
  ["Persuasão", "CAR"], ["Intimidação", "CAR"], ["Enganação", "CAR"]
];

function gerarPericias() {
  const container = document.getElementById("periciasContainer");
  container.innerHTML = "";
  pericias.forEach(([nome, atributo]) => {
    const div = document.createElement("div");
    div.className = "pericia";
    div.innerHTML = `
      <label>${nome} (${atributo}):</label>
      <input type="number" id="bonus_${nome}" placeholder="Bônus">
      <button onclick="rolarPericia('${nome}','${atributo}')">🎲</button>
    `;
    container.appendChild(div);
  });
}
gerarPericias();

// === MODIFICADORES ===
function getMod(valor) {
  if (valor <= 1) return -5;
  if (valor <= 3) return -4;
  if (valor <= 5) return -3;
  if (valor <= 7) return -2;
  if (valor <= 9) return -1;
  if (valor <= 11) return 0;
  if (valor <= 13) return 1;
  if (valor <= 15) return 2;
  if (valor <= 17) return 3;
  if (valor <= 19) return 4;
  if (valor <= 21) return 5;
  if (valor <= 23) return 6;
  return Math.floor((valor - 10) / 2);
}

function atualizarMods() {
  ["for","des","con","int","sab","car"].forEach(attr => {
    const val = parseInt(document.getElementById(attr).value) || 0;
    const mod = getMod(val);
    document.getElementById(attr+"Mod").textContent = `(Mod: ${mod >= 0 ? "+"+mod : mod})`;
  });
}

// === ROLAGENS ===
function rolarPericia(nome, atributo) {
  const bonus = parseInt(document.getElementById(`bonus_${nome}`).value) || 0;
  const valorAtributo = parseInt(document.getElementById(atributo.toLowerCase()).value) || 0;
  const mod = getMod(valorAtributo);
  const d20 = Math.floor(Math.random() * 20) + 1;
  const total = d20 + bonus + mod;
  logar(`Rolagem ${nome}: 1d20(${d20}) + Bônus(${bonus}) + ${atributo}(${mod}) = <strong>${total}</strong>`);
}

function rolarCustom() {
  const expr = document.getElementById("diceInput").value.trim();
  const match = expr.match(/(\d*)d(\d+)([+\-]\d+)?/);
  if (!match) return alert("Use formato ex: 1d20+3");
  const qtd = parseInt(match[1]) || 1;
  const faces = parseInt(match[2]);
  const mod = parseInt(match[3]) || 0;
  let total = 0, rolls = [];
  for (let i = 0; i < qtd; i++) {
    let r = Math.floor(Math.random() * faces) + 1;
    rolls.push(r);
    total += r;
  }
  total += mod;
  logar(`Rolagem ${expr}: [${rolls.join(", ")}] + ${mod} = <strong>${total}</strong>`);
}

function rolarRapido(faces) {
  const r = Math.floor(Math.random() * faces) + 1;
  logar(`Rolagem rápida d${faces}: <strong>${r}</strong>`);
}

function logar(msg) {
  const log = document.getElementById("diceLog");
  const div = document.createElement("div");
  div.innerHTML = msg;
  div.className = "log-entry";
  log.prepend(div);
}

// === SALVAR E CARREGAR ===
function salvarFicha() {
  const dados = {};
  document.querySelectorAll("input, textarea").forEach(el => dados[el.id] = el.value);
  localStorage.setItem("fichaObscurity", JSON.stringify(dados));
  alert("Ficha salva!");
}

function carregarFicha() {
  const dados = JSON.parse(localStorage.getItem("fichaObscurity"));
  if (!dados) return alert("Nenhum dado salvo.");
  for (const [id, valor] of Object.entries(dados)) {
    const el = document.getElementById(id);
    if (el) el.value = valor;
  }
  atualizarMods();
  alert("Ficha carregada!");
}

function limparFicha() {
  if (confirm("Limpar todos os dados?")) {
    localStorage.removeItem("fichaObscurity");
    document.querySelectorAll("input, textarea").forEach(el => el.value = "");
    document.getElementById("diceLog").innerHTML = "";
  }
}
