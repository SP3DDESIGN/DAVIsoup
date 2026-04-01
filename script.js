window.onload = function() {
    const SERVICE_ID = "service_evfj20b"; 
    const TEMPLATE_ID = "template_9xxn1np"; 
    const PUBLIC_KEY = "d9vuQZm7cQ5acGRhO"; 
    emailjs.init(PUBLIC_KEY);

    let seed = 2024; 
    function seededRandom() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    }

    const data = [
        {pregunta:"RED DE LIDERAZGO", respuesta:"REDDELIDERAZGO"},
        {pregunta:"FUTURO EMOCIANANTE", respuesta:"FUTUROEMOCIONANTE"},
        {pregunta:"ABOGADA", respuesta:"ABOGADA"},
        {pregunta:"COMPROMISO", respuesta:"COMPROMISO"},
        {pregunta:"PREMIOS", respuesta:"PREMIOS"},
        {pregunta:"CODIGO DE ETICA", respuesta:"CODIGODEETICA"},
        {pregunta:"TOWN HALL", respuesta:"TOWNHALL"},
        {pregunta:"ADN", respuesta:"ADN"},
        {pregunta:"VALORES", respuesta:"VALORES"},
        {pregunta:"DAVIBANKCOLOMBIA", respuesta:"DAVIBANKCOLOMBIA"},
        {pregunta:"NPS90", respuesta:"NPS90"},
        {pregunta:"PODCAST", respuesta:"PODCAST"},
        {pregunta:"TALENTO", respuesta:"TALENTO"}
    ];

    let palabras = data.map(d => d.respuesta);
    let size = 18; 
    let gridArray = [];
    let seleccion = [];
    let encontradas = [];
    let tiempo = 600; 
    let jugando = false;
    let mousePresionado = false;
    let startPos = null; 

    document.getElementById("btnIniciar").onclick = () => {
        if (!document.getElementById("nombre").value || !document.getElementById("apellido").value) return alert("Ingresa tus datos.");
        document.getElementById("inicio").style.display = "none";
        document.getElementById("modal").style.display = "flex";
    };

    document.getElementById("btnContinuar").onclick = () => {
        document.getElementById("modal").style.display = "none";
        document.getElementById("juego").style.display = "block";
        jugando = true;
        setupGame();
    };

    function setupGame() {
        const preguntasHTML = document.getElementById("preguntas");
        preguntasHTML.innerHTML = "";
        data.forEach(d => {
            let li = document.createElement("li");
            li.innerText = d.pregunta;
            li.id = "p-" + d.respuesta;
            preguntasHTML.appendChild(li);
        });
        generarSopa();
        startTimer();
    }

    function generarSopa() {
        gridArray = Array.from({ length: size }, () => Array(size).fill(""));
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]; 

        palabras.forEach(palabra => {
            let colocado = false;
            let intentos = 0;
            while (!colocado && intentos < 1000) {
                let d = dirs[Math.floor(seededRandom() * dirs.length)];
                let f = Math.floor(seededRandom() * size);
                let c = Math.floor(seededRandom() * size);
                if (puedeColocar(palabra, f, c, d)) {
                    for (let i = 0; i < palabra.length; i++) {
                        gridArray[f + d[0] * i][c + d[1] * i] = { letra: palabra[i], esPalabra: true };
                    }
                    colocado = true;
                }
                intentos++;
            }
        });

        const alfabeto = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
        for (let i = 0; i < size; i++) {
            for (let j = 0; j < size; j++) {
                if (gridArray[i][j] === "") {
                    // Ahora se llena con caracteres random en lugar de puntos
                    gridArray[i][j] = { letra: alfabeto[Math.floor(seededRandom() * alfabeto.length)], esPalabra: false };
                }
            }
        }
        renderGrid();
    }

    function puedeColocar(p, f, c, d) {
        for (let i = 0; i < p.length; i++) {
            let nf = f + d[0] * i, nc = c + d[1] * i;
            if (nf < 0 || nf >= size || nc < 0 || nc >= size) return false;
            if (gridArray[nf][nc] !== "" && gridArray[nf][nc].letra !== p[i]) return false;
        }
        return true;
    }

    function renderGrid() {
        const gridHTML = document.getElementById("grid");
        gridHTML.style.gridTemplateColumns = `repeat(${size}, 30px)`; 
        gridHTML.innerHTML = "";
        gridArray.forEach((fila, f) => {
            fila.forEach((obj, c) => {
                let cell = document.createElement("div");
                cell.className = "cell";
                cell.innerText = obj.letra;
                cell.dataset.f = f; cell.dataset.c = c;
                
                // Ya no hay opacidad reducida, todas se ven normales
                cell.onmousedown = (e) => { 
                    e.preventDefault(); 
                    if(jugando) { 
                        mousePresionado = true; 
                        startPos = {f, c};
                        document.querySelectorAll(".cell.selected").forEach(el => el.classList.remove("selected"));
                        cell.classList.add("selected");
                        seleccion = [cell];
                    } 
                };
                cell.onmouseenter = () => { if(mousePresionado) actualizarSeleccion(f, c); };
                gridHTML.appendChild(cell);
            });
        });
    }

    function actualizarSeleccion(curF, curC) {
        let df = curF - startPos.f;
        let dc = curC - startPos.c;
        if (df === 0 || dc === 0 || Math.abs(df) === Math.abs(dc)) {
            document.querySelectorAll(".cell.selected").forEach(el => el.classList.remove("selected"));
            seleccion = [];
            let pasos = Math.max(Math.abs(df), Math.abs(dc));
            let sF = df === 0 ? 0 : (df > 0 ? 1 : -1);
            let sC = dc === 0 ? 0 : (dc > 0 ? 1 : -1);

            for (let i = 0; i <= pasos; i++) {
                let f = startPos.f + (sF * i);
                let c = startPos.c + (sC * i);
                let el = document.querySelector(`.cell[data-f='${f}'][data-c='${c}']`);
                if (el) { el.classList.add("selected"); seleccion.push(el); }
            }
        }
    }

    function validateSelection() {
        if (!mousePresionado) return;
        mousePresionado = false;
        let word = seleccion.map(c => c.innerText).join("");
        if (palabras.includes(word) && !encontradas.includes(word)) {
            encontradas.push(word);
            seleccion.forEach(c => { c.classList.remove("selected"); c.classList.add("correct"); });
            let pEl = document.getElementById("p-" + word);
            if(pEl) { pEl.style.textDecoration = "line-through"; pEl.style.color = "#22c55e"; }
            document.getElementById("encontradasHTML").innerHTML += `<li>✅ ${word}</li>`;
            if (encontradas.length === palabras.length) endLevel("¡Lo lograste!");
        } else {
            seleccion.forEach(c => c.classList.remove("selected"));
        }
        seleccion = [];
    }

    document.addEventListener('mouseup', validateSelection);

    function startTimer() {
        let timerInterval = setInterval(() => {
            if (!jugando) return clearInterval(timerInterval);
            tiempo--;
            let m = Math.floor(tiempo / 60), s = tiempo % 60;
            document.getElementById("timer").innerText = `${m}:${s < 10 ? '0' : ''}${s}`;
            if (tiempo <= 0) endLevel("¡Tiempo agotado!");
        }, 1000);
    }

    function endLevel(msg) {
        jugando = false;
        alert(msg);
        sendEmail();
    }

    function sendEmail() {
        const templateParams = {
            name: document.getElementById("nombre").value + " " + document.getElementById("apellido").value,
            time: new Date().toLocaleString(),
            message: `Encontró ${encontradas.length} de ${palabras.length} palabras.`
        };
        emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams).then(() => {
            alert("Resultados enviados.");
            location.reload();
        });
    }
};