
const API_BASE_URL = 'https://thesimpsonsapi.com/api/characters';
const CDN_IMAGE_BASE = 'https://cdn.thesimpsonsapi.com/500'; 


let allCharacters = [];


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
            allCharacters = data;
        } else if (data && Array.isArray(data.characters)) {
            allCharacters = data.characters;
        } else if (data && Array.isArray(data.data)) {
            allCharacters = data.data;
        } else {
            allCharacters = Object.values(data).find(val => Array.isArray(val)) || [];
        }
        
        if (allCharacters.length === 0) {
            throw new Error('La API no devolvió una lista de personajes válida.');
        }
        

        renderCards(allCharacters);
        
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
                    <h5 class="card-title fw-bold">${char.name}</h5> [cite: 30]
                    <p class="card-text text-muted mb-1"><strong>Ocupación:</strong> ${char.occupation || 'N/A'}</p> [cite: 31]
                    <p class="card-text mb-3">
                        <span class="badge ${badgeColor}">${char.status || 'Unknown'}</span> [cite: 32]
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
    

    const filtered = allCharacters.filter(char => 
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
    renderCards(allCharacters);
}