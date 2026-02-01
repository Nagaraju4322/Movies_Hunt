const apiKey = "1259b79f11254966e14784b8e738f265"; // TODO: Replace with your TMDB API Key
const topRatedURL = `https://api.themoviedb.org/3/movie/top_rated?api_key=${apiKey}&language=en-US`;
const trendingURL = `https://api.themoviedb.org/3/trending/movie/week?api_key=${apiKey}`;
const searchURL = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=`;
const upcomingURL = `https://api.themoviedb.org/3/movie/upcoming?api_key=${apiKey}&language=en-US`;
const nowPlayingURL = `https://api.themoviedb.org/3/movie/now_playing?api_key=${apiKey}&language=en-US`;
const teluguLatestURL = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_original_language=te&sort_by=primary_release_date.desc&vote_count.gte=10`;

// DOM Elements
const searchInput = document.getElementById('searchInput'); // Now in Navbar
const searchBtn = document.getElementById('searchBtn');     // Now in Navbar
const searchSection = document.getElementById('searchSection');
const searchContainer = document.getElementById('searchContainer');
const navbar = document.getElementById('navbar');
const menuIcon = document.getElementById('menuIcon');
const navLinks = document.getElementById('navLinks');

// Hero Elements
const heroSection = document.getElementById('heroSection');
const heroTitle = document.getElementById('heroTitle');
const heroOverview = document.getElementById('heroOverview');
const heroPlayBtn = document.getElementById('heroPlayBtn');
const heroInfoBtn = document.getElementById('heroInfoBtn');

// Modal Elements
const movieModal = document.getElementById('movieModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalHeader = document.getElementById('modalHeader');
const modalTitle = document.getElementById('modalTitle');
const modalRating = document.getElementById('modalRating');
const modalYear = document.getElementById('modalYear');
const modalRuntime = document.getElementById('modalRuntime');
const modalOverview = document.getElementById('modalOverview');
const modalActions = document.getElementById('modalActions');
const modalCast = document.getElementById('modalCast');
const modalRelated = document.getElementById('modalRelated');

// ------------------- EVENT LISTENERS -------------------

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile Menu Toggle
menuIcon.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Search Functionality
// Update: Navbar search logic
searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});
// Auto-reset when input is cleared
searchInput.addEventListener('input', (e) => {
    if (e.target.value.trim() === "") {
        resetSearch();
    }
});

// Clear/Reset on Home Click
navLinks.querySelector('a[href="#"]').addEventListener('click', (e) => {
    e.preventDefault();
    resetSearch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function handleSearch() {
    const query = searchInput.value.trim();
    if (query) {
        // Toggle visibility: Hide Home sections
        document.getElementById('heroSection').classList.add('hidden');
        document.querySelector('.categories-section').classList.add('hidden');
        document.querySelectorAll('.movie-section').forEach(sec => {
            if(sec.id !== 'searchSection') sec.classList.add('hidden');
        });

        // Show Search
        searchSection.classList.remove('hidden');
        
        fetchMovies(searchURL + query, 'searchContainer');
        // searchSection.scrollIntoView({ behavior: 'smooth' }); // Not needed if we hide everything else
    }
}

function resetSearch() {
    searchInput.value = "";
    // Show Home sections
    document.getElementById('heroSection').classList.remove('hidden');
    document.querySelector('.categories-section').classList.remove('hidden');
    document.querySelectorAll('.movie-section').forEach(sec => {
        if(sec.id !== 'searchSection') sec.classList.remove('hidden');
    });
    // Hide Search
    searchSection.classList.add('hidden');
}

// Modal Close Events
closeModalBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === movieModal) closeModal();
});

function closeModal() {
    movieModal.classList.remove('show');
    // Clear content to stop video playback if any
    modalHeader.style.backgroundImage = '';
    modalActions.innerHTML = '';
}

// ------------------- FETCH HERO MOVIE -------------------
async function fetchHeroMovie() {
    try {
        // Get trending movies for the hero
        const response = await fetch(trendingURL);
        const data = await response.json();
        const movies = data.results;
        
        // Pick a random movie from top 5 to keep quality high
        const randomMovie = movies[Math.floor(Math.random() * 5)];
        
        // Set info
        heroTitle.innerText = randomMovie.title;
        heroOverview.innerText = randomMovie.overview;
        heroSection.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${randomMovie.backdrop_path})`;
        
        // Button actions
        heroPlayBtn.onclick = () => openModal(randomMovie.id); // Open modal for "Play"
        heroInfoBtn.onclick = () => openModal(randomMovie.id); // Same for now

    } catch (err) {
        console.error("Error fetching hero movie:", err);
    }
}

// ------------------- FETCH MOVIES -------------------
// Updated to support mediaType (default 'movie', can be 'tv')
async function fetchMovies(url, containerId, pages = 1, mediaType = 'movie') {
    try {
        let allMovies = [];
        // Fetch multiple pages to get "lot of movies"
        for(let i=1; i<=pages; i++) {
            // Append page parameter. Check if url already has params
            const separator = url.includes('?') ? '&' : '?';
            const pageUrl = `${url}${separator}page=${i}`;
            const response = await fetch(pageUrl);
            const data = await response.json();
            if (data.results) {
                // Map results to include the media_type if it's strictly defined by the fetch
                const results = data.results.map(item => ({...item, media_type_fixed: mediaType}));
                allMovies = allMovies.concat(results);
            }
        }
        
        if (allMovies.length > 0) {
            displayMovies(allMovies, containerId, mediaType);
        } else {
            document.getElementById(containerId).innerHTML = "<p>No movies found.</p>";
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

// Telugu Latest (Movies)
async function fetchTeluguLatest() { fetchMovies(teluguLatestURL, "telugu2025Container", 3, 'movie'); }

// Top 10 Today
async function fetchTop10() {
    try {
        const response = await fetch(`https://api.themoviedb.org/3/trending/movie/day?api_key=${apiKey}`);
        const data = await response.json();
        if (data.results) {
            displayTop10(data.results.slice(0, 10), 'top10Container');
        }
    } catch (err) {
        console.error("Error fetching Top 10:", err);
    }
}

// Upcoming + Now Playing Merged (Movies)
async function fetchUpcoming() { 
    try {
        // Fetch 2 pages of Upcoming and 2 pages of Now Playing
        const [upcomingRes, nowPlayingRes, upcomingRes2, nowPlayingRes2] = await Promise.all([
            fetch(upcomingURL + "&page=1"),
            fetch(nowPlayingURL + "&page=1"),
            fetch(upcomingURL + "&page=2"),
            fetch(nowPlayingURL + "&page=2")
        ]);

        const upcomingData = await upcomingRes.json();
        const nowPlayingData = await nowPlayingRes.json();
        const upcomingData2 = await upcomingRes2.json();
        const nowPlayingData2 = await nowPlayingRes2.json();

        // Combine all results
        let combined = [
            ...(nowPlayingData.results || []), 
            ...(nowPlayingData2.results || []),
            ...(upcomingData.results || []),
            ...(upcomingData2.results || [])
        ];

        // Unique by ID
        const uniqueMovies = Array.from(new Map(combined.map(item => [item.id, item])).values());
        
        // Sort by release date (descending - newest first)
        uniqueMovies.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));

        displayMovies(uniqueMovies, "upcomingContainer", 'movie');

    } catch(err) {
        console.error("Error fetching upcoming/now playing:", err);
    }
}

// NEW CATEGORIES
// Anime (TV)
async function fetchAnimeSeries() {
    const url = `https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`;
    fetchMovies(url, 'animeContainer', 2, 'tv');
}

// Sports (Movies)
async function fetchSportsMovies() {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_keywords=6075&sort_by=popularity.desc`;
    fetchMovies(url, 'sportsContainer', 2, 'movie');
}

// TV Comedies (TV)
async function fetchTVComedies() {
    const url = `https://api.themoviedb.org/3/discover/tv?api_key=${apiKey}&with_genres=35&sort_by=popularity.desc`;
    fetchMovies(url, 'tvComediesContainer', 2, 'tv');
}

// Heartfelt (Movies - Romance)
async function fetchHeartfelt() {
    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=10749&sort_by=popularity.desc`;
    fetchMovies(url, 'heartfeltContainer', 2, 'movie');
}


// ------------------- DISPLAY MOVIES -------------------

function displayMovies(movies, containerId, mediaType = 'movie') {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    movies.forEach(movie => {
        // Handle TV (name) vs Movie (title)
        const title = movie.title || movie.name;
        const releaseDate = movie.release_date || movie.first_air_date;
        const poster_path = movie.poster_path;
        const vote_average = movie.vote_average;
        const id = movie.id;
        
        // Skip movies without a poster
        if (!poster_path) return;

        const movieEl = document.createElement('div');
        movieEl.classList.add('movie-card');
        movieEl.setAttribute('data-id', id); 
        movieEl.setAttribute('data-type', mediaType); // Store type

        movieEl.innerHTML = `
            <img src="https://image.tmdb.org/t/p/w500${poster_path}" alt="${title}">
            <div class="movie-info">
                <h3 class="movie-title">${title}</h3>
                <span class="movie-rating">⭐ ${vote_average ? vote_average.toFixed(1) : 'N/A'}</span>
            </div>
        `;

        movieEl.addEventListener('click', () => openModal(id, mediaType));
        container.appendChild(movieEl);
    });
}

function displayTop10(movies, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    movies.forEach((movie, index) => {
        const { title, poster_path, id } = movie;
        if (!poster_path) return;

        const movieEl = document.createElement('div');
        movieEl.classList.add('top10-card');
        movieEl.onclick = () => openModal(id, 'movie'); // Top 10 are movies

        movieEl.innerHTML = `
            <span class="rank-number">${index + 1}</span>
            <div class="top10-img-wrapper">
                <img src="https://image.tmdb.org/t/p/w500${poster_path}" alt="${title}">
            </div>
        `;

        container.appendChild(movieEl);
    });
}

// ------------------- MODAL LOGIC -------------------

async function openModal(id, mediaType = 'movie') {
    movieModal.classList.add('show');
    
    // Construct URL based on type
    const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
    const detailsURL = `https://api.themoviedb.org/3/${endpoint}/${id}?api_key=${apiKey}&append_to_response=videos,credits,recommendations,similar`;
    
    try {
        const res = await fetch(detailsURL);
        const data = await res.json();
        populateModal(data, mediaType);
    } catch (err) {
        console.error("Error fetching details:", err);
    }
}

function populateModal(data, mediaType) {
    // Handle diffs between TV and Movie
    const title = data.title || data.name;
    const date = data.release_date || data.first_air_date;
    const year = date ? date.split('-')[0] : '';
    
    // Runtime calculation
    let runtime = 0;
    if(mediaType === 'movie') {
        runtime = data.runtime;
    } else {
        // TV shows give 'episode_run_time' array
        if(data.episode_run_time && data.episode_run_time.length > 0) {
            runtime = data.episode_run_time[0];
        }
    }
    
    const { backdrop_path, vote_average, overview, videos, credits, recommendations, similar } = data;

    // Header Image
    modalHeader.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${backdrop_path})`;
    
    // Basic Info
    modalTitle.textContent = title;
    modalRating.textContent = `${Math.round(vote_average * 10)}% Match`;
    modalYear.textContent = year;
    
    // Runtime display
    if(runtime) {
        const hours = Math.floor(runtime / 60);
        const minutes = runtime % 60;
        modalRuntime.textContent = `${hours}h ${minutes}m`;
    } else if (mediaType === 'tv') {
        modalRuntime.textContent = `${data.number_of_seasons} Seasons`;
    } else {
         modalRuntime.textContent = '';
    }

    modalOverview.textContent = overview;

    // Actions (Play Trailer)
    const trailer = videos.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube');
    modalActions.innerHTML = '';
    
    if (trailer) {
        const playBtn = document.createElement('a');
        playBtn.href = `https://www.youtube.com/watch?v=${trailer.key}`;
        playBtn.target = "_blank";
        playBtn.className = 'btn-play';
        playBtn.innerHTML = `<span>▶</span> Play Trailer`;
        modalActions.appendChild(playBtn);
    }

    // Cast
    modalCast.innerHTML = '';
    if (credits && credits.cast) {
        credits.cast.slice(0, 5).forEach(actor => {
            if(actor.profile_path) {
                const actorEl = document.createElement('div');
                actorEl.className = 'cast-card';
                actorEl.innerHTML = `
                    <img src="https://image.tmdb.org/t/p/w185${actor.profile_path}" alt="${actor.name}">
                    <div class="cast-name">${actor.name}</div>
                    <div class="cast-character">${actor.character}</div>
                `;
                modalCast.appendChild(actorEl);
            }
        });
    }

    // Similar/Recommended
    modalRelated.innerHTML = '';
    // Use recommendations or similar (TV often uses similar more reliably)
    const relatedList = (recommendations && recommendations.results.length > 0) ? recommendations.results : (similar ? similar.results : []);
    
    if (relatedList.length === 0) {
       modalRelated.innerHTML = "<p style='color: #777;'>No recommendations available.</p>";
    } else {
        relatedList.slice(0, 12).forEach(item => {
            if(item.poster_path) {
                const itemTitle = item.title || item.name;
                const relEl = document.createElement('div');
                relEl.className = 'related-card';
                // Recursive click: Same type
                relEl.onclick = () => openModal(item.id, mediaType); 
                relEl.innerHTML = `
                    <img src="https://image.tmdb.org/t/p/w300${item.poster_path}" alt="${itemTitle}">
                    <div class="related-info">
                        <h4 class="related-title">${itemTitle}</h4>
                    </div>
                `;
                modalRelated.appendChild(relEl);
            }
        });
    }
}


// ------------------- INITIAL LOAD -------------------
fetchHeroMovie(); // Dynamic Hero
fetchTeluguLatest();
fetchMovies(topRatedURL, 'topRatedContainer', 3, 'movie'); // Fetch 3 pages
fetchMovies(trendingURL, 'trendingContainer', 3, 'movie'); // Fetch 3 pages
fetchUpcoming(); // Uses custom logic
fetchTop10(); // Top 10 Today

// New Sections
fetchAnimeSeries();
fetchSportsMovies();
fetchTVComedies();
fetchHeartfelt();

// ------------------- CATEGORY SELECTION -------------------
const categoryTags = document.querySelectorAll('.category-tag');

categoryTags.forEach(tag => {
    tag.addEventListener('click', () => {
        const type = tag.getAttribute('data-type');
        const value = tag.getAttribute('data-value');
        let url = "";

        if (type === 'lang') {
            url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_original_language=${value}&sort_by=popularity.desc`;
        } else if (type === 'genre') {
            url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=${value}&sort_by=popularity.desc`;
        } else if (type === 'anime') {
             // Anime: Animation genre + Japanese language
             url = `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`;
        }

        if (url) {
            fetchMovies(url, 'searchContainer');
            searchSection.classList.remove('hidden');
            // Update title to show selected category
            const titleEl = searchSection.querySelector('.section-title');
            if(titleEl) titleEl.innerText = `${tag.innerText} Movies`;
            
            searchSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
