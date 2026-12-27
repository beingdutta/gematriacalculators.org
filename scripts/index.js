function copyValue(valueId, notificationId) {
    const text = document.getElementById(valueId).textContent;
    const notif = document.getElementById(notificationId);
    if (!text || !notif) return;

    navigator.clipboard.writeText(text)
      .then(() => {
        notif.style.display = 'block';
        setTimeout(() => notif.style.display = 'none', 2000);
      })
      .catch(err => console.error('Copy failed:', err));
}

const hebrewMap = {
    'A':1, 'B':2, 'C':3, 'D':4, 'E':5, 'F':6, 'G':7, 'H':8, 'I':9, 'J':10,
    'K':10, 'L':20, 'M':30, 'N':40, 'O':50, 'P':60, 'Q':70, 'R':80, 'S':90,
    'T':100, 'U':200, 'V':300, 'W':400, 'X':500, 'Y':600, 'Z':700
};

function calculateGematria(word) {
    const upperWord = word.toUpperCase().replace(/[^A-Z]/g, '');
    let hebrew = 0, english = 0, simple = 0;
    let hebrewBreakdown = [], englishBreakdown = [], simpleBreakdown = [];

    upperWord.split('').forEach(char => {
        const hVal = hebrewMap[char] || 0;
        hebrew += hVal;
        hebrewBreakdown.push(`${char}:${hVal}`);

        const sVal = char.charCodeAt(0) - 64;
        simple += sVal;
        simpleBreakdown.push(`${char}:${sVal}`);

        const eVal = sVal * 6;
        english += eVal;
        englishBreakdown.push(`${char}:${eVal}`);
    });

    return {
        hebrew: {total: hebrew, breakdown: hebrewBreakdown},
        english: {total: english, breakdown: englishBreakdown},
        simple: {total: simple, breakdown: simpleBreakdown}
    };
}

let loadingInterval = null;

// Default English phrases. This will be overridden if language-specific phrases are provided.
const defaultLoadingPhrases = [
    "Translating words into numbers...",
    "Summoning the codes of creation...",
    "Decoding the hidden numerical patterns...",
    "Aligning letters with divine values...",
    "Calculating your gematria sequence...",
    "Tracing the vibrational sum of your name...",
    "Revealing the secret meaning in numbers..."
  ];


function stopLoadingMessages() {
    clearInterval(loadingInterval);
    document.getElementById('loadingMessage').textContent = '';
}

function calculate() {
    const inputEl = document.getElementById('inputText');
    const query   = inputEl.value.trim();
    if (!query) {
      inputEl.classList.add('error');
      setTimeout(() => inputEl.classList.remove('error'), 6000);
      alert('Please enter some text to calculate!');
      return;
    }
  
    const loading = document.getElementById('loading');
    const resultDiv = document.querySelector('.result');
    const calculatorMain = document.querySelector('main.calculator');
    const globalFdbk = document.getElementById('globalFeedback');
    const header = document.querySelector('header.header');
  
    // show spinner immediately
    loading.style.display = 'flex';
    resultDiv.style.display = 'none'; // ensure results are hidden
    if (header) header.style.display = 'none';

    // Use language-specific phrases if available, otherwise use default English
    const loadingPhrases = window.GematriaLang?.loadingPhrases || defaultLoadingPhrases;

    let i = 0;
    const phraseEl = document.getElementById('loadingMessage');
    phraseEl.textContent = loadingPhrases[i];
    loadingInterval = setInterval(() => {
        i = (i + 1) % loadingPhrases.length;
        phraseEl.textContent = loadingPhrases[i];
    }, 1500);
  
    // Simulate a short delay for UX, then perform client-side calculation
    setTimeout(() => {
        try {
          const data = calculateGematria(query);

          // totals
          document.getElementById('hebrewValue').textContent  = data.hebrew.total;
          document.getElementById('englishValue').textContent = data.english.total;
          document.getElementById('simpleValue').textContent  = data.simple.total;

          // breakdowns
          document.getElementById('hebrewBreakdown').innerHTML  = 'Calculation: ' + data.hebrew.breakdown.join(' + ');
          document.getElementById('englishBreakdown').innerHTML = 'Calculation: (' + data.simple.breakdown.join(' + ') + ') × 6';
          document.getElementById('simpleBreakdown').innerHTML  = 'Calculation: ' + data.simple.breakdown.join(' + ');

          // Update Result Header
          const resultHeader = document.getElementById('resultHeader');
          if (resultHeader) {
             const prefix = window.GematriaLang?.resultHeaderPrefix || "Gematria Output for: ";
             const safeQuery = query.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
             resultHeader.innerHTML = `${prefix} <span style="color: var(--primary-color);">${safeQuery}</span>`;
          }

          // Hide calculator and show results
          calculatorMain.style.display = 'none';
          resultDiv.style.display = 'block';
          if (header) header.style.display = 'none';
          
          // Move tools section to result area
          document.getElementById('more-tools-original').style.display = 'none';
          document.getElementById('more-tools-result').style.display = 'block';

          // Show localized donation appeal after GDPR banner is dismissed
          scheduleDonatePrompt(resultDiv);

          globalFdbk.textContent  = '✓ Results calculated successfully!';
          globalFdbk.style.display = 'block';
          setTimeout(() => globalFdbk.style.display = 'none', 3000); // Shorter display for success
        } catch (err) {
          console.error('Client-side calculation error:', err);
          globalFdbk.textContent = '⚠️ Error calculating results';
          globalFdbk.style.display = 'block';
          setTimeout(() => globalFdbk.style.display = 'none', 3000);
        } finally {
          loading.style.display = 'none';
          stopLoadingMessages();
        }
    }, 800); // short UX delay for loading animation

  }

function calculateAgain() {
    const calculatorMain = document.querySelector('main.calculator');
    const resultDiv = document.querySelector('.result');
    const header = document.querySelector('header.header');
    
    resultDiv.style.display = 'none';
    calculatorMain.style.display = 'block';
    if (header) header.style.display = 'block';
    
    // Reset tools section to original area
    document.getElementById('more-tools-original').style.display = 'block';
    document.getElementById('more-tools-result').style.display = 'none';
    
    // Optional: scroll to the top of the calculator and focus the input
    calculatorMain.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('inputText').focus();
}

function clearInput() {
    document.getElementById('inputText').value = '';
    document.querySelector('.result').style.display = 'none';
    document.getElementById('loading').style.display = 'none';
    stopLoadingMessages();
    
    // Reset tools section to original area
    document.getElementById('more-tools-original').style.display = 'block';
    document.getElementById('more-tools-result').style.display = 'none';
}

function toggleMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    const body = document.body;
    navLinks.classList.toggle('active');
    body.classList.toggle('menu-open');
}

function initMobileNavigation() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        // Handle clicking the hamburger button
        menuToggle.addEventListener('click', (event) => {
            event.stopPropagation(); // Prevent this click from immediately closing the menu
            toggleMobileMenu();
        });

        // Add listener to close menu when clicking outside of it
        document.addEventListener('click', (event) => {
            const isClickInside = navLinks.contains(event.target) || menuToggle.contains(event.target);
            if (navLinks.classList.contains('active') && !isClickInside) {
                toggleMobileMenu();
            }
        });

        // Handle submenu toggling for mobile nav
        navLinks.querySelectorAll('.nav-dropdown-toggle').forEach(toggle => {
            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                const parentDropdown = this.closest('.nav-dropdown');
                if (parentDropdown) {
                    parentDropdown.classList.toggle('open');
                }
            });
        });
    }
}

function openLangPopup() {
    const langPopup = document.querySelector('.lang-popup');
    langPopup.style.display = 'flex'; // Use flex to activate it
    setTimeout(() => langPopup.classList.add('active'), 10); // Add active class for transition
    document.body.classList.add('menu-open');

    // Close the main mobile menu if it's open
    const navLinks = document.querySelector('.nav-links');
    if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
    }
}

function closeLangPopup() {
    const langPopup = document.querySelector('.lang-popup');
    langPopup.classList.remove('active');
    setTimeout(() => langPopup.style.display = 'none', 300); // Hide after transition
    document.body.classList.remove('menu-open');
}

function initLanguagePopup() {
    const langPopup = document.querySelector('.lang-popup');
    if (langPopup) {
        langPopup.addEventListener('click', function(event) {
            if (event.target === this) {
                closeLangPopup();
            }
        });
    }
}

function toggleTheme() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);

  // Swap header image immediately
  const headerImage = document.getElementById('themeLogo');
  if (headerImage) {
    if (newTheme === 'dark') {
      headerImage.src = '/assets/talisman-wh-header-icon.png';
    } else {
      headerImage.src = '/assets/talisman-header-icon.png';
    }
  }

  // Swap theme toggle icon
  document.querySelectorAll('.theme-toggle').forEach(button => {
    const sunIcon = button.querySelector('.icon-sun');
    const moonIcon = button.querySelector('.icon-moon');
    if (sunIcon && moonIcon) {
      if (newTheme === 'dark') {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
      } else {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
      }
    }
  });
}

function sendFeedback(emoji) {
    const feedbackMessage = document.getElementById('feedbackMessage');
    feedbackMessage.textContent = "Thanks for your feedback!";
    feedbackMessage.style.display = 'block';
    
    setTimeout(() => {
        feedbackMessage.style.display = 'none';
    }, 2000);
    
    console.log('User feedback:', emoji);
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    if (faqItem) {
        faqItem.classList.toggle('active');
    }
}

// Initialize mobile features
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme on page load
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  // Update theme toggle icon to reflect the current theme
  document.querySelectorAll('.theme-toggle').forEach(button => {
    const sunIcon = button.querySelector('.icon-sun');
    const moonIcon = button.querySelector('.icon-moon');
    if (sunIcon && moonIcon) {
      sunIcon.style.display = (savedTheme === 'light') ? 'block' : 'none';
      moonIcon.style.display = (savedTheme === 'dark') ? 'block' : 'none';
    }
  });

  // Update logo based on theme
  const headerImage = document.getElementById('themeLogo');
  if (headerImage) {
    if (savedTheme === 'dark') {
      headerImage.src = '/assets/talisman-wh-header-icon.png';
    } else {
      headerImage.src = '/assets/talisman-header-icon.png';
    }
  }

  initMobileNavigation();
  initLanguagePopup();

  // Add event listeners for all FAQ questions
  document.querySelectorAll('.faq-question').forEach(question => {
      question.addEventListener('click', () => {
          toggleFAQ(question);
      });
  });
});

// For PDF Generation.
function generatePDFContent(input, results) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const mainBlue = [44, 62, 80]; // Table header & branding color

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Gematria Calculator Results', 15, 20);

    // Date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 27);

    // Input Text
    doc.setFontSize(14); // Increased size
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...mainBlue); // Same shade of blue
    doc.text(`Input Text: ${input}`, 15, 45);

    // Reset before table
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    // Results Table
    doc.autoTable({
        startY: 50,
        head: [['Type', 'Value', 'Calculation']],
        body: [
            ['Hebrew Gematria', results.hebrew.total, results.hebrew.breakdown.join(' + ')],
            ['English Gematria', results.english.total, `(${results.simple.breakdown.join(' + ')}) × 6`],
            ['Simple Gematria', results.simple.total, results.simple.breakdown.join(' + ')]
        ],
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: mainBlue },
        columnStyles: {
            0: { fontStyle: 'bold' },
            1: { cellWidth: 30 },
            2: { cellWidth: 120 }
        }
    });

    // Footer note directly after table
    let y = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14); // Increased from 10
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(80, 80, 80);
    doc.text('Generated by gematriacalculators.org', 15, y);

    return doc;
}



// Update calculateAndDownload function
function calculateAndDownload() {
    const input = document.getElementById('inputText');
    const value = input.value.trim();
    const globalFeedback = document.getElementById('globalFeedback');
    
    if(!value) {
        input.classList.add('error');
        setTimeout(() => input.classList.remove('error'), 500);
        alert('Please enter some text to calculate!');
        return;
    }

    const loading = document.getElementById('loading');
    loading.style.display = 'flex';
    
    setTimeout(() => {
        try {
            const results = calculateGematria(value);
            const doc = generatePDFContent(value, results);
            doc.save(`gematria-result-${value}.pdf`);
            
            // Show global feedback
            globalFeedback.textContent = "✓ PDF downloaded successfully!";
            globalFeedback.style.display = 'block';
            setTimeout(() => {
                globalFeedback.style.display = 'none';
            }, 3000);
            
        } catch (error) {
            console.error('PDF generation failed:', error);
            globalFeedback.textContent = "⚠️ Error generating PDF";
            globalFeedback.style.display = 'block';
            setTimeout(() => {
                globalFeedback.style.display = 'none';
            }, 3000);
        } finally {
            loading.style.display = 'none';
            stopLoadingMessages();
        }
    }, 3000);
}

// Ticker population & click handler
document.addEventListener('DOMContentLoaded', () => {
    const recent = [
      "letters alight with secret numbers",
      "each word a cipher of cosmic design",
      "where value meets vibration of language",
      "words transformed into the geometry of meaning",
      "in every phrase the hidden sum of truth",
      "from syllable to number, mystery unfolds",
      "discover the numeric heartbeat of each name",
      "your words mapped in the lattice of ratios",
      "the ciphered code behind everyday speech",
      "echoes of creation in each calculated value",
      "numbers whisper the language of meaning",
      "every name holds a hidden sum of light",
      "beneath letters the cipher of creation pulses",
      "in each symbol the architecture of truth",
      "words dancing upon the grid of cosmic code",
      "the secret measure woven into speech",
      "letters become keys to ancient numerals",
      "the silent symphony of numbers reveals itself",
      "in the calculus of names the universe listens",
      "echoes of meaning inscribed in numeric form"
    ];
    
    function initializeTicker() {
        const list = document.querySelector('.ticker__list');
        if (!list) return;
        
        // Clear existing content
        list.innerHTML = '';
        
        // Create three sets of items for seamless infinite scroll
        const items = [...recent, ...recent, ...recent];
        
        items.forEach(text => {
            const card = document.createElement('div');
            card.className = 'ticker__item';
            card.textContent = text;
            card.addEventListener('click', () => {
                const input = document.getElementById('inputText');
                input.value = text;
                input.focus();
            });
            list.appendChild(card);
        });
        
        // Reset animation when it completes
        const handleAnimationEnd = () => {
            list.style.animation = 'none';
            list.offsetHeight; // Trigger reflow
            list.style.animation = null;
        };
        
        list.addEventListener('animationend', handleAnimationEnd);
    }
    
    // Initialize ticker
    initializeTicker();
    
    // Reinitialize ticker if it becomes hidden (e.g., tab switch)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            initializeTicker();
        }
    });
    
    // Reinitialize every 5 minutes as a fallback
    setInterval(initializeTicker, 300000);
});



/* ── Post-Calculation Donation Prompt (all language homepages) ── */
(function () {
  var DISMISS_KEY = 'donate_prompt_dismissed_until';
  var observer = null;

  var COPY = {
    en: {
      title: 'Help Keep Us Running',
      body: 'Many visitors asked how they can support our work. We are running short of funds to keep up with the server costs — we truly need your help, and if no help is received, we will be shutting down soon. Even a small contribution helps keep this free tool alive.',
      cta: 'Donate via PayPal',
      dismiss: 'Maybe later'
    },
    de: {
      title: 'Hilf uns, online zu bleiben',
      body: 'Viele Besucher haben gefragt, wie sie unsere Arbeit unterstützen können. Uns gehen die Mittel für die Serverkosten aus — wir brauchen dringend deine Hilfe, sonst müssen wir die Seite bald abschalten. Schon ein kleiner Beitrag hilft, dieses kostenlose Tool zu erhalten.',
      cta: 'Über PayPal spenden',
      dismiss: 'Vielleicht später'
    },
    es: {
      title: 'Ayúdanos a seguir en línea',
      body: 'Muchos visitantes nos preguntaron cómo apoyar nuestro trabajo. Nos estamos quedando sin fondos para cubrir los costos del servidor — necesitamos tu ayuda urgentemente o tendremos que cerrar pronto. Incluso una pequeña contribución mantiene viva esta herramienta gratuita.',
      cta: 'Donar con PayPal',
      dismiss: 'Quizás más tarde'
    },
    it: {
      title: 'Aiutaci a restare online',
      body: 'Molti visitatori ci hanno chiesto come sostenere il nostro lavoro. Stiamo finendo i fondi per i costi del server — abbiamo davvero bisogno del tuo aiuto, altrimenti dovremo chiudere presto. Anche un piccolo contributo aiuta a mantenere gratuito questo strumento.',
      cta: 'Dona con PayPal',
      dismiss: 'Forse più tardi'
    },
    iw: {
      title: 'עזרו לנו להמשיך לפעול',
      body: 'מבקרים רבים שאלו כיצד ניתן לתמוך בעבודה שלנו. נגמר לנו התקציב לכיסוי עלויות השרת — אנחנו זקוקים לעזרתכם, ואם לא נקבל תמיכה ניאלץ לסגור את האתר בקרוב. אפילו תרומה קטנה תעזור לשמור על הכלי החינמי הזה.',
      cta: 'תרומה דרך PayPal',
      dismiss: 'אולי מאוחר יותר'
    },
    pl: {
      title: 'Pomóż nam dalej działać',
      body: 'Wielu odwiedzających pytało, jak mogą wesprzeć naszą pracę. Kończą nam się środki na utrzymanie serwera — bardzo potrzebujemy Twojej pomocy, w przeciwnym razie wkrótce będziemy musieli zamknąć stronę. Nawet mała wpłata pozwala utrzymać to darmowe narzędzie.',
      cta: 'Wesprzyj przez PayPal',
      dismiss: 'Może później'
    },
    pt: {
      title: 'Ajude-nos a continuar no ar',
      body: 'Muitos visitantes perguntaram como apoiar o nosso trabalho. Estamos ficando sem recursos para manter os custos do servidor — precisamos muito da sua ajuda, ou teremos que encerrar em breve. Até uma pequena contribuição mantém esta ferramenta gratuita viva.',
      cta: 'Doar via PayPal',
      dismiss: 'Talvez mais tarde'
    },
    ru: {
      title: 'Помогите нам оставаться онлайн',
      body: 'Многие посетители спрашивали, как поддержать нашу работу. У нас заканчиваются средства на оплату сервера — нам очень нужна ваша помощь, иначе нам придётся скоро закрыть сайт. Даже небольшой вклад поможет сохранить этот бесплатный инструмент.',
      cta: 'Поддержать через PayPal',
      dismiss: 'Может быть позже'
    },
    vi: {
      title: 'Giúp chúng tôi duy trì hoạt động',
      body: 'Nhiều người dùng đã hỏi cách ủng hộ dự án của chúng tôi. Chúng tôi đang thiếu kinh phí duy trì chi phí máy chủ — chúng tôi thực sự cần sự giúp đỡ của bạn, nếu không trang web sẽ phải sớm đóng cửa. Dù chỉ một khoản đóng góp nhỏ cũng giúp công cụ miễn phí này tiếp tục tồn tại.',
      cta: 'Ủng hộ qua PayPal',
      dismiss: 'Để sau'
    },
    zh: {
      title: '帮助我们继续运营',
      body: '许多访客询问如何支持我们的工作。我们目前缺少资金来支付服务器费用——我们非常需要您的帮助，如果得不到支持，网站可能很快就会关闭。哪怕是很小的资助也能帮助这个免费工具继续运行。',
      cta: '通过 PayPal 捐赠',
      dismiss: '以后再说'
    }
  };

  function getLang() {
    var m = window.location.pathname.match(/^\/(de|es|it|iw|pl|pt|ru|vi|zh)(\/|$)/);
    return m ? m[1] : 'en';
  }

  function isDismissed() {
    try {
      var until = parseInt(localStorage.getItem(DISMISS_KEY) || '0', 10);
      return Date.now() < until;
    } catch (e) {
      return false;
    }
  }

  function dismissFor(days) {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + days * 86400000));
    } catch (e) {}
  }

  function injectDonateStyles() {
    if (document.getElementById('donate-prompt-styles')) return;
    var style = document.createElement('style');
    style.id = 'donate-prompt-styles';
    style.textContent =
      '#donate-prompt-card{margin:1.5rem auto;padding:1.25rem 1.5rem;max-width:680px;' +
      'border-radius:12px;border:1px solid #d97706;border-left:5px solid #d97706;' +
      'background:rgba(217,119,6,0.08);color:inherit;text-align:center;' +
      'box-shadow:0 4px 16px rgba(0,0,0,0.08);animation:donateFadeIn .35s ease;}' +
      '[dir="rtl"] #donate-prompt-card{border-left:1px solid #d97706;border-right:5px solid #d97706;}' +
      '#donate-prompt-card h3{margin:0 0 .5rem;font-size:1.15rem;font-weight:600;color:#b45309;}' +
      '[data-theme="dark"] #donate-prompt-card h3{color:#fbbf24;}' +
      '#donate-prompt-card p{margin:0 0 1rem;font-size:.95rem;line-height:1.55;}' +
      '.donate-prompt-actions{display:flex;gap:.75rem;justify-content:center;align-items:center;flex-wrap:wrap;}' +
      '.donate-prompt-cta{display:inline-block;padding:.65rem 1.4rem;border-radius:8px;' +
      'background:#d97706;color:#fff !important;font-weight:600;text-decoration:none;transition:background .2s;}' +
      '.donate-prompt-cta:hover{background:#b45309;}' +
      '.donate-prompt-dismiss{background:transparent;border:none;color:inherit;opacity:.75;' +
      'cursor:pointer;font-size:.9rem;padding:.5rem .75rem;text-decoration:underline;}' +
      '.donate-prompt-dismiss:hover{opacity:1;}' +
      '@keyframes donateFadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}';
    document.head.appendChild(style);
  }

  function renderDonatePrompt(container) {
    if (!container || isDismissed() || document.getElementById('donate-prompt-card')) return;
    injectDonateStyles();
    var lang = getLang();
    var t = COPY[lang] || COPY.en;

    var card = document.createElement('div');
    card.id = 'donate-prompt-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', t.title);
    if (lang === 'iw') card.setAttribute('dir', 'rtl');

    card.innerHTML =
      '<h3>' + t.title + '</h3>' +
      '<p>' + t.body + '</p>' +
      '<div class="donate-prompt-actions">' +
      '<a href="/donate/" class="donate-prompt-cta">' + t.cta + '</a>' +
      '<button type="button" class="donate-prompt-dismiss">' + t.dismiss + '</button>' +
      '</div>';

    card.querySelector('.donate-prompt-cta').addEventListener('click', function () {
      dismissFor(30);
    });
    card.querySelector('.donate-prompt-dismiss').addEventListener('click', function () {
      dismissFor(7);
      card.remove();
    });

    var btnRow = container.querySelector('.button-container');
    if (btnRow) {
      btnRow.insertAdjacentElement('beforebegin', card);
    } else {
      container.appendChild(card);
    }
  }

  window.scheduleDonatePrompt = function (resultDiv) {
    if (!resultDiv || isDismissed()) return;
    if (observer) { observer.disconnect(); observer = null; }

    var banner = document.getElementById('gdpr-banner');
    if (!banner) {
      renderDonatePrompt(resultDiv);
      return;
    }

    // Wait until the GDPR banner is dismissed so the two never compete
    observer = new MutationObserver(function () {
      if (!document.getElementById('gdpr-banner')) {
        observer.disconnect();
        observer = null;
        renderDonatePrompt(resultDiv);
      }
    });
    observer.observe(document.body, { childList: true });
  };
})();
