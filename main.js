let n = 7;
let edges = [];
let isDirected = true;

// Фіксовані координати для 7 вершин Варіант 22
const defaultCoords = {
    1: {x: 190, y: 40},
    2: {x: 80,  y: 160},
    3: {x: 300, y: 160},
    4: {x: 40,  y: 270},
    5: {x: 120, y: 270},
    6: {x: 260, y: 270},
    7: {x: 340, y: 270}
};

let coords = {};
let steps = [];
let currentStep = 0;

//Вхідні дані
function initGraph() {
    isDirected = document.getElementById("graphType").value === "1";
    const rawText = document.getElementById("edgesInput").value.trim();
    const lines = rawText.split("\n").map(line => line.trim()).filter(line => line !== "");

    const firstLine = lines[0].split(/\s+/);
    n = parseInt(firstLine[0]);
    const m = parseInt(firstLine[1]);

    edges = [];
    for (let j = 1; j <= m && j < lines.length; j++) 
    {
        const parts = lines[j].split(/\s+/);
        edges.push([parseInt(parts[0]), parseInt(parts[1])]);
    }

    coords = {};
    for (let i = 1; i <= n; i++) 
    {
        coords[i] = defaultCoords[i];
    }

    currentStep = 0;
    createSteps();
    render();
}

//Алгоритм
function createSteps() {
    steps = [];
    let S = Array.from({ length: n }, () => Array(n).fill(0));
    let I = Array.from({ length: n }, () => Array(edges.length).fill(0));
    let degText = Array(n).fill("...");
    let specialList = [];

    steps.push({
        text: "Початок: створено нульові матриці суміжності S та інцидентності I.",
        S: copyMatrix(S), I: copyMatrix(I),
        activeEdge: -1, activeRow: -1, degText: [...degText], specialText: "..."
    });

    //Матриці
    for (let j = 0; j < edges.length; j++) {
        let u = edges[j][0] - 1;
        let v = edges[j][1] - 1;

        if (isDirected) {
            S[u][v] = 1;
            if (u === v) I[u][j] = 2;
            else {
                I[u][j] = -1;
                I[v][j] = 1;
            }
        } else {
            S[u][v] = 1;
            S[v][u] = 1;
            if (u === v) I[u][j] = 2;
            else {
                I[u][j] = 1;
                I[v][j] = 1;
            }
        }

        const arrowSymbol = isDirected ? "→" : "—";
        steps.push({
            text: `Ребро e${j + 1} (${u + 1} ${arrowSymbol} ${v + 1}): заповнюємо матрицю суміжності S та стовпець e${j + 1} матриці I. (Матриця інцидентності: Лінія з вершини виходить: -1, заходить: 1, петля: 2; Матриця суміжності: 1 якщо є ребро, 0 якщо немає)`,
            S: copyMatrix(S), I: copyMatrix(I),
            activeEdge: j, activeRow: -1, degText: [...degText], specialText: "..."
        });
    }

    //Степені вершин
    for (let i = 0; i < n; i++) {
        if (isDirected) {
            let degM = 0, degP = 0;
            for (let j = 0; j < edges.length; j++) {
                if (I[i][j] === 1) degP++;
                else if (I[i][j] === 2) { degP++; degM++; }
                else if (I[i][j] === -1) degM++;
            }
            degText[i] = `v${i + 1}: deg- = ${degM}, deg+ = ${degP}`;
        } 
        else 
        {
            let deg = I[i].reduce((sum, val) => sum + val, 0);
            degText[i] = `v${i + 1}: deg = ${deg}`;
        }

        steps.push({
            text: `Рахуємо степінь вершини ${i + 1} за ${i + 1}-м рядком матриці інцидентності. (для орієнтованого графа: deg- = кількість виходів, deg+ = кількість входів; для неорієнтованого графа: deg = кількість суміжних вершин)`,
            S: copyMatrix(S), I: copyMatrix(I),
            activeEdge: -1, activeRow: i, degText: [...degText], specialText: "..."
        });
    }

    //Ізольовані та висячі вершини
    for (let i = 0; i < n; i++) {
        let degree = I[i].reduce((sum, val) => sum + Math.abs(val), 0);
        let status = `звичайна (степінь = ${degree})`;

        if (degree === 0) {
            status = "ізольована (степінь = 0)!";
            specialList.push(`v${i + 1} (ізольована)`);
        } else if (degree === 1) {
            status = "висяча (степінь = 1)!";
            specialList.push(`v${i + 1} (висяча)`);
        }

        let currentSpecial = specialList.length > 0 ? specialList.join(", ") : "поки не знайдено";

        steps.push({
            text: `Перевірка вершини ${i + 1}: ${status}`,
            S: copyMatrix(S), I: copyMatrix(I),
            activeEdge: -1, activeRow: i, degText: [...degText], specialText: currentSpecial
        });
    }

    // Фінальний кадр
    let finalSpecial = specialList.length > 0 ? specialList.join(", ") : "Ізольованих чи висячих вершин немає";
    steps.push({
        text: `Готово! Результат перевірки: ${finalSpecial}.`,
        S: copyMatrix(S), I: copyMatrix(I),
        activeEdge: -1, activeRow: -1, degText: [...degText], specialText: finalSpecial
    });
}

function copyMatrix(matrix) {
    return matrix.map(row => [...row]);
}

//Кроки
function render() {
    let state = steps[currentStep];
    document.getElementById("description").innerText = state.text;
    document.getElementById("stepInfo").innerText = `Крок ${currentStep} з ${steps.length - 1}`;

    let linesHtml = "";
    edges.forEach((edge, j) => {
        let p1 = coords[edge[0]];
        let p2 = coords[edge[1]];
        if (!p1 || !p2) return;

        let color = (state.activeEdge === j) ? "red" : "black";
        let width = (state.activeEdge === j) ? "3" : "1.5";
        let marker = isDirected ? 'marker-end="url(#arrow)"' : '';

        linesHtml += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${color}" stroke-width="${width}" ${marker} />`;
    });
    document.getElementById("lines").innerHTML = linesHtml;

    let circlesHtml = "";
    for (let i = 1; i <= n; i++) {
        let p = coords[i];
        circlesHtml += `<circle cx="${p.x}" cy="${p.y}" r="16" fill="#2563eb" />`;
        circlesHtml += `<text x="${p.x}" y="${p.y + 5}" text-anchor="middle" fill="white" font-weight="bold">${i}</text>`;
    }
    document.getElementById("circles").innerHTML = circlesHtml;

    document.getElementById("matrixS").innerHTML = buildTableHtml(state.S, n, -1, -1);
    document.getElementById("matrixI").innerHTML = buildTableHtml(state.I, edges.length, state.activeRow, state.activeEdge);

    document.getElementById("degrees").innerHTML = state.degText.join(" | ");
    document.getElementById("specialVertices").innerText = state.specialText;
}

function buildTableHtml(matrix, cols, activeRow, activeCol) {
    let html = "<tr><th></th>";
    for (let j = 0; j < cols; j++) html += `<th>${j + 1}</th>`;
    html += "</tr>";

    for (let i = 0; i < n; i++) {
        html += `<tr><th>${i + 1}</th>`;
        for (let j = 0; j < cols; j++) {
            let val = matrix[i][j];
            let cssClass = "";
            if (i === activeRow || j === activeCol) cssClass = "active";
            else if (val !== 0) cssClass = "filled";

            html += `<td class="${cssClass}">${val}</td>`;
        }
        html += "</tr>";
    }
    return html;
}

//Кнопки
function nextStep() { if (currentStep < steps.length - 1) { currentStep++; render(); } }
function prevStep() { if (currentStep > 0) { currentStep--; render(); } }
function reset()    { currentStep = 0; render(); }

initGraph();