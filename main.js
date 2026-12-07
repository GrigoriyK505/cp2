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
    let V = Array.from({ length: n }, () => Array(n).fill(0));
    let D = Array.from({ length: n }, () => Array(n).fill(0));
    let diameter = "...";
    let radius = "...";
    let center = "...";



    steps.push({
        text: "Початок: складаємо матрицю суміжності S та ініціалізуємо матрицю мінімальних відстаней V і матрицю досяжності D.",
        S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
        activeEdge: -1, activeRow: -1
    });

    for(let i = 0; i < n; i++) {
        D[i][i] = 1;
    }
    steps.push({
        text: "Кожна вершина досяжна сама до себе за 0 кроків. Головна діагональ матриці досяжності D заповнена 1.",
        S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
        activeEdge: -1, activeRow: -1
    });

    let dir =[];
    //Матриці
    for (let j = 0; j < edges.length; j++) {
        let u = edges[j][0] - 1;
        let v = edges[j][1] - 1;

        if (isDirected) {
            S[u][v] = 1;
            V[u][v] = 1;
            D[u][v] = 1;
            dir.push(u);
        } else {
            S[u][v] = 1;
            S[v][u] = 1;
            V[u][v] = 1;
            V[v][u] = 1;
            D[u][v] = 1;
            D[v][u] = 1;
            dir.push(u);
        }

        const arrowSymbol = isDirected ? "→" : "—";
        steps.push({
            text: `Ребро e${j + 1} (${u + 1} ${arrowSymbol} ${v + 1}): заповнюємо матрицю суміжності S.\n` +
                  `Оскільки існує прямий шлях довжини 1, переносимо 1 у матрицю відстаней V та у матрицю досяжності D.`,
            S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
            activeEdge: j, activeRow: -1
        });
    }
    let dist = 1;
    let changed = true;
    while(changed) {
        changed = false;
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if(V[i][j] === dist) {
                    for (let k = 0; k < n; k++) {
                        if(S[j][k] === 1 && i !== k && V[i][k] === 0) {
                            V[i][k] = dist + 1;
                            D[i][k] = 1;
                            changed = true;

                            steps.push({
                                text: `Рядок ${i + 1} (V): вже є шлях до ${j + 1} за ${dist} крок(и) (V[${i + 1}][${j + 1}] = ${dist}).\n` +
                                      `Дивимося рядок ${j + 1} (S): є пряме ребро до ${k + 1} (S[${j + 1}][${k + 1}] = 1).\n` +
                                      `Відстань V[${i + 1}][${k + 1}] = ${dist} + 1 = ${dist + 1}. Оскільки шлях існує, за булевим перетворенням D[${i + 1}][${k + 1}] = 1.`,
                                S: copyMatrix(S), 
                                V: copyMatrix(V), 
                                D: copyMatrix(D),
                                activeEdge: -1, 
                                activeRow: i,
                            });
                        }
                    }
                }
            }
        }
        dist++;
    }

    steps.push({
        text: "Готово! Матриця мінімальних відстаней V та матриця досяжності D заповнені.",
        S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
        activeEdge: -1, activeRow: -1
    });



        //Метричні характеристики
   eccentricities = [];
   minEccentricity = Infinity;
   maxEccentricity = 0;
   for (let i = 0; i < n; i++) {
        let eccentricity = 0;
        for (let j = 0; j < n; j++) {
            if (V[i][j] > eccentricity) {
                eccentricity = V[i][j];
            }
        }
        eccentricities.push(eccentricity);
        if (eccentricity > 0) {
           if (eccentricity < minEccentricity) {
                minEccentricity = eccentricity;
            }
            if (eccentricity > maxEccentricity) {
                maxEccentricity = eccentricity;
            }
        }
        
        steps.push({
            text: `Визначаємо ексцентриситет вершини ${i + 1}: максимальна відстань до інших вершин = ${eccentricity}.`,
            S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
            activeEdge: -1, activeRow: i, 
            diameter: maxEccentricity || "...", 
            radius: minEccentricity === Infinity ? "..." : minEccentricity, 
            center: "..."
        });
    }

    steps.push({
        text: `Визначаємо діаметр графа: максимальний ексцентриситет = ${maxEccentricity}.\n` +
              `Визначаємо радіус графа: мінімальний ексцентриситет = ${minEccentricity === Infinity ? "немає" : minEccentricity}.`,
        S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
        activeEdge: -1, activeRow: -1, 
        diameter: maxEccentricity > 0 ? maxEccentricity : "...", 
        radius: minEccentricity === Infinity ? "..." : minEccentricity, 
        center: "..."
    });

    diameter = maxEccentricity > 0 ? maxEccentricity : "...";
    radius = minEccentricity === Infinity ? "..." : minEccentricity;
    
    let centerVertices = [];
    for (let i = 0; i < n; i++) {
        if (eccentricities[i] === radius) {
            centerVertices.push(i + 1);
        }
        currentCenter = centerVertices.length > 0 ? centerVertices.join(", ") : "...";
        steps.push({
            text: `Визначаємо центр графа: множина вершин з ексцентриситетом, що дорівнює радіусу (${radius}): Вершина ${i + 1} : ${centerVertices.includes(i + 1) ? "є" : "немає"}.`,
            S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),   
            activeEdge: -1, activeRow: i, 
            diameter: diameter || "...", 
            radius: radius === Infinity ? "..." : radius, 
            center: currentCenter
        });
    }

    let tiersText = "...";
    if (centerVertices.length > 0) {
        let levels = {};
        let centerIndices = centerVertices.map(v => v - 1);

        for (let i = 0; i < n; i++) {
            let minDistToCenter = Infinity;
            let isReachable = false;

            if (centerIndices.includes(i)) {
                minDistToCenter = 0;
                isReachable = true;
            } else {
                for (let cIdx of centerIndices) {
                    if (V[cIdx][i] > 0 && V[cIdx][i] < minDistToCenter) {
                        minDistToCenter = V[cIdx][i];
                        isReachable = true;
                    }
                }
            }

            if (isReachable) {
                if (!levels[minDistToCenter]) levels[minDistToCenter] = [];
                levels[minDistToCenter].push(i + 1);

                steps.push({
                    text: `Визначаємо яруси графа відносно центру (${currentCenter}): Вершина ${i + 1} має мінімальну відстань до центру ${minDistToCenter} (Ярус ${minDistToCenter}).`,
                    S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
                    activeEdge: -1, activeRow: i,
                    diameter: diameter || "...", 
                    radius: radius === Infinity ? "..." : radius, 
                    center: currentCenter,
                    tiers: tiersText
                });
            }
        }

        tiersText = Object.keys(levels)
            .sort((a, b) => a - b)
            .map(level => `Ярус ${level}: ${levels[level].join(", ")}`)
            .join("; ");

        steps.push({
            text: `Готово! Яруси графа визначені.`,
            S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
            activeEdge: -1, activeRow: -1, 
            diameter: diameter || "...", 
            radius: radius === Infinity ? "..." : radius, 
            center: currentCenter,
            tiers: tiersText
        });
    }


    //Пошук простого циклу
    
    let allCycles = [];
    for (let start = 0; start < n; start++) {
        let stack = [[start]];
        while (stack.length > 0) {
            let path = stack.pop();
            let current = path[path.length - 1];

            for (let next = 0; next < n; next++) {
                if(S[current][next] === 1) {
                    if (next === start) {
                        const isNormCycle = isDirected ? path.length >= 2 : path.length >= 3 && path[1] < path[path.length - 1];

                        if (isNormCycle) {
                            const cycleText = [...path, start].map(i => i + 1).join(" → ");
                            allCycles.push(cycleText);
                            steps.push({
                                text: `Знайдено простий цикл: ${cycleText}`,
                                S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
                                activeEdge: -1, activeRow: -1,
                                diameter: diameter || "...",
                                radius: radius === Infinity ? "..." : radius,
                                center: currentCenter,
                                 tiers: tiersText,
                                allCycles: [...allCycles]
                            });
                        }
                    } else if (!path.includes(next)) {
                         stack.push([...path, next]);
                         if (path.length > 1) {
                            steps.push({
                                text: `Розглядаємо шлях: ${[...path].map(i => i + 1).join(" → ")}`,
                                S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
                                activeEdge: -1, activeRow: -1,
                                diameter: diameter || "...",
                                radius: radius === Infinity ? "..." : radius,
                                center: currentCenter,
                                tiers: tiersText,
                                allCycles: [...allCycles]
                            });
                        }
                    }
                }
            }
        }
    }
    steps.push({
        text: `Готово! Пошук простих циклів завершено.`,
        S: copyMatrix(S), V: copyMatrix(V), D: copyMatrix(D),
        activeEdge: -1, activeRow: -1,
        diameter: diameter || "...",
        radius: radius === Infinity ? "..." : radius,
        center: currentCenter,
        tiers: tiersText,
        allCycles: [...allCycles]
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

    let pathNums = state.text.includes(" → ") ? state.text.match(/\d+/g).map(Number) : [];
    let isCycle = state.text.includes("Знайдено простий цикл");


    let linesHtml = "";
    edges.forEach((edge, j) => {
        let p1 = coords[edge[0]];
        let p2 = coords[edge[1]];
        if (!p1 || !p2) return;

        let inPath = false;
        for (let k = 0; k < pathNums.length - 1; k++) {
            if((pathNums[k] === edge[0] && pathNums[k + 1] === edge[1]) ||
            (!isDirected && pathNums[k] === edge[1] && pathNums[k + 1] === edge[0])) {
                inPath = true;
            }
        }

        let isActive = state.activeEdge === j || inPath;
        let color = isCycle && inPath ? "green" : (isActive ? "red" : "black");
        let width = isActive ? "3" : "1.5";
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
    document.getElementById("matrixV").innerHTML = buildTableHtml(state.V, n, state.activeRow, -1);
    document.getElementById("matrixD").innerHTML = buildTableHtml(state.D, n, state.activeRow, -1);

    document.getElementById("diameter").innerText = `Діаметр графа: ${state.diameter || "..."}`;
    document.getElementById("radius").innerText = `Радіус графа: ${state.radius || "..."}`;
    document.getElementById("center").innerText = `Центр графа: ${state.center || "..."}`;
    document.getElementById("tiers").innerText = `Рівні відстаней від центру: ${state.tiers || "..."}`;
    document.getElementById("cycles").innerText = `Прості цикли: ${state.allCycles ? state.allCycles.join("; ") : " "}`;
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