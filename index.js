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
    // 4. MOVIMIENTO DEL CURSOR "X" CON FLECHAS DEL TECLADO Y COORDENADAS Y / Z
    // =========================================================================
    const visualScreen = document.querySelector(".visual-screen");
    const cursorX = document.querySelector(".x-axis");
    const coordYDisplay = document.getElementById("coord-y");
    const coordZDisplay = document.getElementById("coord-z");

    if (visualScreen && cursorX) {
        // Posición inicial en píxeles (arranca en el centro del radar)
        let posX = (visualScreen.clientWidth - cursorX.offsetWidth) / 2;
        let posY = (visualScreen.clientHeight - cursorX.offsetHeight) / 2;
        const moveStep = 10; // Píxeles que avanza por cada pulsación

        const updateCursorAndCoords = () => {
            // Límites máximos para que el cuadrado no se salga del borde
            const maxX = visualScreen.clientWidth - cursorX.offsetWidth;
            const maxY = visualScreen.clientHeight - cursorX.offsetHeight;

            posX = Math.max(0, Math.min(maxX, posX));
            posY = Math.max(0, Math.min(maxY, posY));

            // Movemos el cuadrado en pantalla
            cursorX.style.left = `${posX}px`;
            cursorX.style.top = `${posY}px`;

            // Calculamos coordenadas cartesianas centradas (0.00 en el centro del radar)
            // Eje horizontal (Y) va de -100 a +100
            const normalizedY = ((posX / maxX) * 200 - 100).toFixed(2);
            // Eje vertical (Z) va de +100 arriba a -100 abajo
            const normalizedZ = (100 - (posY / maxY) * 200).toFixed(2);

            if (coordYDisplay) coordYDisplay.textContent = normalizedY;
            if (coordZDisplay) coordZDisplay.textContent = normalizedZ;
        };

        // Centramos el cursor y mostramos 0.00 / 0.00 al cargar la página
        updateCursorAndCoords();

        // Escuchamos las flechas del teclado
        document.addEventListener("keydown", (e) => {
            // Si Acquisition está apagado (off), bloqueamos el movimiento
            if (screenContainer.classList.contains("system-paused")) return;

            // Solo actuamos si se presionó una flecha
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
                // Evita que la página haga scroll arriba/abajo al usar las flechas
                e.preventDefault();

                if (e.key === "ArrowLeft") posX -= moveStep;
                if (e.key === "ArrowRight") posX += moveStep;
                if (e.key === "ArrowUp") posY -= moveStep;
                if (e.key === "ArrowDown") posY += moveStep;

                updateCursorAndCoords();
            }
        });
	}
});