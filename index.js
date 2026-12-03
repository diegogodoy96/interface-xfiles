function iluminar (fila) 
{
	//modifico el color de fondo
	fila.style.background = '#365c55';

}

function apagar (fila) 
{
	//modifico el color de fondo
	fila.style.background = '';	
}

function pintar (celda) 
{
	if (celda.style.background == '#365c55') 
	{
		celda.style.background = '';
	} 
	else
	{
		celda.style.background = '#365c55';
	}
}

/* integración controles de System Status */

document.addEventListener("DOMContentLoaded", () => {
    
    // =========================================================================
    // 1. BOTONES ▲ Y ▼ DE TODOS LOS INPUTS NUMÉRICOS
    // =========================================================================
    document.querySelectorAll(".retro-number-input").forEach((wrapper) => {
        const input = wrapper.querySelector("input");
        const btnUp = wrapper.querySelector(".btn-up");
        const btnDown = wrapper.querySelector(".btn-down");

        const step = parseFloat(wrapper.dataset.step) || 1;
        const min = wrapper.dataset.min !== undefined ? parseFloat(wrapper.dataset.min) : -Infinity;
        const max = wrapper.dataset.max !== undefined ? parseFloat(wrapper.dataset.max) : Infinity;

        // Detecta cuántos decimales tiene el paso (ej: 0.25 -> 2, 0.0005 -> 4, 1 -> 0)
        const decimals = step.toString().includes(".") ? step.toString().split(".")[1].length : 0;

        const updateNumber = (delta) => {
            let current = parseFloat(input.value) || 0;
            let next = Math.min(max, Math.max(min, current + delta));
            input.value = next.toFixed(decimals);
            // Dispara un evento 'change' para avisar al slider si está conectado
            input.dispatchEvent(new Event("change"));
        };

        btnUp.addEventListener("click", () => updateNumber(step));
        btnDown.addEventListener("click", () => updateNumber(-step));
    });

    // =========================================================================
    // 2. SLIDER DE UPDATE PERIOD + BOTONES < Y > + VELOCIDAD DEL RADAR
    // =========================================================================
    const rangeSlider = document.querySelector(".retro-range");
    const updateInput = document.querySelector(".update-value input");
    const btnPrev = document.getElementById("slider-prev");
    const btnNext = document.getElementById("slider-next");

    const syncRadarSpeed = (seconds) => {
        // Evitamos 0s para que la animación no desaparezca; mínimo 0.2s
        const speed = Math.max(0.2, parseFloat(seconds));
        document.documentElement.style.setProperty("--scan-speed", `${speed}s`);
    };

    if (rangeSlider && updateInput) {
        // Al arrastrar el slider -> actualiza el número y el radar
        rangeSlider.addEventListener("input", (e) => {
            const val = parseFloat(e.target.value).toFixed(2);
            updateInput.value = val;
            syncRadarSpeed(val);
        });

        // Al usar flechas ▲▼ del input -> mueve el slider y actualiza el radar
        updateInput.addEventListener("change", (e) => {
            rangeSlider.value = e.target.value;
            syncRadarSpeed(e.target.value);
        });

        // Botones laterales < y > del slider
        if (btnPrev && btnNext) {
            btnPrev.addEventListener("click", () => {
                rangeSlider.stepDown();
                rangeSlider.dispatchEvent(new Event("input"));
            });

            btnNext.addEventListener("click", () => {
                rangeSlider.stepUp();
                rangeSlider.dispatchEvent(new Event("input"));
            });
        }
    }

    // =========================================================================
    // 3. INTERRUPTORES ACQUISITION (ON / OFF)
    // =========================================================================
    const acquisitionRadios = document.querySelectorAll('input[name="acquisition"]');
    const screenContainer = document.querySelector(".screen");

		acquisitionRadios.forEach((radio) => {
			radio.addEventListener("change", (e) => {
				if (e.target.value === "off") {
					screenContainer.classList.add("system-paused");
				} else {
					screenContainer.classList.remove("system-paused");
				}
			});
		});



    // =========================================================================
    // 4. MOVIMIENTO FLUIDO Y DIAGONAL DEL CURSOR "X" (MOTOR TIPO VIDEOJUEGO)
    // =========================================================================
    const visualScreen = document.querySelector(".visual-screen");
    const cursorX = document.querySelector(".x-axis");
    const coordYDisplay = document.getElementById("coord-y");
    const coordZDisplay = document.getElementById("coord-z");

    if (visualScreen && cursorX) {
        let posX = (visualScreen.clientWidth - cursorX.offsetWidth) / 2;
        let posY = (visualScreen.clientHeight - cursorX.offsetHeight) / 2;
        const speed = 3; // Píxeles por fotograma (subí o bajá este número para ajustar velocidad)
        const keysPressed = {};

        const updateCursorAndCoords = () => {
            const maxX = visualScreen.clientWidth - cursorX.offsetWidth;
            const maxY = visualScreen.clientHeight - cursorX.offsetHeight;

            posX = Math.max(0, Math.min(maxX, posX));
            posY = Math.max(0, Math.min(maxY, posY));

            cursorX.style.left = `${posX}px`;
            cursorX.style.top = `${posY}px`;

            // Grados de 000° a 360°
            const degY = Math.round((posX / maxX) * 360).toString().padStart(3, "0");
            const degZ = Math.round(360 - (posY / maxY) * 360).toString().padStart(3, "0");

            if (coordYDisplay) coordYDisplay.textContent = `${degY}°`;
            if (coordZDisplay) coordZDisplay.textContent = `${degZ}°`;
        };

        // Registramos qué teclas están presionadas actualmente
        document.addEventListener("keydown", (e) => {
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                keysPressed[e.key] = true;
            }
        });

        // Liberamos la tecla cuando se suelta
        document.addEventListener("keyup", (e) => {
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
                keysPressed[e.key] = false;
            }
        });

        // Bucle continuo (60 FPS) para permitir movimiento diagonal simultáneo
        const gameLoop = () => {
            if (!screenContainer.classList.contains("system-paused")) {
                let dx = 0;
                let dy = 0;

                if (keysPressed["ArrowLeft"]) dx -= 1;
                if (keysPressed["ArrowRight"]) dx += 1;
                if (keysPressed["ArrowUp"]) dy -= 1;
                if (keysPressed["ArrowDown"]) dy += 1;

                if (dx !== 0 || dy !== 0) {
                    // Normalizamos la diagonal para que no vaya más rápido en diagonal que en línea recta
                    const length = Math.hypot(dx, dy);
                    posX += (dx / length) * speed;
                    posY += (dy / length) * speed;
                    updateCursorAndCoords();
                }
            }
            requestAnimationFrame(gameLoop);
        };

        updateCursorAndCoords();
        requestAnimationFrame(gameLoop);
    }

    // =========================================================================
    // 5. PANTALLA DE CARGA (BOOT SEQUENCE) + BOTÓN POWER DE REINICIO
    // =========================================================================
    const bootScreen = document.getElementById("boot-screen");
    const bootBar = document.getElementById("boot-bar");
    const bootPercent = document.getElementById("boot-percent");
    const bootLog = document.getElementById("boot-log");
    const bootStatus = document.getElementById("boot-status");
    let bootInterval = null;

    const startBootSequence = () => {
        if (!bootScreen || !bootBar || !bootPercent) return;

        // Limpiamos cualquier intervalo previo por si se aprieta POWER varias veces
        clearInterval(bootInterval);

        // Reseteamos valores iniciales
        let progress = 0;
        bootBar.style.width = "0%";
        bootPercent.textContent = "0%";
        if (bootStatus) bootStatus.textContent = "CHECKING";
        if (bootLog) bootLog.textContent = "INITIALIZING SYSTEM...";
        bootScreen.classList.remove("hidden");

        const bootMessages = [
            { limit: 25, text: "LOADING KERNEL & TELEMETRY MODULES..." },
            { limit: 55, text: "CALIBRATING X/Y/Z RADAR SENSORS..." },
            { limit: 85, text: "ESTABLISHING UPLINK WITH MOUNT AVALON..." },
            { limit: 100, text: "ALL SYSTEMS NOMINAL. ACCESS GRANTED." }
        ];

        bootInterval = setInterval(() => {
            progress += Math.floor(Math.random() * 8) + 3;

            if (progress >= 100) {
                progress = 100;
                clearInterval(bootInterval);
                if (bootStatus) bootStatus.textContent = "ONLINE";

                setTimeout(() => {
                    bootScreen.classList.add("hidden");
                }, 500);
            }

            bootBar.style.width = `${progress}%`;
            bootPercent.textContent = `${progress}%`;

            const currentMsg = bootMessages.find((m) => progress <= m.limit);
            if (currentMsg && bootLog) {
                bootLog.textContent = currentMsg.text;
            }
        }, 120);
    };

    // Ejecutamos el arranque al abrir la página
    startBootSequence();

    // Conectamos el botón POWER del menú lateral para reiniciar
    const menuItems = document.querySelectorAll(".menu-section span");
    menuItems.forEach((item) => {
        if (item.textContent.trim().toUpperCase() === "POWER") {
            item.addEventListener("click", () => {
                startBootSequence();
            });
        }
    });



});