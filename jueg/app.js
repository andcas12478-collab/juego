// app.js

// ==== THREE.JS BACKGROUND ====
const canvasContainer = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
canvasContainer.appendChild(renderer.domElement);

const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 700;
const posArray = new Float32Array(particlesCount * 3);
for(let i=0; i<particlesCount*3; i++){
    posArray[i] = (Math.random() - 0.5) * 12;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const material = new THREE.PointsMaterial({ size: 0.02, color: 0x00f3ff });
const particlesMesh = new THREE.Points(particlesGeometry, material);
scene.add(particlesMesh);

const wireframeGeometry = new THREE.IcosahedronGeometry(2, 1);
const wireframeMaterial = new THREE.MeshBasicMaterial({ color: 0xb026ff, wireframe: true, transparent: true, opacity: 0.15 });
const wireframeMesh = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
scene.add(wireframeMesh);

camera.position.z = 3;

function animateBg() {
    requestAnimationFrame(animateBg);
    particlesMesh.rotation.y += 0.001;
    particlesMesh.rotation.x += 0.0005;
    wireframeMesh.rotation.y -= 0.002;
    renderer.render(scene, camera);
}
animateBg();

window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

// ==== GLOBAL UI SYSTEM ====
const uiLayer = document.getElementById('ui-layer');
const gameUi = document.getElementById('game-ui');
const btnMenu = document.getElementById('btn-menu');
const alertBox = document.getElementById('system-alert');

function showAlert(msg) {
    alertBox.textContent = msg;
    alertBox.classList.remove('hidden');
    setTimeout(() => alertBox.classList.add('hidden'), 3500);
}

document.querySelectorAll('.holo-panel').forEach(panel => {
    panel.addEventListener('click', () => {
        const level = panel.getAttribute('data-level');
        uiLayer.classList.add('hidden');
        gameUi.classList.remove('hidden');
        
        // Ocultar todos los puzzles
        document.getElementById('p1-container').classList.add('hidden');
        document.getElementById('p2-container').classList.add('hidden');
        document.getElementById('p3-container').classList.add('hidden');
        document.getElementById('p4-container').classList.add('hidden');
        
        // Mostrar el seleccionado e inicializarlo
        document.getElementById('p' + level + '-container').classList.remove('hidden');
        if(level === '1') initP1();
        if(level === '2') initP2();
        if(level === '3') initP3();
        if(level === '4') initP4();
    });
});

btnMenu.addEventListener('click', () => {
    gameUi.classList.add('hidden');
    uiLayer.classList.remove('hidden');
});


// ==== PUZZLE 1: 15-SLIDER (El Peso del Ego) ====
let p1Grid = [];
const p1Board = document.getElementById('p1-board');

function initP1() {
    p1Grid = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,null];
    // Shuffle the pieces dynamically but keeping it solvable
    for(let i=0; i<150; i++) {
        const emptyIdx = p1Grid.indexOf(null);
        let moves = [];
        if(emptyIdx % 4 !== 0) moves.push(emptyIdx - 1);
        if((emptyIdx + 1) % 4 !== 0) moves.push(emptyIdx + 1);
        if(emptyIdx >= 4) moves.push(emptyIdx - 4);
        if(emptyIdx <= 11) moves.push(emptyIdx + 4);
        const swapIdx = moves[Math.floor(Math.random() * moves.length)];
        [p1Grid[emptyIdx], p1Grid[swapIdx]] = [p1Grid[swapIdx], p1Grid[emptyIdx]];
    }
    renderP1();
}

function renderP1() {
    p1Board.innerHTML = '';
    p1Grid.forEach((val, idx) => {
        const div = document.createElement('div');
        div.className = val === null ? 'p1-tile empty' : 'p1-tile';
        if(val !== null) div.textContent = val;
        div.onclick = () => moveP1(idx);
        p1Board.appendChild(div);
    });
    checkP1Win();
}

function moveP1(idx) {
    const emptyIdx = p1Grid.indexOf(null);
    const validMoves = [emptyIdx - 1, emptyIdx + 1, emptyIdx - 4, emptyIdx + 4];
    
    // Limits
    if(emptyIdx % 4 === 0 && idx === emptyIdx - 1) return;
    if((emptyIdx + 1) % 4 === 0 && idx === emptyIdx + 1) return;
    
    if(validMoves.includes(idx)) {
        [p1Grid[emptyIdx], p1Grid[idx]] = [p1Grid[idx], p1Grid[emptyIdx]];
        renderP1();
    }
}

function checkP1Win() {
    let win = true;
    for(let i=0; i<14; i++) {
        if(p1Grid[i] !== i+1) win = false;
    }
    if(win && p1Grid[15] === null) showAlert("¡SISTEMA MENTAL RESTAURADO! BARRERAS ORDENADAS.");
}


// ==== PUZZLE 2: MASTERMIND (Decodificador Lógico) ====
let p2Secret = [];
let p2Attempts = 0;
let p2SelectedColor = '';
const p2ColorsMap = { '0': '#ff3366', '1': '#00f3ff', '2': '#b026ff', '3': '#00ff55', '4': '#ffff00', '5': '#ffaa00' };
let p2CurrentRow = [null, null, null, null];

function initP2() {
    p2Secret = [];
    for(let i=0; i<4; i++) p2Secret.push(Math.floor(Math.random() * 6).toString());
    p2Attempts = 0;
    p2CurrentRow = [null, null, null, null];
    document.getElementById('p2-history').innerHTML = '';
    clearP2Input();
    document.querySelectorAll('.p2-color-picker').forEach(picker => picker.classList.remove('selected'));
    p2SelectedColor = '';
}

document.querySelectorAll('.p2-color-picker').forEach(el => {
    el.addEventListener('click', () => {
        document.querySelectorAll('.p2-color-picker').forEach(picker => picker.classList.remove('selected'));
        el.classList.add('selected');
        p2SelectedColor = el.getAttribute('data-col');
    });
});

document.querySelectorAll('.p2-hole.current').forEach(hole => {
    hole.addEventListener('click', () => {
        const idx = hole.getAttribute('data-idx');
        if(p2SelectedColor !== '') {
            p2CurrentRow[idx] = p2SelectedColor;
            hole.style.background = p2ColorsMap[p2SelectedColor];
        }
    });
});

document.getElementById('btn-p2-submit').addEventListener('click', () => {
    if(p2CurrentRow.includes(null)) {
        showAlert("¡COMPLETA LA SECUENCIA DE 4 COLORES PRIMERO!");
        return;
    }
    
    // Calculate 
    let blackPegs = 0;
    let whitePegs = 0;
    let secretCopy = [...p2Secret];
    let guessCopy = [...p2CurrentRow];
    
    for(let i=0; i<4; i++) {
        if(guessCopy[i] === secretCopy[i]) {
            blackPegs++;
            guessCopy[i] = 'used';
            secretCopy[i] = 'used';
        }
    }
    for(let i=0; i<4; i++) {
        if(guessCopy[i] !== 'used') {
            let idx = secretCopy.indexOf(guessCopy[i]);
            if(idx !== -1) {
                whitePegs++;
                secretCopy[idx] = 'used';
            }
        }
    }
    
    // Build history UI
    const histDiv = document.createElement('div');
    histDiv.className = 'p2-row';
    
    p2CurrentRow.forEach(col => {
        const h = document.createElement('div');
        h.className = 'p2-hole';
        h.style.background = p2ColorsMap[col];
        h.style.cursor = 'default';
        histDiv.appendChild(h);
    });
    
    const pegsDiv = document.createElement('div');
    pegsDiv.className = 'p2-pegs';
    for(let i=0; i<blackPegs; i++) { const p = document.createElement('div'); p.className = 'p2-peg black'; pegsDiv.appendChild(p); }
    for(let i=0; i<whitePegs; i++) { const p = document.createElement('div'); p.className = 'p2-peg white'; pegsDiv.appendChild(p); }
    histDiv.appendChild(pegsDiv);
    
    document.getElementById('p2-history').appendChild(histDiv);
    
    p2Attempts++;
    document.getElementById('p2-history').scrollTop = document.getElementById('p2-history').scrollHeight; // Scroll a lo nuevo
    
    if(blackPegs === 4) showAlert("¡CÓDIGO DESCIFRADO PERFECTAMENTE!");
    else if(p2Attempts >= 8) showAlert("FALLO TOTAL. REINICIANDO SECUENCIA.");
    
    if(blackPegs === 4 || p2Attempts >= 8) setTimeout(initP2, 3500);
    else clearP2Input();
});

function clearP2Input() {
    p2CurrentRow = [null, null, null, null];
    document.querySelectorAll('.p2-hole.current').forEach(h => h.style.background = '#000');
}


// ==== PUZZLE 3: HANOI (El Núcleo Estable) ====
let p3State = [[], [], []];
let p3SelectedDisk = null;
let p3Moves = 0;
const p3Colors = ['#ff3366', '#ffaa00', '#00ff55', '#00f3ff', '#b026ff'];

function initP3() {
    p3State = [[4, 3, 2, 1], [], []]; 
    p3SelectedDisk = null;
    p3Moves = 0;
    document.getElementById('p3-moves').textContent = "Movimientos: 0";
    renderP3();
}

function renderP3() {
    for(let i=0; i<3; i++) {
        const peg = document.getElementById('peg-' + i);
        peg.innerHTML = '';
        p3State[i].forEach(diskSize => {
            const disk = document.createElement('div');
            disk.className = 'p3-disk';
            disk.style.width = (diskSize * 30 + 30) + 'px';
            disk.style.background = p3Colors[diskSize];
            if(p3SelectedDisk && p3SelectedDisk.origin === i && p3SelectedDisk.size === diskSize) {
                disk.classList.add('selected');
            }
            peg.appendChild(disk);
        });
    }
}

document.querySelectorAll('.p3-peg').forEach(pegEl => {
    pegEl.addEventListener('click', () => {
        const pegIdx = parseInt(pegEl.getAttribute('data-peg'));
        const stack = p3State[pegIdx];
        
        if(p3SelectedDisk === null) {
            // Recoger
            if(stack.length > 0) {
                p3SelectedDisk = { origin: pegIdx, size: stack[stack.length - 1] };
                renderP3();
            }
        } else {
            // Soltar
            if(pegIdx === p3SelectedDisk.origin) {
                p3SelectedDisk = null;
                renderP3();
            } else {
                if(stack.length === 0 || stack[stack.length - 1] > p3SelectedDisk.size) {
                    p3State[p3SelectedDisk.origin].pop();
                    stack.push(p3SelectedDisk.size);
                    p3Moves++;
                    document.getElementById('p3-moves').textContent = "Movimientos: " + p3Moves;
                    p3SelectedDisk = null;
                    renderP3();
                    
                    if(p3State[2].length === 4) showAlert("¡NÚCLEO ESTABILIZADO EN " + p3Moves + " MOVIMIENTOS!");
                } else {
                    showAlert("PROHIBIDO: CARGA PESADA SOBRE LIGERA");
                    p3SelectedDisk = null;
                    renderP3();
                }
            }
        }
    });
});


// ==== PUZZLE 4: REVERSI (Guerra de Hemisferios) ====
let p4Board = [];
let p4Turn = 1; // 1 = Azul Player, 2 = Púrpura IA
let p4El = document.getElementById('p4-board');
const p4Dirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];

function initP4() {
    p4Board = Array(8).fill(null).map(() => Array(8).fill(0));
    // Piezas centrales iniciales clásicas
    p4Board[3][3] = 2; p4Board[3][4] = 1;
    p4Board[4][3] = 1; p4Board[4][4] = 2;
    p4Turn = 1;
    renderP4();
}

function renderP4() {
    p4El.innerHTML = '';
    let p1C = 0, p2C = 0;
    
    for(let r=0; r<8; r++) {
        for(let c=0; c<8; c++) {
            const cell = document.createElement('div');
            cell.className = 'p4-cell';
            const val = p4Board[r][c];
            if(val !== 0) {
                const piece = document.createElement('div');
                piece.className = val === 1 ? 'p4-piece p1' : 'p4-piece p2';
                // Añadir efecto visual de "flip" si se volteó recién
                cell.appendChild(piece);
                val === 1 ? p1C++ : p2C++;
            }
            cell.onclick = () => { if(p4Turn === 1) playP4(r, c, 1); };
            p4El.appendChild(cell);
        }
    }
    
    document.getElementById('p4-scoreboard').innerHTML = `<span style="color:var(--neon-blue)">Tú: ${p1C}</span> | <span style="color:var(--neon-purple)">IA: ${p2C}</span>`;
    
    // Revisar fin del juego o turno de IA
    if(!hasValidMoves(1) && !hasValidMoves(2)) {
        if(p1C > p2C) showAlert("¡HEGEMONÍA DE TU IDEOLOGÍA ESTABLECIDA!");
        else if(p2C > p1C) showAlert("SISTEMA DOMINADO POR LA IA.");
        else showAlert("EMPATE ESTÁTICO.");
    } else if(p4Turn === 2) {
        setTimeout(playAIP4, 700); // 700ms delay para IA
    }
}

function getFlips(r, c, player) {
    if(p4Board[r][c] !== 0) return [];
    let flips = [];
    let opp = player === 1 ? 2 : 1;
    
    p4Dirs.forEach(([dr, dc]) => {
        let nr = r + dr, nc = c + dc;
        let line = [];
        while(nr>=0 && nr<8 && nc>=0 && nc<8 && p4Board[nr][nc] === opp) {
            line.push([nr, nc]);
            nr += dr; nc += dc;
        }
        if(nr>=0 && nr<8 && nc>=0 && nc<8 && p4Board[nr][nc] === player) {
            flips.push(...line);
        }
    });
    return flips;
}

function hasValidMoves(player) {
    for(let r=0; r<8; r++) {
        for(let c=0; c<8; c++) {
            if(getFlips(r, c, player).length > 0) return true;
        }
    }
    return false;
}

function playP4(r, c, player) {
    const flips = getFlips(r, c, player);
    if(flips.length > 0) {
        p4Board[r][c] = player;
        flips.forEach(([fr, fc]) => p4Board[fr][fc] = player);
        p4Turn = player === 1 ? 2 : 1;
        
        if(!hasValidMoves(p4Turn)) p4Turn = p4Turn === 1 ? 2 : 1; // Salta turno si no tiene jugada
        
        renderP4();
    } else if(player === 1) {
         // Pequeño aviso visual para un click erróneo usando css
         const cell = p4El.children[r * 8 + c];
         cell.style.background = 'rgba(255,0,0,0.5)';
         setTimeout(()=> cell.style.background = '', 200);
    }
}

function playAIP4() {
    let bestMove = null;
    let maxFlips = -1;
    
    for(let r=0; r<8; r++) {
        for(let c=0; c<8; c++) {
            let flips = getFlips(r, c, 2);
            // IA prefiere las esquinas porque son inexpugnables
            let isCorner = (r===0||r===7) && (c===0||c===7);
            let score = flips.length + (isCorner ? 20 : 0);
            
            if(flips.length > 0 && score > maxFlips) {
                maxFlips = score;
                bestMove = [r, c];
            }
        }
    }
    if(bestMove) playP4(bestMove[0], bestMove[1], 2);
}
