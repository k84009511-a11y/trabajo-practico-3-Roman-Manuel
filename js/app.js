
const API_BASE_URL = 'https://thesimpsonsapi.com/api/characters';
const CDN_IMAGE_BASE = 'https://cdn.thesimpsonsapi.com/500'; 


let lospersonajes = [];


const container = document.getElementById('characters-container');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const errorMessage = document.getElementById('error-message');
const btnReset = document.getElementById('btn-reset');

document.addEventListener('DOMContentLoaded', () => {
    loadInitialCharacters();
    searchForm.addEventListener('submit', handleSearch);
    btnReset.addEventListener('click', resetSearch);
});


async function loadInitialCharacters() {
    try {
        errorMessage.textContent = '';
        container.innerHTML = '<div class="text-center w-100"><div class="spinner-border text-warning" role="status"></div><p>Cargando Springfield...</p></div>';
        
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Error de red al conectar con la API.');
        
        const data = await response.json();
        

        if (Array.isArray(data)) {
            lospersonajes = data;
        } else if (data && Array.isArray(data.characters)) {
            lospersonajes = data.characters;
        } else if (data && Array.isArray(data.data)) {
            lospersonajes = data.data;
        } else {
            lospersonajes = Object.values(data).find(val => Array.isArray(val)) || [];
        }
        
        if (lospersonajes.length === 0) {
            throw new Error('La API no devolvió una lista de personajes válida.');
        }
        

        renderCards(lospersonajes);
        
    } catch (error) {
        container.innerHTML = '';
        errorMessage.textContent = `Error: ${error.message}`;
        console.error("Detalle del error en la carga:", error);
    }
}


function renderCards(charactersList) {
    clearResults(); 
    
    if (!charactersList || charactersList.length === 0) {
        container.innerHTML = `
            <div class="text-center w-100 my-5">
                <p class="fs-4 text-muted">¡D'oh! No se encontraron personajes.</p>
            </div>`;
        return;
    }

    charactersList.forEach(char => {
        const cardCol = document.createElement('div');
        cardCol.className = 'col';
        

        let imageUrl = 'https://placehold.co/250x250?text=No+Image';
        
        if (char.portrait_path && typeof char.portrait_path === 'string') {

            const cleanPath = char.portrait_path.startsWith('/') ? char.portrait_path : `/${char.portrait_path}`;
            imageUrl = `${CDN_IMAGE_BASE}${cleanPath}`; 
        }


        const badgeColor = char.status === 'Alive' ? 'bg-success' : 'bg-danger';

        cardCol.innerHTML = `
            <div class="card h-100 shadow-sm border-0">
                <img src="${imageUrl}" class="card-img-top p-3 bg-white" style="height: 250px; object-fit: contain;" alt="${char.name}" onerror="this.src='https://placehold.co/250x250?text=Error+Img'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">${char.name}</h5> 
                    <p class="card-text text-muted mb-1"><strong>Ocupación:</strong> ${char.occupation || 'N/A'}</p> 
                    <p class="card-text mb-3">
                        <span class="badge ${badgeColor}">${char.status || 'Unknown'}</span> 
                    </p>
                    <button class="btn btn-warning mt-auto fw-bold btn-detail" data-id="${char.id}">Ver detalle</button> 
                </div>
            </div>
        `;
        container.appendChild(cardCol);
    });
}
function handleSearch(event) {
    event.preventDefault();
    errorMessage.textContent = '';
    
    const query = searchInput.value.trim().toLowerCase();
    
    if (query === '') {
        errorMessage.textContent = 'Por favor, ingresá un nombre para buscar.';
        return;
    }
    

    const filtered = lospersonajes.filter(char => 
        char.name && char.name.toLowerCase().includes(query)
    );
    
    renderCards(filtered);
}

function clearResults() {
    container.innerHTML = '';
}


function resetSearch() {
    searchInput.value = '';
    errorMessage.textContent = '';
    renderCards(lospersonajes);
}



container.addEventListener('click', (event) => {
    if (event.target.classList.contains('btn-detail')) {
        const characterId = event.target.getAttribute('data-id');
        if (characterId) {
            loadCharacterDetail(characterId);
        }
    }
});


// 6. Función Asíncrona: Obtener detalle de un personaje individual por ID con Estado de Carga
async function loadCharacterDetail(id) {
    // Primero, capturamos el modal y su contenido para meter el spinner temporal
    const characterModalElement = document.getElementById('characterModal');
    const modalContentBody = document.getElementById('modal-content-body');
    
    // Inicializamos la instancia del modal de Bootstrap de forma programática para poder mostrarlo ya mismo
    const modalInstance = bootstrap.Modal.getInstance(characterModalElement) || new bootstrap.Modal(characterModalElement);
    
    try {
        // Inyectamos un estado de carga estético antes de hacer el fetch
        modalContentBody.innerHTML = `
            <div class="modal-body text-center my-5">
                <div class="spinner-border text-warning" role="status"></div>
                <p class="mt-2 text-muted fw-bold">Obteniendo información de Springfield...</p>
            </div>
        `;
        // Mostramos el modal vacío pero con el spinner girando
        modalInstance.show();

        // Realizamos la petición HTTP asíncrona
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('No se pudo conectar con el servidor de detalles.');

        const characterData = await response.json();
        
        // Renderizamos los datos reales pisando el spinner
        showModal(characterData, modalContentBody);

    } catch (error) {
        // Si la API falla, avisamos al usuario dentro del mismo modal para no dejar la pantalla colgada
        modalContentBody.innerHTML = `
            <div class="modal-header bg-danger text-white">
                <h5 class="modal-title fw-bold">¡D'oh! Ocurrió un error</h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body text-center my-4">
                <p class="fs-5 text-danger fw-semibold">${error.message}</p>
                <p class="text-muted">Por favor, intentá de nuevo más tarde.</p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary fw-bold" data-bs-dismiss="modal">Cerrar</button>
            </div>
        `;
        console.error("Error crítico en el detalle:", error);
    }
}

// 7. Función: Inyectar datos en la estructura del Modal de Bootstrap
function showModal(char, modalContentBody) {
    if (!modalContentBody) return;

    // Manejo de la imagen para el modal usando el portrait_path corregido
    let imageUrl = 'https://placehold.co/250x250?text=No+Image';
    if (char.portrait_path && typeof char.portrait_path === 'string') {
        const cleanPath = char.portrait_path.startsWith('/') ? char.portrait_path : `/${char.portrait_path}`;
        imageUrl = `${CDN_IMAGE_BASE}${cleanPath}`;
    }

    // Procesamiento seguro de las frases características (campo phrases del JSON)
    let phraseHtml = '<p class="card-text text-muted italic">"¡Este personaje no tiene frases registradas!"</p>';
    if (char.phrases && Array.isArray(char.phrases) && char.phrases.length > 0) {
        phraseHtml = `<p class="fs-5 text-dark fw-semibold italic">"${char.phrases[0]}"</p>`;
    } else if (typeof char.phrases === 'string' && char.phrases.trim() !== '') {
        phraseHtml = `<p class="fs-5 text-dark fw-semibold italic">"${char.phrases}"</p>`;
    }

    const badgeColor = char.status === 'Alive' ? 'bg-success' : 'bg-danger';

    // Inyectamos la estructura final requerida por la materia
    modalContentBody.innerHTML = `
        <div class="modal-header bg-warning text-dark">
            <h5 class="modal-title fw-bold" id="characterModalLabel">${char.name || 'Detalle del Personaje'}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body text-center">
            <img src="${imageUrl}" class="img-fluid rounded mb-3 shadow-sm" style="max-height: 300px; object-fit: contain;" alt="${char.name}" onerror="this.src='https://placehold.co/250x250?text=No+Image'">
            
            <div class="text-start px-3">
                <p class="mb-2"><strong>Ocupación:</strong> ${char.occupation || 'N/A'}</p>
                <p class="mb-2"><strong>Edad:</strong> ${char.age || 'Desconocida'} años</p>
                <p class="mb-2"><strong>Fecha de Nacimiento:</strong> ${char.birthdate || 'N/A'}</p>
                <p class="mb-2"><strong>Género:</strong> ${char.gender || 'N/A'}</p>
                <p class="mb-3"><strong>Estado:</strong> <span class="badge ${badgeColor}">${char.status || 'Unknown'}</span></p>
                
                <hr>
                <div class="bg-light p-3 rounded border-start border-warning border-4 text-center">
                    <h6 class="text-muted fw-bold mb-1">Frase Característica:</h6>
                    ${phraseHtml}
                </div>
            </div>
        </div>
        <div class="modal-footer">
            <button type="button" class="btn btn-secondary fw-bold" data-bs-dismiss="modal">Cerrar</button>
        </div>
    `;
}