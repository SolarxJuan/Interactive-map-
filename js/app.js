document.addEventListener('DOMContentLoaded', function() {
    // Configuración
    const itemsPerPage = 20;
    let currentPage = 1;
    let currentFilter = "all";
    let currentSearch = "";
    let currentView = "list";
    
    // Mapeo de tipos
    const typeNames = {
        "classroom": "Classroom",
        "workshop": "WorkShop",
        "lab": "Laboratory",
        "admin": "Admin",
        "service": "Service",
        "sports": "Sports"
    };
    
    // Colores para los tipos
    const typeColors = {
        "classroom": "#e74c3c",
        "workshop": "#3498db",
        "lab": "#9b59b6",
        "admin": "#f39c12",
        "service": "#27ae60",
        "sports": "#e67e22"
    };
    
    // Inicializar
    init();
    
    function init() {
        setupEventListeners();
        renderLocations();
        updatePagination();
        generateMapMarkers();
    }
    
    function setupEventListeners() {
        // Filtros
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                currentPage = 1;
                currentFilter = this.getAttribute("data-filter");
                document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                renderLocations();
                updatePagination();
                updateMapMarkers();
            });
        });
        
        // Búsqueda
        document.getElementById("search").addEventListener("input", function() {
            currentPage = 1;
            currentSearch = this.value.toLowerCase();
            renderLocations();
            updatePagination();
            updateMapMarkers();
        });
        
        // Paginación
        document.getElementById("prev-page").addEventListener("click", prevPage);
        document.getElementById("next-page").addEventListener("click", nextPage);
        
        // Toggle de vista
        document.querySelectorAll(".view-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                currentView = this.getAttribute("data-view");
                document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                toggleView(currentView);
            });
        });
    }
    
    function toggleView(view) {
        if (view === "map") {
            document.getElementById("locations-container").style.display = "none";
            document.getElementById("map-container").style.display = "block";
            updateMapMarkers();
        } else {
            document.getElementById("locations-container").style.display = "grid";
            document.getElementById("map-container").style.display = "none";
        }
    }
    
    function generateMapMarkers() {
        const mapGrid = document.querySelector('.map-grid');
        mapGrid.innerHTML = '';

        locations.forEach(location => {
            const marker = document.createElement('div');
            marker.className = `map-marker ${location.type}`;
            marker.setAttribute('data-id', location.id);
            marker.textContent = location.id;

            // Posicionar los marcadores inicialmente
            marker.style.left = `${location.x}px`;
            marker.style.top = `${location.y}px`;

            marker.setAttribute('data-original-x', location.x);
            marker.setAttribute('data-original-y', location.y)

            marker.addEventListener('click', function() {
                showLocationInfo(location);
            });

            mapGrid.appendChild(marker);
        });

        // Ajustar las posiciones iniciales
        resizeMapAndMarkers();
    }
    
    function updateMapMarkers() {
        const filteredLocations = getFilteredLocations();
        const allMarkers = document.querySelectorAll('.map-marker');
        
        allMarkers.forEach(marker => {
            const locationId = parseInt(marker.getAttribute('data-id'));
            const isVisible = filteredLocations.some(loc => loc.id === locationId);
            
            if (currentFilter === "all" && currentSearch === "") {
                marker.style.display = "flex";
                marker.style.opacity = "1";
            } else if (isVisible) {
                marker.style.display = "flex";
                marker.style.opacity = "1";
            } else {
                marker.style.display = "none";
                marker.style.opacity = "0.3";
            }
        });
    }
    
    function showLocationInfo(location) {
        const infoPanel = document.getElementById('map-info-panel');
        
        infoPanel.innerHTML = `
            <div class="location-info">
                <h3>${location.name} 
                    <span class="type-badge" style="background-color: ${typeColors[location.type]}; color: white;">
                        ${typeNames[location.type]}
                    </span>
                </h3>
                <p><strong>ID:</strong> ${location.id}</p>
                <p><strong>Category:</strong> ${location.category}</p>
                <p><strong>Type:</strong> ${typeNames[location.type]}</p>
                <p><strong>Description:</strong> ${location.description}</p>
                <button class="focus-btn" onclick="focusOnMarker(${location.id})" style="
                    margin-top: 15px;
                    padding: 8px 15px;
                    background-color: #3498db;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                ">📍 Watch In Map</button>
            </div>
        `;
        
        // Destacar el marcador seleccionado
        highlightMarker(location.id);
    }
    
    function highlightMarker(locationId) {
        // Quitar highlight de todos los marcadores
        document.querySelectorAll('.map-marker').forEach(marker => {
            marker.style.transform = 'scale(1)';
            marker.style.zIndex = '1';
        });
        
        // Aplicar highlight al marcador seleccionado
        const selectedMarker = document.querySelector(`.map-marker[data-id="${locationId}"]`);
        if (selectedMarker) {
            selectedMarker.style.transform = 'scale(3)'; // Incrementar el tamaño del marcador seleccionado
            selectedMarker.style.zIndex = '1000';
        }
    }
    
    function getFilteredLocations() {
        return locations.filter(loc => {
            // Aplicar filtro
            const filterMatch = currentFilter === "all" || loc.type === currentFilter;
            
            // Aplicar búsqueda
            const searchMatch = currentSearch === "" || 
                              loc.name.toLowerCase().includes(currentSearch) ||
                              loc.english.toLowerCase().includes(currentSearch) ||
                              (loc.category && loc.category.toLowerCase().includes(currentSearch)) ||
                              loc.description.toLowerCase().includes(currentSearch);
            
            return filterMatch && searchMatch;
        });
    }
    
    function renderLocations() {
        const container = document.getElementById("locations-container");
        container.innerHTML = "";
        
        const filteredLocations = getFilteredLocations();
        const totalItems = filteredLocations.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        if (totalItems === 0) {
            container.innerHTML = '<div class="no-results">No se encontraron locaciones con los criterios actuales</div>';
            return;
        }
        
        // Calcular items para la página current
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
        const currentItems = filteredLocations.slice(startIndex, endIndex);
        
        // Renderizar items
        currentItems.forEach(loc => {
            const card = document.createElement("div");
            card.className = "location-card";
            card.innerHTML = `
                <h3>${loc.name} <span class="type">${typeNames[loc.type] || loc.type}</span></h3>
                <p><strong>ID:</strong> ${loc.id}</p>
                ${loc.category ? `<p><strong>Category:</strong> ${loc.category}</p>` : ''}
                <div class="description">${loc.description}</div>
                <button class="view-on-map" onclick="showOnMap(${loc.id})" style="
                    margin-top: 10px;
                    padding: 5px 10px;
                    background-color: #3498db;
                    color: white;
                    border: none;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                ">🗺️ whatch in map</button>
            `;
            container.appendChild(card);
        });
    }
    
    function updatePagination() {
        const filteredLocations = getFilteredLocations();
        const totalItems = filteredLocations.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        
        document.getElementById("page-info").textContent = `Page ${currentPage} to ${totalPages}`;
        document.getElementById("prev-page").disabled = currentPage <= 1;
        document.getElementById("next-page").disabled = currentPage >= totalPages;
    }
    
    function prevPage() {
        if (currentPage > 1) {
            currentPage--;
            renderLocations();
            updatePagination();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    function nextPage() {
        const filteredLocations = getFilteredLocations();
        const totalPages = Math.ceil(filteredLocations.length / itemsPerPage);
        
        if (currentPage < totalPages) {
            currentPage++;
            renderLocations();
            updatePagination();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    // Funciones globales para usar en los botones
    window.showOnMap = function(locationId) {
        // Cambiar a vista de mapa
        currentView = "map";
        document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
        document.querySelector('[data-view="map"]').classList.add("active");
        toggleView("map");
        
        // Mostrar la información de la locación
        const location = locations.find(loc => loc.id === locationId);
        if (location) {
            showLocationInfo(location);
        }
    };
    
    window.focusOnMarker = function(locationId) {
        highlightMarker(locationId);
    };
    const img = document.getElementById('mapImage');
    const coordsDiv = document.getElementById('coords');

    img.addEventListener('mousemove', function(e) {
        const rect = img.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        coordsDiv.textContent = `Coordenadas: (${x}, ${y})`;
    });

    img.addEventListener('mouseleave', function() {
        coordsDiv.textContent = '';
    });

    const mapImage = document.getElementById('mapImage');
    const imageModal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const closeModal = document.getElementById('close-modal');

    mapImage.addEventListener('click', function() {
        modalImg.src = mapImage.src;
        imageModal.style.display = 'flex';
    });

    closeModal.addEventListener('click', function() {
        imageModal.style.display = 'none';
    });

    imageModal.addEventListener('click', function(e) {
        if (e.target === imageModal) {
            imageModal.style.display = 'none';
        }
    });

    function resizeMapAndMarkers() {
        const mapImage = document.getElementById('mapImage');
        const mapGrid = document.querySelector('.map-grid');
        
        if (!mapImage || !mapGrid) return;

        // Obtener la relación de escala entre el tamaño original y el actual
        const originalWidth = 673; // Reemplaza con el ancho original REAL de tu imagen
        const originalHeight = 425.7; // Reemplaza con el alto original REAL de tu imagen
        
        const currentWidth = mapImage.offsetWidth;
        const currentHeight = mapImage.offsetHeight;
        
        const scaleX = currentWidth / originalWidth;
        const scaleY = currentHeight / originalHeight;

        // Recalcular las posiciones de los marcadores
        document.querySelectorAll('.map-marker').forEach(marker => {
            const originalX = parseFloat(marker.getAttribute('data-original-x'));
            const originalY = parseFloat(marker.getAttribute('data-original-y'));

            // Ajustar las posiciones según la escala
            marker.style.left = `${originalX * scaleX}px`;
            marker.style.top = `${originalY * scaleY}px`;
        });
    }

    // Llamar a la función cuando se amplíe el mapa
    mapImage.addEventListener('load', resizeMapAndMarkers);
    window.addEventListener('resize', resizeMapAndMarkers);
    });