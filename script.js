const preloader = document.getElementById('preloader');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const bg = document.getElementById('bgImage');
const overlay = document.getElementById('lightOverlay');
const datetimeEl = document.getElementById('datetime');
const dateEl = datetimeEl.querySelector('.date');
const timeEl = datetimeEl.querySelector('.time');
const quoteEl = document.getElementById('quote');
const authorEl = document.getElementById('author');
const meBtn = document.getElementById('meBtn');
const contactBtn = document.getElementById('contactBtn');
const bioSection = document.getElementById('bioSection');
const contactSection = document.getElementById('contactSection');
const contactForm = document.getElementById('contactForm');
const quotesContainer = document.querySelector('.quotes-container');
const nameHeader = document.querySelector('.left h1');
const tagsInfo = document.querySelector('.left .info');
const projectsBtn = document.getElementById('projectsBtn');
const projectsSection = document.getElementById('projectsSection');
const projectsGrid = document.getElementById('projectsGrid');

// Konfiguracja GitHub API
const GITHUB_USERNAME = 'kimpeek96'; // Twój username
const GITHUB_REPO_ISSUES = 'contact-messages'; // Repo na issues z formularza (utwórz je!)
const GITHUB_PAT = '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'; // Wstaw swój token tutaj (ukryj na prod!)
const GITHUB_API_BASE = 'https://api.github.com';

// Bio functions (bez zmian)
function showBio() {
  if (contactSection.classList.contains('show')) closeContact();
  if (projectsSection.classList.contains('show')) closeProjects();
  setTimeout(() => bioSection.classList.add('show'), 500);
}
function closeBio() { bioSection.classList.remove('show'); }

// Contact functions (bez zmian)
function showContact() {
  if (bioSection.classList.contains('show')) closeBio();
  if (projectsSection.classList.contains('show')) closeProjects();
  setTimeout(() => contactSection.classList.add('show'), 500);
}
function closeContact() { contactSection.classList.remove('show'); }

// Projects functions
function showProjects() {
  if (bioSection.classList.contains('show')) closeBio();
  if (contactSection.classList.contains('show')) closeContact();
  document.body.style.overflow = 'hidden';
  loadProjects(); // Pobierz i wyświetl projekty
  setTimeout(() => projectsSection.classList.add('show'), 500);
}
function closeProjects() {
  projectsSection.classList.remove('show');
  document.body.style.overflow = '';
}

// Ładuj projekty z GitHub API
async function loadProjects() {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`, {
      headers: {
        'Authorization': `token ${GITHUB_PAT}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (!response.ok) throw new Error('Błąd pobierania repo');
    const repos = await response.json();
    projectsGrid.innerHTML = ''; // Wyczyść grid
    repos.forEach((repo, index) => {
      const card = document.createElement('div');
      card.className = 'project-card';
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.innerHTML = `
        <svg class="project-icon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
        <h3>${repo.name}</h3>
        <p>${repo.description || 'Brak opisu'} (${repo.language || 'Nieznany język'})</p>
        <a href="${repo.html_url}" target="_blank" class="project-link">View on GitHub</a>
      `;
      projectsGrid.appendChild(card);
      // Animacja wejścia (jak w CSS)
      setTimeout(() => {
        card.style.transition = 'opacity 0.6s, transform 0.6s';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 100);
    });
  } catch (error) {
    console.error('Błąd GitHub API:', error);
    projectsGrid.innerHTML = '<p class="project-card" style="text-align:center;">Błąd ładowania projektów. Sprawdź token/konto.</p>';
  }
}

// Obsługa formularza - Tworzenie issue via GitHub API
// Obsługa formularza - Tworzenie issue via GitHub API z animacjami sukcesu/błędu
async function handleFormSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const message = document.getElementById('message').value;
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const formWrapper = contactForm.parentNode; // Kontener dla komunikatów

  // Wyłącz przycisk podczas wysyłania
  submitBtn.disabled = true;
  submitBtn.textContent = 'Wysyłanie...';

  // Ukryj poprzednie komunikaty
  const existingSuccess = formWrapper.querySelector('.success-message');
  const existingError = formWrapper.querySelector('.error-message');
  if (existingSuccess) existingSuccess.remove();
  if (existingError) existingError.remove();

  const issueData = {
    title: `Wiadomość od ${name} (${email})`,
    body: `**Imię:** ${name}\n**Email:** ${email}\n**Wiadomość:**\n${message}\n\n---\n[Wyślij z portfolio]`
  };

  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${GITHUB_USERNAME}/${GITHUB_REPO_ISSUES}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `token ${GITHUB_PAT}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(issueData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Błąd API: ${errorData.message}`);
    }

    const issue = await response.json();

    // Sukces: Ukryj formularz i pokaż animowany komunikat
    contactForm.style.display = 'none';
    let successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.innerHTML = `Dzięki, ${name}! Twoja wiadomość została wysłana jako issue #${issue.number} na GitHub.`;
    formWrapper.appendChild(successMsg);
    successMsg.classList.add('show');

    // Po 5s: Ukryj komunikat i zresetuj formularz
    setTimeout(() => {
      successMsg.classList.remove('show');
      setTimeout(() => {
        successMsg.remove();
        contactForm.style.display = 'flex';
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }, 400);
    }, 5000);

  } catch (error) {
    console.error('Błąd wysyłania:', error);

    // Błąd: Pokaż animowany komunikat błędu (nie ukrywaj formularza)
    let errorMsg = document.createElement('div');
    errorMsg.className = 'error-message';
    errorMsg.innerHTML = `Błąd: ${error.message}. Spróbuj ponownie.`;
    formWrapper.appendChild(errorMsg);
    errorMsg.classList.add('show');

    // Po 5s: Ukryj komunikat błędu
    setTimeout(() => {
      errorMsg.classList.remove('show');
      setTimeout(() => errorMsg.remove(), 400);
    }, 5000);

    // Przywróć przycisk natychmiast
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
}

// Event listeners (bez zmian + nowe)
meBtn.addEventListener('click', showBio);
contactBtn.addEventListener('click', showContact);
projectsBtn.addEventListener('click', showProjects);
contactForm.addEventListener('submit', handleFormSubmit);

projectsSection.addEventListener('click', (e) => {
  if (e.target === projectsSection) closeProjects();
});

// Reszta kodu bez zmian (preloader, bg, mousemove, quotes, datetime, etc.)
// ... (wklej resztę z oryginalnego script.js, np. preloader, quotes, etc.)

// Przykład: Dodaj na końcu oryginalnego kodu
const fbUrl = "https://scontent.fktw6-1.fna.fbcdn.net/v/t1.6435-9/81819503_1628600247293779_3658378972942565376_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=BV-1oBsM6vgQ7kNvwHrqGb1&_nc_oc=AdkU5tHkOYhvP7zUE_gl5ABIfvqSx4Wx-8JPGSxf6dEdQ-RIpuWaUR3IUnHVZYdEiIQXCnYP-ONE4B6yvZc5-J0S&_nc_zt=23&_nc_ht=scontent.fktw6-1.fna&_nc_gid=qqwGp9J9X1hfE-sv5WFj3Q&oh=00_AfhLsvUTpAgO-FGaqny2JoEOrbSuqk1blu2YB2wjlLLVGw&oe=69388F2F";

fetch(fbUrl, { method: 'HEAD' })
  .then(response => { 
    if (response.ok) {
      bg.src = fbUrl;
      bg.style.opacity = '0.9';
    } else {
      bg.src = 'me.png';
    }
  })
  .catch(() => { 
    bg.src = 'me.png';
    bg.style.opacity = '0.9';
  });

document.addEventListener('mousemove', e => {
  const x = (e.clientX / window.innerWidth) * 100;
  const y = (e.clientY / window.innerHeight) * 100;
  overlay.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255,0,90,0.15), rgba(0,0,0,0) 60%)`;
});

document.addEventListener('mouseleave', () => {
  overlay.style.background = `radial-gradient(circle at 50% 50%, rgba(255,0,90,0.05), rgba(0,0,0,0) 60%)`;
  setTimeout(() => {
    overlay.style.background = `radial-gradient(circle at 50% 50%, rgba(255,0,90,0.15), rgba(0,0,0,0) 60%)`;
  }, 500);
});

const quotes = [
  { text: 'The quieter you become, the more you can hear.', author: 'Ram Dass' },
  { text: 'I have no special talents. I am only passionately curious.', author: 'Albert Einstein' },
  { text: 'True wisdom is knowing that you know nothing', author: 'Sokrates' },
  { text: 'A mistake is always the first step toward discovery.', author: 'James Joyce' },
  { text: 'Spend your time wisely, because you dont have much of it.', author: 'Justyna Adach' },
  { text: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' }
];

let quoteIndex = 0;

function typeQuote(text, author, i = 0) {
  if (i < text.length) {
    const char = text[i];
    const span = document.createElement('span');
    span.textContent = char;
    span.style.opacity = '0';
    span.style.transition = 'opacity 0.2s ease-out';
    quoteEl.appendChild(span);
    setTimeout(() => {
      span.style.opacity = '1';
      typeQuote(text, author, i + 1);
    }, 60);
  } else {
    setTimeout(() => {
      authorEl.textContent = `— ${author}`;
      authorEl.classList.add('visible');
      setTimeout(() => {
        authorEl.classList.remove('visible');
        fadeOutQuote();
      }, 4000);
    }, 200);
  }
}

function fadeOutQuote() {
  quoteEl.classList.add('fade-out');
  authorEl.classList.add('fade-out');
  requestAnimationFrame(() => {
    setTimeout(() => {
      quoteEl.classList.remove('fade-out');
      authorEl.classList.remove('fade-out');
      while (quoteEl.firstChild) {
        quoteEl.removeChild(quoteEl.firstChild);
      }
      showNextQuote();
    }, 500);
  });
}

function showNextQuote() {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  quoteEl.textContent = '';
  authorEl.textContent = '';
  typeQuote(quotes[quoteIndex].text, quotes[quoteIndex].author);
}

function syncQRWidth() {
  const header = document.getElementById('kimHeader');
  const qr = document.getElementById('qrBox');
  const info = document.getElementById('infoBox');
  if(header && qr && info) {
    const headerWidth = header.offsetWidth;
    qr.style.width = headerWidth + 'px';
    info.style.maxWidth = headerWidth + 'px';
  }
}

function updateDateTime() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  dateEl.textContent = now.toLocaleDateString('pl-PL', { year: 'numeric', month: '2-digit', day: '2-digit' });
  timeEl.textContent = `${timeString} Poland, Warsaw`;
}

setInterval(updateDateTime, 1000);
updateDateTime();

window.addEventListener('load', () => {
  syncQRWidth();
  bg.style.opacity = '0.9';
  quoteEl.style.opacity = '1';
  typeQuote(quotes[quoteIndex].text, quotes[quoteIndex].author);
});
window.addEventListener('resize', syncQRWidth);

// Preloader (bez zmian)
preloader.classList.add('show');
let progress = 0;
const progressInterval = setInterval(() => {
  progress += Math.random() * 5 + 2;
  if (progress >= 100) {
    progress = 100;
    clearInterval(progressInterval);
    setTimeout(() => {
      preloader.classList.add('hide');
      setTimeout(() => preloader.remove(), 500);
    }, 300);
  }
  progressFill.style.width = progress + '%';
  progressText.textContent = Math.floor(progress) + '%';
}, 50);