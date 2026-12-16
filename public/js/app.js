/**
 * Main Application Logic
 * Manages Liquid Glass Prayer Times, Live Countdown,
 * Liquid 3D Card Sheen Effects, and Smooth Scroll Parallax Transitions.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize 3D Moon
  let moonViewer = null;
  if (window.Moon3DViewer) {
    moonViewer = new window.Moon3DViewer('moon-canvas', 'moon-container');
  }

  // 2. Liquid Glass Card Interactive Specular Effect
  const flipWrapper = document.querySelector('.flip-card-wrapper');
  const flipInner = document.querySelector('.flip-card-inner');

  if (flipWrapper && flipInner) {
    // 3D Parallax Tilt on hover
    flipWrapper.addEventListener('mousemove', (e) => {
      const rect = flipWrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -4.5;
      const rotateY = ((x - centerX) / centerX) * 4.5;

      flipWrapper.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;

      // Dynamic specular reflection with high translucency so stars stay visible
      const percentX = (x / rect.width) * 100;
      const percentY = (y / rect.height) * 100;
      const activeFace = flipInner.querySelector('.card-front');
      if (activeFace) {
        activeFace.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(255, 255, 255, 0.12) 0%, rgba(10, 14, 24, 0.18) 70%)`;
      }
    });

    flipWrapper.addEventListener('mouseleave', () => {
      flipWrapper.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
      const faces = flipInner.querySelectorAll('.card-face');
      faces.forEach(f => f.style.background = '');
    });
  }

  // 3. Real-Time Prayer Times Countdown
  initPrayerTimes();

  // 4. Smooth Scroll Parallax for 3D Moon & Active Navigation
  initScrollParallax();

  // 5. Islamic Scholars Category Filters
  initScholarsFilter();

  // 6. Initialize Qibla & Sundial Card Tool Buttons immediately
  initQiblaAndTools(7.0086, 100.4747, 'Hat Yai');

  // 7. Top Right Hamburger Dropdown Menu
  initTopMenuDropdown();

  // 8. Moon Focus Mode (Click Moon | القمر)
  initMoonFocusMode(moonViewer);

  // 9. Mobile Floating Prayer Card Toggle
  initMobilePrayerToggle();

  // 10. Dynamic Featured Islamic Astronomers from Cloud / Cache
  initFeaturedAstronomers();
});

/**
 * Real-Time Geolocation Prayer Times & Live Countdown (Aladhan API)
 */
async function initPrayerTimes() {
  const locationEl = document.getElementById('prayer-location');
  const weekdayEl = document.getElementById('prayer-weekday');
  const gregEl = document.getElementById('prayer-date-gregorian');
  const hijriEl = document.getElementById('prayer-date-hijri');
  const activeNameEl = document.getElementById('active-prayer-name');
  const activeTimeEl = document.getElementById('active-prayer-time');
  const countdownEl = document.getElementById('prayer-countdown');
  const prayerCols = document.querySelectorAll('.prayer-col[data-prayer]');

  const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  let currentTimings = { Fajr: '05:00', Dhuhr: '12:07', Asr: '15:28', Maghrib: '17:59', Isha: '19:09' };

  function cleanTime(raw) {
    return String(raw || '').split(' ')[0].trim();
  }

  function format12Hour(hhmm) {
    const [hStr, mStr] = cleanTime(hhmm).split(':');
    const h = parseInt(hStr, 10);
    if (isNaN(h)) return hhmm;
    const h12 = h % 12 || 12;
    return `${h12}:${mStr}`;
  }

  function formatApiDate(ddmmyyyy) {
    const parts = String(ddmmyyyy || '').split('-');
    if (parts.length !== 3) return ddmmyyyy;
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  function renderTimings() {
    prayerCols.forEach(col => {
      const name = col.getAttribute('data-prayer');
      const timeSpan = col.querySelector('.p-time');
      if (timeSpan && currentTimings[name]) {
        timeSpan.textContent = format12Hour(currentTimings[name]);
      }
    });
  }

  function updateCountdown() {
    const now = new Date();
    let nextPrayer = null;
    let nextDate = null;

    for (const name of PRAYER_ORDER) {
      const [h, m] = cleanTime(currentTimings[name]).split(':').map(Number);
      if (isNaN(h) || isNaN(m)) continue;
      const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
      if (candidate > now) {
        nextPrayer = name;
        nextDate = candidate;
        break;
      }
    }

    if (!nextPrayer) {
      nextPrayer = 'Fajr';
      const [h, m] = cleanTime(currentTimings.Fajr).split(':').map(Number);
      nextDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h || 5, m || 0, 0);
    }

    if (activeNameEl) activeNameEl.textContent = nextPrayer;
    if (activeTimeEl) activeTimeEl.textContent = format12Hour(currentTimings[nextPrayer]);

    prayerCols.forEach(col => {
      col.classList.toggle('is-active', col.getAttribute('data-prayer') === nextPrayer);
    });

    const diffSec = Math.max(0, Math.floor((nextDate - now) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;

    if (countdownEl) {
      if (hours > 0) {
        countdownEl.textContent = `${hours} hr, ${minutes} min`;
      } else {
        countdownEl.textContent = `${minutes} min, ${seconds < 10 ? '0' : ''}${seconds} sec`;
      }
    }
  }

  async function getUserCoordinates() {
    if (navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 6000,
            maximumAge: 300000
          });
        });
        return { lat: pos.coords.latitude, lon: pos.coords.longitude, label: null };
      } catch (_) {
        // Fallback to IP geolocation below
      }
    }

    try {
      const res = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      if (!res.ok) throw new Error('IP lookup failed');
      const ipData = await res.json();
      const lat = Number(ipData && ipData.latitude);
      const lon = Number(ipData && ipData.longitude);
      if (ipData && ipData.success && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return {
          lat,
          lon,
          label: typeof (ipData.city || ipData.region) === 'string' ? String(ipData.city || ipData.region).slice(0, 64) : null
        };
      }
    } catch (_) {
      // Fallback to default coordinates below
    }

    return { lat: 7.0086, lon: 100.4747, label: 'Hat Yai District' };
  }

  renderTimings();
  updateCountdown();
  setInterval(updateCountdown, 1000);

  const coords = await getUserCoordinates();

  // Reverse geocode for precise district/city name
  let resolvedPlace = coords.label || 'Current Location';
  if (coords.label && locationEl) {
    locationEl.textContent = coords.label;
  } else {
    try {
      const geoRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.lat}&longitude=${coords.lon}&localityLanguage=en`
      );
      const geo = await geoRes.json();
      resolvedPlace = geo.locality || geo.city || geo.principalSubdivision || 'Your Location';
      if (locationEl) locationEl.textContent = resolvedPlace;
    } catch (_) {
      if (locationEl) locationEl.textContent = resolvedPlace;
    }
  }

  // Update Qibla bearing & distance for user's real coordinates
  initQiblaAndTools(coords.lat, coords.lon, resolvedPlace);

  // Fetch real prayer times & Hijri date from Aladhan API
  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${coords.lat}&longitude=${coords.lon}&method=11`
    );
    const json = await res.json();
    if (json && json.code === 200 && json.data) {
      const { timings, date } = json.data;
      PRAYER_ORDER.forEach(name => {
        if (timings[name]) currentTimings[name] = cleanTime(timings[name]);
      });

      if (weekdayEl && date.gregorian && date.gregorian.weekday) {
        weekdayEl.textContent = date.gregorian.weekday.en;
      }
      if (gregEl && date.gregorian && date.gregorian.date) {
        gregEl.textContent = formatApiDate(date.gregorian.date);
      }
      if (hijriEl && date.hijri && date.hijri.date) {
        hijriEl.textContent = formatApiDate(date.hijri.date);
      }

      renderTimings();
      updateCountdown();
    }
  } catch (_) {
    // Keep fallback timings if offline
  }
}

/**
 * Scroll Parallax: Smoothly floats the 3D Moon up into space as user scrolls into Constellations
 */
function initScrollParallax() {
  const moonContainer = document.getElementById('moon-container');
  const flipWrapper = document.querySelector('.flip-card-wrapper');
  const preludeContents = document.querySelectorAll('.prelude-inner');
  const navLinks = document.querySelector('.nav-links');
  const navItems = document.querySelectorAll('.nav-item');

  let navIndicator = null;
  if (navLinks) {
    navIndicator = document.createElement('span');
    navIndicator.className = 'nav-indicator';
    navLinks.appendChild(navIndicator);
  }

  function moveNavIndicator(targetItem) {
    if (!navIndicator || !targetItem) return;
    navIndicator.style.width = `${targetItem.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${targetItem.offsetLeft}px)`;
  }

  const initialActive = document.querySelector('.nav-item.active');
  if (initialActive) moveNavIndicator(initialActive);

  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-item.active');
    if (active) moveNavIndicator(active);
  });

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      moveNavIndicator(item);
    });
  });

  function updatePrelude() {
    if (!preludeContents.length) return;
    const vh = window.innerHeight;
    preludeContents.forEach(el => {
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const distFromCenter = Math.abs(centerY - vh / 2);
      const opacity = Math.max(0, Math.min(1, 1 - (distFromCenter / (vh * 0.48))));
      const offsetY = (centerY - vh / 2) * 0.12;
      el.style.opacity = opacity.toFixed(2);
      el.style.transform = `translateY(${offsetY.toFixed(1)}px)`;
    });
  }

  updatePrelude();

  const moonFocusTrigger = document.getElementById('moon-focus-trigger');
  const moonZoomControls = document.querySelector('.moon-zoom-controls');
  const topNavbar = document.querySelector('.top-navbar');

  window.addEventListener('scroll', () => {
    if (document.body.classList.contains('moon-focus-mode')) return;
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    if (topNavbar) topNavbar.classList.toggle('scrolled', scrollY > 12);

    updatePrelude();

    if (moonContainer) {
      if (scrollY > 10) {
        const progress = Math.min(1, scrollY / (vh * 0.75));
        moonContainer.style.opacity = Math.max(0, 1 - progress * 1.15).toFixed(2);
        moonContainer.style.transform = `translateY(-${scrollY * 0.35}px)`;
        const pe = progress > 0.45 ? 'none' : 'auto';
        moonContainer.style.pointerEvents = pe;
        if (moonFocusTrigger) moonFocusTrigger.style.pointerEvents = pe;
        if (moonZoomControls) moonZoomControls.style.pointerEvents = pe;
      } else {
        moonContainer.style.opacity = '1';
        moonContainer.style.transform = 'translateY(0)';
        moonContainer.style.pointerEvents = 'auto';
        if (moonFocusTrigger) moonFocusTrigger.style.pointerEvents = 'auto';
        if (moonZoomControls) moonZoomControls.style.pointerEvents = 'auto';
      }
    }

    if (flipWrapper && window.innerWidth > 768) {
      if (scrollY > 10) {
        const progress = Math.min(1, scrollY / (vh * 0.55));
        flipWrapper.style.opacity = Math.max(0, 1 - progress * 1.2).toFixed(2);
        flipWrapper.style.translate = `0 -${scrollY * 0.22}px`;
        flipWrapper.style.pointerEvents = progress > 0.5 ? 'none' : 'auto';
      } else {
        flipWrapper.style.opacity = '1';
        flipWrapper.style.translate = '0 0';
        flipWrapper.style.pointerEvents = 'auto';
      }
    } else if (flipWrapper) {
      flipWrapper.style.opacity = '';
      flipWrapper.style.translate = '';
      flipWrapper.style.pointerEvents = '';
    }

    // Active Navigation Highlight
    const scholarSection = document.getElementById('scholar');
    const solarSection = document.getElementById('solarsystem');
    const constSection = document.getElementById('constellations');
    const scholarTop = scholarSection ? scholarSection.offsetTop - 200 : 999999;
    const solarTop = solarSection ? solarSection.offsetTop - 200 : 999999;
    const constTop = constSection ? constSection.offsetTop - 200 : vh * 0.5;

    let activeLink = document.querySelector('.nav-item[href="#home"]');
    if (scrollY >= scholarTop) {
      activeLink = document.querySelector('.nav-item[href="#scholar"]');
    } else if (scrollY >= solarTop) {
      activeLink = document.querySelector('.nav-item[href="#solarsystem"]');
    } else if (scrollY >= constTop) {
      activeLink = document.querySelector('.nav-item[href="#constellations"]');
    }

    navItems.forEach(n => n.classList.remove('active'));
    if (activeLink) {
      activeLink.classList.add('active');
      moveNavIndicator(activeLink);
    }
  }, { passive: true });
}

/**
 * Islamic Scholars Category Filter
 */
function initScholarsFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.scholar-card');

  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('is-hidden');
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            card.style.transition = 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });
}

let qiblaListenersBound = false;
let currentQiblaBearing = 291;

/**
 * Qibla Direction Calculator & Minimal Compass Modal + Sundial Button Handler
 */
function initQiblaAndTools(lat, lon, placeName) {
  const KAABA_LAT = 21.422487;
  const KAABA_LON = 39.826206;

  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  // Great-circle forward azimuth from user's location to Kaaba
  const dLon = toRad(KAABA_LON - lon);
  const y = Math.sin(dLon) * Math.cos(toRad(KAABA_LAT));
  const x =
    Math.cos(toRad(lat)) * Math.sin(toRad(KAABA_LAT)) -
    Math.sin(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  currentQiblaBearing = bearing;

  // Haversine distance to Makkah in km
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLon / 2) ** 2;
  const distanceKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const cardinal = dirs[Math.round(bearing / 22.5) % 16];
  const roundedDeg = Math.round(bearing);

  const miniDegEl = document.getElementById('qibla-mini-deg');
  const locTitleEl = document.getElementById('qibla-location-title');
  const bearingValEl = document.getElementById('qibla-bearing-val');
  const distValEl = document.getElementById('qibla-distance-val');
  const needleEl = document.getElementById('qibla-needle');
  const dialEl = document.getElementById('qibla-compass-dial');
  const statusEl = document.getElementById('qibla-sensor-status');

  if (miniDegEl) miniDegEl.textContent = `${roundedDeg}°`;
  if (locTitleEl && placeName) locTitleEl.textContent = placeName;
  if (bearingValEl) bearingValEl.textContent = `${roundedDeg}° ${cardinal}`;
  if (distValEl) distValEl.textContent = `${distanceKm.toLocaleString()} km`;
  if (needleEl) needleEl.style.transform = `rotate(${bearing.toFixed(1)}deg)`;

  if (qiblaListenersBound) return;
  qiblaListenersBound = true;

  const modal = document.getElementById('qibla-modal');
  const openBtn = document.getElementById('qibla-open-btn');
  const closeBtn = document.getElementById('qibla-close-btn');
  const sundialBtn = document.getElementById('sundial-open-btn');

  let orientationHandler = null;
  let dialHeading = 0; // degrees clockwise North-up = 0

  function setDialHeading(headingDeg, isSensor = false) {
    if (!dialEl) return;
    dialHeading = ((headingDeg % 360) + 360) % 360;
    dialEl.style.transform = `rotate(${-dialHeading.toFixed(1)}deg)`;

    const diff = Math.abs(((currentQiblaBearing - dialHeading + 540) % 360) - 180);
    const aligned = diff <= 5;
    dialEl.classList.toggle('is-aligned', aligned);

    if (statusEl) {
      if (aligned) {
        statusEl.textContent = 'Facing Qibla • Aligned with Kaaba';
      } else if (isSensor) {
        statusEl.textContent = 'Live compass active • Rotate device to align';
      } else {
        statusEl.textContent = '• use on a mobile phone •';
      }
    }
  }

  // Interactive drag-to-rotate on desktop & touchscreens
  if (dialEl) {
    let isDraggingDial = false;
    let startPointerAngle = 0;
    let startDialHeading = 0;

    function getPointerAngle(clientX, clientY) {
      const rect = dialEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    }

    dialEl.addEventListener('pointerdown', (e) => {
      isDraggingDial = true;
      startPointerAngle = getPointerAngle(e.clientX, e.clientY);
      startDialHeading = dialHeading;
      dialEl.setPointerCapture(e.pointerId);
    });

    dialEl.addEventListener('pointermove', (e) => {
      if (!isDraggingDial) return;
      const curAngle = getPointerAngle(e.clientX, e.clientY);
      const delta = curAngle - startPointerAngle;
      setDialHeading(startDialHeading - delta, false);
    });

    const endDrag = () => { isDraggingDial = false; };
    dialEl.addEventListener('pointerup', endDrag);
    dialEl.addEventListener('pointercancel', endDrag);
  }

  function startCompassSensor() {
    if (!window.DeviceOrientationEvent) return;

    const attachListener = () => {
      if (orientationHandler) return;
      orientationHandler = (event) => {
        let heading = null;
        if (typeof event.webkitCompassHeading === 'number') {
          heading = event.webkitCompassHeading;
        } else if (typeof event.alpha === 'number') {
          heading = (360 - event.alpha) % 360;
        }
        if (heading !== null) {
          setDialHeading(heading, true);
        }
      };
      window.addEventListener('deviceorientationabsolute', orientationHandler, true);
      window.addEventListener('deviceorientation', orientationHandler, true);
    };

    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission()
        .then((res) => {
          if (res === 'granted') attachListener();
        })
        .catch(() => { });
    } else {
      attachListener();
    }
  }

  function stopCompassSensor() {
    if (!orientationHandler) return;
    window.removeEventListener('deviceorientationabsolute', orientationHandler, true);
    window.removeEventListener('deviceorientation', orientationHandler, true);
    orientationHandler = null;
  }

  if (openBtn && modal) {
    openBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent card flip
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      setDialHeading(dialHeading, false);
      startCompassSensor();
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    stopCompassSensor();
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal();
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (sundialBtn) {
    sundialBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent card flip
      window.location.href = 'sundial.html';
    });
  }
}

/**
 * Top-Right 3-Line Hamburger Dropdown Menu
 */
function initTopMenuDropdown() {
  const menuBtn = document.getElementById('nav-menu-btn');
  const dropdown = document.getElementById('nav-dropdown-menu');
  if (!menuBtn || !dropdown) return;

  function closeMenu() {
    dropdown.classList.remove('active');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle('active');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  const prayerCalModal = document.getElementById('prayer-calendar-modal');
  const prayerCalCloseBtn = document.getElementById('prayer-cal-close-btn');
  const openPrayerCal = () => {
    if (prayerCalModal) prayerCalModal.classList.add('active');
  };
  const closePrayerCal = () => {
    if (prayerCalModal) prayerCalModal.classList.remove('active');
  };
  if (prayerCalCloseBtn) prayerCalCloseBtn.addEventListener('click', closePrayerCal);
  if (prayerCalModal) {
    prayerCalModal.addEventListener('click', (e) => {
      if (e.target === prayerCalModal) closePrayerCal();
    });
  }

  dropdown.querySelectorAll('.nav-dropdown-item').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
      if (item.getAttribute('data-tool') === 'prayer-calendar') {
        openPrayerCal();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== menuBtn) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closePrayerCal();
    }
  });
}

/**
 * Moon Focus Mode: Clicking "Moon | القمر" hides other UI, shifts the 3D Moon left,
 * and reveals detailed lunar & Islamic astronomy information on the right.
 */
function initMoonFocusMode(moonViewer) {
  const trigger = document.getElementById('moon-focus-trigger');
  const backBtn = document.getElementById('moon-focus-back-btn');
  const infoPanel = document.getElementById('moon-info-panel');
  const moonContainer = document.getElementById('moon-container');
  if (!trigger || !infoPanel) return;

  const enterFocus = () => {
    if (window.scrollY > 4) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (moonContainer) {
      moonContainer.style.opacity = '1';
      moonContainer.style.transform = 'translateY(0)';
    }
    document.body.classList.add('moon-focus-mode');
    infoPanel.setAttribute('aria-hidden', 'false');
    if (moonViewer && typeof moonViewer.setFocusLighting === 'function') {
      moonViewer.setFocusLighting(true);
    }
    // Update only the 3D Moon canvas without triggering global window resize (prevents background stars from regenerating)
    if (moonViewer && typeof moonViewer.onResize === 'function') {
      setTimeout(() => moonViewer.onResize(), 400);
      setTimeout(() => moonViewer.onResize(), 720);
    }
  };

  const exitFocus = () => {
    document.body.classList.remove('moon-focus-mode');
    infoPanel.setAttribute('aria-hidden', 'true');
    if (moonViewer && typeof moonViewer.setFocusLighting === 'function') {
      moonViewer.setFocusLighting(false);
    }
    if (moonViewer && typeof moonViewer.onResize === 'function') {
      setTimeout(() => moonViewer.onResize(), 400);
      setTimeout(() => moonViewer.onResize(), 720);
    }
  };

  trigger.addEventListener('click', (e) => {
    if (window.scrollY > window.innerHeight * 0.45 || document.body.classList.contains('constellation-focus-mode')) {
      return;
    }
    e.stopPropagation();
    enterFocus();
  });

  if (backBtn) {
    backBtn.addEventListener('click', exitFocus);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('moon-focus-mode')) {
      exitFocus();
    }
  });
}

/**
 * Mobile Floating Prayer Times Toggle (Only active on <= 768px)
 */
function initMobilePrayerToggle() {
  const fab = document.getElementById('mobile-prayer-fab');
  const card = document.querySelector('.flip-card-wrapper');
  if (!fab || !card) return;

  const setOpen = (open) => {
    card.classList.toggle('mobile-open', open);
    fab.classList.toggle('active', open);
    fab.setAttribute('aria-expanded', String(open));
  };

  fab.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!card.classList.contains('mobile-open'));
  });

  document.addEventListener('click', (e) => {
    if (card.classList.contains('mobile-open') && !card.contains(e.target) && e.target !== fab) {
      setOpen(false);
    }
  });
}

/**
 * Dynamic Featured Islamic Astronomers (loaded from Supabase / cache)
 */
async function initFeaturedAstronomers() {
  const container = document.getElementById('scholar');
  if (!container) return;

  const esc = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const safeImg = (url) => {
    const s = String(url || '').trim();
    if (!s) return '/assets/images/scholars/battani.jpg';
    if (/^(https?:\/\/|\/|data:image\/)/i.test(s)) return s;
    return '/assets/images/scholars/battani.jpg';
  };

  const renderList = (list) => {
    if (!Array.isArray(list) || !list.length) {
      container.innerHTML = '';
      return;
    }
    container.innerHTML = list.map((a) => `
      <div class="featured-scholar-inner">
        <div class="scholar-portrait-col">
          <div class="scholar-portrait-frame">
            <img src="${esc(safeImg(a.photo))}" alt="${esc(a.fullName || a.nameEn)}" class="scholar-portrait-img"
              style="object-position: ${esc(a.photoPosition || 'center center')};" loading="lazy">
          </div>
          <span class="scholar-portrait-caption">${esc(a.caption)}</span>
        </div>

        <div class="scholar-bio-col">
          <div class="scholar-eyebrow">ISLAMIC ASTRONOMER</div>
          <div class="scholar-name-row">
            <h2 class="scholar-name-en">${esc(a.nameEn)}</h2>
            <span class="scholar-name-ar" dir="rtl" lang="ar">${esc(a.nameAr)}</span>
          </div>
          <p class="scholar-full-name">${esc(a.fullName)}</p>

          <p class="scholar-bio-text">${esc(a.bio)}</p>

          <div class="scholar-highlights">
            <div class="highlight-item">
              <span class="highlight-label">MASTERWORK</span>
              <span class="highlight-value">${esc(a.masterwork)}</span>
            </div>
            <div class="highlight-item">
              <span class="highlight-label">KEY DISCOVERY</span>
              <span class="highlight-value">${esc(a.keyDiscovery)}</span>
            </div>
            <div class="highlight-item">
              <span class="highlight-label">GLOBAL LEGACY</span>
              <span class="highlight-value">${esc(a.globalLegacy)}</span>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  };

  try {
    const raw = localStorage.getItem('iac_cache_9f2a');
    if (raw) {
      const cached = JSON.parse(raw);
      if (cached && Array.isArray(cached.astronomers) && cached.astronomers.length) {
        renderList(cached.astronomers);
      }
    }
  } catch (_) {}

  try {
    if (window.IACSupabase && typeof window.IACSupabase.fetchAllData === 'function') {
      const cloud = await window.IACSupabase.fetchAllData();
      if (cloud && Array.isArray(cloud.astronomers) && cloud.astronomers.length) {
        renderList(cloud.astronomers);
      }
    }
  } catch (_) {}
}
