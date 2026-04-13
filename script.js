/* ================================================================
   GAME DATA
================================================================ */
const GAMES = [
  { id:1,  title:"Void Protocol",        genre:"Action RPG", rating:9.4, year:2024, playtime:"60–80h",    developer:"Helix Studios",        description:"An open-world cyberpunk RPG set in the ruins of New Helix City. Hack megacorporations, build your crew, and rewrite the city's source code before it deletes you.",           image:"https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80" },
  { id:2,  title:"Starfall: Rogue Sun",   genre:"Shooter",    rating:8.8, year:2023, playtime:"30–45h",    developer:"Orbital Games",        description:"Pilot your fighter through asteroid fields and enemy armadas. An intense third-person space shooter with destructible environments and 4-player co-op.",                image:"https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600&q=80" },
  { id:3,  title:"EchoRealm",             genre:"Horror",     rating:9.1, year:2024, playtime:"15–20h",    developer:"Phantom Works",        description:"A first-person psychological horror experience where sound is your only weapon. The echoes of your past choices reshape the labyrinthine nightmare around you.",        image:"https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80" },
  { id:4,  title:"Iron Nexus",            genre:"Strategy",   rating:8.5, year:2023, playtime:"80–120h",   developer:"GridLock Interactive", description:"Build interplanetary supply chains, command robot armies, and overthrow galactic empires in this epic 4X strategy title with async multiplayer.",                  image:"https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80" },
  { id:6,  title:"Chronicles of Aethon",  genre:"Action RPG", rating:9.6, year:2022, playtime:"100–150h",  developer:"Myth Engine",          description:"The most ambitious fantasy RPG ever made. Traverse six continents, master eight magical disciplines, and determine the fate of a world teetering on collapse.",      image:"https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=600&q=80" },
  { id:7,  title:"Pulse Runner",          genre:"Platformer", rating:7.9, year:2024, playtime:"8–12h",     developer:"ByteJump",             description:"A rhythm-based precision platformer where every jump and dash is synchronised to a procedurally remixed EDM soundtrack. Levels change with the music.",              image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80" },
  { id:8,  title:"Depths: Abyss Zero",    genre:"Survival",   rating:8.7, year:2023, playtime:"40–60h",    developer:"DeepSea Digital",      description:"Survive the crushing darkness of a submerged alien ocean. Craft submarines, manage oxygen, and uncover the truth behind the ancient structure 10km below.",         image:"https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=600&q=80" },
  { id:9,  title:"Shattered Loop",        genre:"Puzzle",     rating:9.0, year:2024, playtime:"12–18h",    developer:"Fractal Forge",        description:"A mind-bending puzzle game about time loops and causality. Every solution creates new problems. Every timeline holds a fragment of the truth you seek.",            image:"https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=80" },
  { id:10, title:"Warband: Forsaken",     genre:"Strategy",   rating:8.4, year:2023, playtime:"50–80h",    developer:"Ironveil Studios",     description:"Lead a band of mercenaries across a shattered continent. Real-time tactical battles, deep base-building, and a branching political web of betrayal await.",         image:"https://images.unsplash.com/photo-1536599018102-9f803c140fc1?w=600&q=80" }
];

/* ================================================================
   STATE
================================================================ */
let wishlist        = new Set();       // Stores game IDs added to wishlist
let activeSidebarId = null;            // Currently open game ID in sidebar
let filteredGames   = [...GAMES];      // Games after genre/search filter
let activeGenre     = "All";           // Current genre filter

/* ================================================================
   UTILITY — genre accent colour
================================================================ */
function genreColor(genre) {
  const map = {
    "Action RPG": "#1e78c8",
    "Shooter":    "#0891b2",
    "Horror":     "#0369a1",
    "Strategy":   "#d97706",
    "Racing":     "#e11d6a",
    "Platformer": "#0ea5e9",
    "Survival":   "#059669",
    "Puzzle":     "#7c3aed"
  };
  return map[genre] || "#1e78c8";
}

// Show temporary floating notification
function showToast(icon, message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("out");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 3200);
}

// Simulate loading screen, then init everything
window.addEventListener("load", function () {
  setTimeout(function () {
    document.getElementById("loader").classList.add("hidden");
    const app = document.getElementById("app");
    app.setAttribute("aria-hidden", "false");
    app.classList.add("visible");
    initParticles();          // Start animated starfield
    renderGenreChips();       // Build filter buttons
    renderGrid(GAMES);        // Display all games
    initScrollObserver();     // Watch for scroll-triggered animations
  }, 2000);
});

// Animated starfield background
function initParticles() {
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  let W, H, stars;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeStar() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  Math.random() * 1.4 + 0.3,
      a:  Math.random() * 0.4,
      da: (Math.random() - 0.5) * 0.006,
      vx: (Math.random() - 0.5) * 0.06,
      vy: (Math.random() - 0.5) * 0.06
    };
  }

  function init() {
    resize();
    stars = [];
    for (let i = 0; i < 160; i++) stars.push(makeStar());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let s of stars) {
      s.x = (s.x + s.vx + W) % W;
      s.y = (s.y + s.vy + H) % H;
      s.a = Math.max(0.03, Math.min(0.45, s.a + s.da));
      if (s.a <= 0.03 || s.a >= 0.45) s.da *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(30,120,200,${s.a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  init();
  draw();
  window.addEventListener("resize", resize);
}

// Create genre filter chips from unique genres
function renderGenreChips() {
  const genres = ["All"];
  const seen = {};
  GAMES.forEach(g => { if (!seen[g.genre]) { genres.push(g.genre); seen[g.genre] = true; } });

  const container = document.getElementById("genre-filters");
  container.innerHTML = "";

  genres.forEach(genre => {
    const btn = document.createElement("button");
    btn.className = "genre-chip" + (genre === activeGenre ? " active" : "");
    btn.textContent = genre;
    btn.dataset.genre = genre;

    btn.addEventListener("click", function () {
      activeGenre = genre;
      document.querySelectorAll(".genre-chip").forEach(c => c.classList.toggle("active", c.dataset.genre === genre));
      applyFilters();   // Re-filter and re-render grid
    });

    container.appendChild(btn);
  });
}

// Search form submit: basic validation
document.getElementById("search-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("search-input");
  const msg = document.getElementById("validation-msg");
  const val = input.value.trim();

  // Reject search if it contains no letters (e.g., only symbols/numbers)
  if (val.length > 0 && /^[^a-zA-Z]+$/.test(val)) {
    input.classList.add("invalid");
    msg.textContent = "⚠ Please enter letters to search by title or genre.";
    return;
  }

  input.classList.remove("invalid");
  msg.textContent = "";
  applyFilters();
});

// Real-time filtering on input change
document.getElementById("search-input").addEventListener("input", function () {
  document.getElementById("search-input").classList.remove("invalid");
  document.getElementById("validation-msg").textContent = "";
  applyFilters();
});

// Apply genre + search filters to global filteredGames and re-render
function applyFilters() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  filteredGames = GAMES.filter(g => {
    const matchGenre = activeGenre === "All" || g.genre === activeGenre;
    const matchQuery = !query ||
      g.title.toLowerCase().includes(query) ||
      g.genre.toLowerCase().includes(query) ||
      g.developer.toLowerCase().includes(query);
    return matchGenre && matchQuery;
  });
  renderGrid(filteredGames);
}

// Render game cards into grid, show "no results" if empty
function renderGrid(games) {
  const grid = document.getElementById("game-grid");
  const noRes = document.getElementById("no-results");
  const countEl = document.getElementById("catalog-count");

  grid.innerHTML = "";
  countEl.textContent = `${games.length} / ${GAMES.length} titles`;

  if (games.length === 0) {
    noRes.classList.add("visible");
    return;
  }
  noRes.classList.remove("visible");

  games.forEach((game, idx) => grid.appendChild(buildCard(game, idx)));

  initScrollObserver();  // Re-attach scroll animations for new cards
  checkLayout();         // Adjust grid/list layout based on screen width
}

// Attach mouse-move parallax effect to card cover image
function attachParallaxToCard(card) {
  const cover = card.querySelector('.card-cover');
  const img = cover.querySelector('.card-cover-img');
  if (!cover || !img) return;

  cover.addEventListener('mouseleave', () => img.style.transform = 'translate(0, 0) scale(1.02)');
  cover.addEventListener('mousemove', (e) => {
    const { left, top, width, height } = cover.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5;
    const y = (e.clientY - top) / height - 0.5;
    img.style.transform = `translate(${x * 12}px, ${y * 8}px) scale(1.05)`;
  });
}

// Create a single game card DOM element
function buildCard(game, idx) {
  const col = genreColor(game.genre);
  const isWished = wishlist.has(game.id);

  const card = document.createElement("article");
  card.className = "game-card";
  card.dataset.id = game.id;
  card.dataset.idx = idx;
  card.tabIndex = 0;

  const badgeBg = col + "22";
  const badgeBorder = col + "55";

  card.innerHTML = `
    <div class="card-cover">
      <img class="card-cover-img" src="${game.image}" alt="${game.title}" loading="lazy" />
      <div class="card-cover-overlay"></div>
      <span class="card-genre-badge" style="background:${badgeBg};color:${col};border:1px solid ${badgeBorder}">${game.genre}</span>
      <span class="card-rating-badge">★ ${game.rating}</span>
      <div class="card-hover-info">
        <div class="hover-stat"><span class="hover-stat-label">Playtime</span><span class="hover-stat-val">${game.playtime}</span></div>
        <div class="hover-stat"><span class="hover-stat-label">Released</span><span class="hover-stat-val">${game.year}</span></div>
        <div class="hover-stat"><span class="hover-stat-label">Dev</span><span class="hover-stat-val" style="font-size:.78rem">${game.developer}</span></div>
      </div>
    </div>
    <div class="card-body">
      <h3 class="card-title">${game.title}</h3>
      <p class="card-desc">${game.description}</p>
      <div class="card-actions">
        <button class="btn-details">View Details</button>
        <button class="btn-wish${isWished ? ' active' : ''}">${isWished ? '♥' : '♡'}</button>
      </div>
    </div>
  `;

  attachParallaxToCard(card);

  // Event listeners
  card.querySelector(".btn-details").addEventListener("click", e => { e.stopPropagation(); openSidebar(game.id); });
  card.querySelector(".btn-wish").addEventListener("click", e => { e.stopPropagation(); toggleWishlist(game.id, e.currentTarget); });
  card.addEventListener("click", () => openSidebar(game.id));
  card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSidebar(game.id); } });

  return card;
}

// Add/remove game from wishlist, update UI and toast
function toggleWishlist(gameId, btnEl) {
  const game = GAMES.find(g => g.id === gameId);
  const countEl = document.getElementById("wishlist-count");

  if (wishlist.has(gameId)) wishlist.delete(gameId);
  else wishlist.add(gameId);

  const isActive = wishlist.has(gameId);
  showToast(isActive ? "💙" : "🩶", `<strong>${game.title}</strong> ${isActive ? "added to" : "removed from"} wishlist`);

  if (btnEl) {
    btnEl.textContent = isActive ? "♥" : "♡";
    btnEl.classList.toggle("active", isActive);
  }

  countEl.textContent = wishlist.size;
  countEl.classList.remove("bump");
  void countEl.offsetWidth;  // Force reflow to restart animation
  countEl.classList.add("bump");

  if (activeSidebarId === gameId) syncSidebarWishBtn();
}

// Open detailed sidebar for a specific game
function openSidebar(gameId) {
  const game = GAMES.find(g => g.id === gameId);
  if (!game) return;

  activeSidebarId = gameId;

  // Populate sidebar content
  document.getElementById("sidebar-cover").src = game.image;
  document.getElementById("sidebar-cover").alt = game.title;
  document.getElementById("sidebar-genre").textContent = "// " + game.genre;
  document.getElementById("sidebar-genre").style.color = genreColor(game.genre);
  document.getElementById("sidebar-title").textContent = game.title;
  document.getElementById("sidebar-rating").textContent = "★ " + game.rating;
  document.getElementById("sidebar-year").textContent = game.year;
  document.getElementById("sidebar-playtime").textContent = game.playtime;
  document.getElementById("sidebar-dev").textContent = game.developer;
  document.getElementById("sidebar-desc").textContent = game.description;

  syncSidebarWishBtn();
  resetVideo();   // Reset trailer video when opening new game

  // Highlight selected card
  document.querySelectorAll(".game-card").forEach(c => c.classList.toggle("selected", parseInt(c.dataset.id) === gameId));

  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebar-overlay").classList.add("open");
  document.getElementById("sidebar").focus();

  // Show keyboard hint temporarily
  const hint = document.getElementById("kbd-hint");
  hint.classList.add("visible");
  clearTimeout(hint._hintTimer);
  hint._hintTimer = setTimeout(() => hint.classList.remove("visible"), 3000);
}

// Close sidebar and remove highlights
function closeSidebar() {
  activeSidebarId = null;
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-overlay").classList.remove("open");
  pauseVideo();
  document.querySelectorAll(".game-card").forEach(c => c.classList.remove("selected"));
}

// Sync wishlist button state in sidebar
function syncSidebarWishBtn() {
  const btn = document.getElementById("sidebar-wish-btn");
  const isActive = wishlist.has(activeSidebarId);
  btn.textContent = isActive ? "♥ In Wishlist" : "♥ Add to Wishlist";
  btn.classList.toggle("active", isActive);
}

// Sidebar close handlers
document.getElementById("sidebar-close").addEventListener("click", closeSidebar);
document.getElementById("sidebar-overlay").addEventListener("click", closeSidebar);

// Sidebar wishlist button handler
document.getElementById("sidebar-wish-btn").addEventListener("click", function () {
  if (activeSidebarId !== null) toggleWishlist(activeSidebarId, null);
});

// Keyboard shortcuts: K to open sidebar on first game, ESC to close, arrow keys to navigate
document.addEventListener("keydown", function (e) {
  if (e.key === "k" || e.key === "K") {
    if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") return;
    if (!document.getElementById("sidebar").classList.contains("open") && filteredGames.length > 0) {
      e.preventDefault();
      openSidebar(filteredGames[0].id);
      showToast("⌨️", "Sidebar opened with K key");
    }
    return;
  }

  if (e.key === "Escape") {
    if (document.getElementById("sidebar").classList.contains("open")) {
      closeSidebar();
      showToast("⌨️", "Sidebar closed with ESC");
    }
    return;
  }

  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    e.preventDefault();
    navigateGames(1);
    return;
  }

  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    navigateGames(-1);
  }
});

// Navigate between games in sidebar (next/previous within filtered list)
function navigateGames(delta) {
  if (filteredGames.length === 0) return;

  let cur = -1;
  for (let i = 0; i < filteredGames.length; i++) {
    if (filteredGames[i].id === activeSidebarId) { cur = i; break; }
  }

  let next;
  if (cur === -1) next = delta > 0 ? 0 : filteredGames.length - 1;
  else next = (cur + delta + filteredGames.length) % filteredGames.length;

  openSidebar(filteredGames[next].id);
}

let scrollObserver;
// IntersectionObserver to add "in-view" class when cards scroll into view
function initScrollObserver() {
  if (scrollObserver) scrollObserver.disconnect();

  scrollObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = (parseInt(entry.target.dataset.idx) || 0) * 60;
        setTimeout(() => entry.target.classList.add("in-view"), delay);
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".game-card").forEach(card => scrollObserver.observe(card));
}

// Switch between grid and list layout on small screens
function checkLayout() {
  const grid = document.getElementById("game-grid");
  if (!grid) return;
  grid.classList.toggle("list-layout", window.innerWidth <= 640);
}

window.addEventListener("resize", checkLayout);

// Parallax effect on hero background
window.addEventListener("scroll", function () {
  const el = document.getElementById("hero-parallax");
  if (el) el.style.transform = `translateY(${window.pageYOffset * 0.45}px)`;
}, { passive: true });

// Reset trailer video to beginning
function resetVideo() {
  const video = document.getElementById("game-video");
  video.pause();
  video.currentTime = 0;
  document.getElementById("video-overlay").classList.remove("hidden");
  document.getElementById("video-ended-overlay").classList.remove("visible");
  document.getElementById("vc-status").textContent = "STOPPED";
}

function pauseVideo() {
  const video = document.getElementById("game-video");
  video.pause();
  document.getElementById("vc-status").textContent = "PAUSED";
}

// Video control buttons
document.getElementById("video-play-btn").addEventListener("click", () => {
  document.getElementById("game-video").play();
  document.getElementById("video-overlay").classList.add("hidden");
});

document.getElementById("video-replay-btn").addEventListener("click", () => {
  const video = document.getElementById("game-video");
  document.getElementById("video-ended-overlay").classList.remove("visible");
  video.currentTime = 0;
  video.play();
});

document.getElementById("vc-play").addEventListener("click", () => {
  document.getElementById("game-video").play();
  document.getElementById("video-overlay").classList.add("hidden");
  document.getElementById("video-ended-overlay").classList.remove("visible");
});

document.getElementById("vc-pause").addEventListener("click", pauseVideo);

// Update video control status based on events
document.getElementById("game-video").addEventListener("play", () => {
  document.getElementById("vc-status").textContent = "PLAYING";
  document.getElementById("video-overlay").classList.add("hidden");
});

document.getElementById("game-video").addEventListener("pause", () => {
  if (!document.getElementById("game-video").ended) {
    document.getElementById("vc-status").textContent = "PAUSED";
  }
});

document.getElementById("game-video").addEventListener("ended", () => {
  document.getElementById("vc-status").textContent = "FINISHED";
  document.getElementById("video-ended-overlay").classList.add("visible");
  showToast("🎬", "Trailer finished — hit REPLAY to watch again");
});

// Wishlist navigation button: show summary toast
document.getElementById("wishlist-nav-btn").addEventListener("click", () => {
  if (wishlist.size === 0) {
    showToast("💙", "Your wishlist is empty. Add some games!");
  } else {
    const names = GAMES.filter(g => wishlist.has(g.id)).map(g => g.title).join(", ");
    showToast("📋", `Wishlist (${wishlist.size}): ${names}`);
  }
});

/* ================================================================
   NEWSLETTER SIGNUP FORM – SUBMIT EVENT WITH VALIDATION
================================================================ */
document.getElementById("signup-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const firstNameInput = document.getElementById("first-name");
  const lastNameInput = document.getElementById("last-name");
  const emailInput = document.getElementById("email");
  const termsCheckbox = document.getElementById("terms");
  const feedbackEl = document.getElementById("signup-feedback");

  const firstNameError = document.getElementById("first-name-error");
  const lastNameError = document.getElementById("last-name-error");
  const emailError = document.getElementById("email-error");
  const termsError = document.getElementById("terms-error");

  // Clear previous errors and styling
  [firstNameInput, lastNameInput, emailInput].forEach(input => input.classList.remove("invalid"));
  firstNameError.textContent = "";
  lastNameError.textContent = "";
  emailError.textContent = "";
  termsError.textContent = "";
  feedbackEl.textContent = "";
  feedbackEl.className = "form-feedback";

  const firstName = firstNameInput.value.trim();
  const lastName = lastNameInput.value.trim();
  const email = emailInput.value.trim();
  const termsAccepted = termsCheckbox.checked;

  let isValid = true;

  // First name validation
  if (firstName === "") {
    firstNameInput.classList.add("invalid");
    firstNameError.textContent = "First name is required.";
    isValid = false;
  } else if (firstName.length < 2) {
    firstNameInput.classList.add("invalid");
    firstNameError.textContent = "First name must be at least 2 characters.";
    isValid = false;
  }

  // Last name validation
  if (lastName === "") {
    lastNameInput.classList.add("invalid");
    lastNameError.textContent = "Last name is required.";
    isValid = false;
  } else if (lastName.length < 2) {
    lastNameInput.classList.add("invalid");
    lastNameError.textContent = "Last name must be at least 2 characters.";
    isValid = false;
  }

  // Email validation (basic regex)
  if (email === "") {
    emailInput.classList.add("invalid");
    emailError.textContent = "Email address is required.";
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailInput.classList.add("invalid");
    emailError.textContent = "Please enter a valid email address (e.g., name@example.com).";
    isValid = false;
  }

  // Terms checkbox validation
  if (!termsAccepted) {
    termsError.textContent = "You must agree to receive news and offers.";
    isValid = false;
  }

  if (!isValid) {
    feedbackEl.textContent = "⚠️ Please fix the errors above.";
    feedbackEl.classList.add("error");
    return;
  }

  // Success: show feedback and reset form
  feedbackEl.textContent = "✅ Thanks for subscribing! You're now part of the NEXUS.";
  feedbackEl.classList.add("success");
  showToast("📧", `Welcome, ${firstName}! You're now on the NEXUS list.`);

  firstNameInput.value = "";
  lastNameInput.value = "";
  emailInput.value = "";
  termsCheckbox.checked = false;
});