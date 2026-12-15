
document.addEventListener("DOMContentLoaded", function () {

  /* =====================================
     MOBILE NAVIGATION
  ===================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", function (event) {
      if (
        !menuToggle.contains(event.target) &&
        !navLinks.contains(event.target)
      ) {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }


  /* =====================================
     HERO MOUSE PARALLAX
  ===================================== */

  const hero = document.querySelector(".hero");
  const heroTitle = document.querySelector(".hero-title");
  const heroPhoto = document.querySelector(".photo");

  const isMobile = window.matchMedia("(max-width: 760px)");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (
    hero &&
    heroTitle &&
    heroPhoto &&
    !isMobile.matches &&
    !reducedMotion.matches
  ) {
    hero.addEventListener("pointermove", function (event) {
      const rect = hero.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      heroTitle.style.transform =
        `translate(calc(-50% + ${-x * 35}px), ${-y * 12}px)`;

      heroPhoto.style.transform =
        `translate(${x * 25}px, ${-y * 12}px)`;
    });

    hero.addEventListener("pointerleave", function () {
      heroTitle.style.transform = "translate(-50%, 0)";
      heroPhoto.style.transform = "translate(0, 0)";
    });
  }


  /* =====================================
     VIDEO SLIDER
     AUTOMATIC INFINITE MOVEMENT
  ===================================== */

  const viewport = document.getElementById("videoViewport");
  const track = document.getElementById("videoTrack");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  let position = 0;
  let setWidth = 0;
  let sliderPaused = false;
  let animationFrame = null;

  const sliderSpeed = 0.45;

  if (viewport && track) {

    const originalCards = Array.from(track.children);

    // Duplicate cards for seamless looping
    originalCards.forEach(function (card) {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.tabIndex = -1;
      track.appendChild(clone);
    });

    function measureSlider() {
      const firstCard = track.querySelector(".video-card");

      if (!firstCard) return;

      const cardWidth = firstCard.getBoundingClientRect().width;

      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;

      setWidth = originalCards.length * (cardWidth + gap);

      if (setWidth > 0) {
        position = position % setWidth;
      }
    }

    function animateSlider() {
      if (!sliderPaused && setWidth > 0) {
        position -= sliderSpeed;

        if (Math.abs(position) >= setWidth) {
          position += setWidth;
        }

        track.style.transform =
          `translate3d(${position}px, 0, 0)`;
      }

      animationFrame = requestAnimationFrame(animateSlider);
    }

    measureSlider();

    window.addEventListener("resize", measureSlider);

    window.addEventListener("load", measureSlider);

    // Pause when mouse is over slider
    viewport.addEventListener("pointerenter", function () {
      sliderPaused = true;
    });

    viewport.addEventListener("pointerleave", function () {
      sliderPaused = false;
    });

    // Arrow controls
    function moveSlider(direction) {
      const firstCard = track.querySelector(".video-card");

      if (!firstCard) return;

      const cardWidth = firstCard.getBoundingClientRect().width;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;

      position -= direction * (cardWidth + gap);

      if (setWidth > 0) {
        position = ((position % setWidth) + setWidth) % setWidth;

        if (position > 0) {
          position -= setWidth;
        }
      }

      track.style.transform =
        `translate3d(${position}px, 0, 0)`;
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        moveSlider(1);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        moveSlider(-1);
      });
    }

    // Start automatic slider
    if (!reducedMotion.matches) {
      animateSlider();
    } else {
      sliderPaused = true;
    }


    /* =====================================
       VIDEO HOVER PREVIEW
    ===================================== */

    track.querySelectorAll(".video-card").forEach(function (card) {

      const video = card.querySelector("video");

      if (!video) return;

      video.muted = true;
      video.loop = true;
      video.playsInline = true;

      video.addEventListener("error", function () {
        console.error(
          "Video file could not load:",
          video.getAttribute("src")
        );
      });

      card.addEventListener("pointerenter", function () {
        if (window.matchMedia("(hover: hover)").matches) {
          video.play().catch(function () {});
        }
      });

      card.addEventListener("pointerleave", function () {
        video.pause();

        try {
          video.currentTime = 0;
        } catch (error) {}
      });
    });

  }


  /* =====================================
     VIDEO MODAL / FULL SCREEN PLAYER
  ===================================== */

  const modal = document.getElementById("videoModal");
  const player = document.getElementById("mainPlayer");
  const modalClose = document.getElementById("modalClose");

  function openVideo(source) {

    if (!modal || !player || !source) return;

    player.src = source;
    modal.hidden = false;

    document.body.style.overflow = "hidden";

    if (viewport) {
      sliderPaused = true;
    }

    player.load();

    player.play().catch(function () {
      // User can start playback manually.
    });
  }

  function closeVideo() {

    if (!modal || !player) return;

    modal.hidden = true;

    player.pause();
    player.removeAttribute("src");
    player.load();

    document.body.style.overflow = "";

    if (viewport) {
      sliderPaused = false;
    }
  }

  // Click any original or duplicated card
  if (track) {
    track.addEventListener("click", function (event) {

      const card = event.target.closest(".video-card");

      if (!card) return;

      const source = card.getAttribute("data-video");

      openVideo(source);
    });
  }

  if (modalClose) {
    modalClose.addEventListener("click", closeVideo);
  }

  if (modal) {

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeVideo();
      }
    });

  }

  // Close with Escape key
  document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && modal && !modal.hidden) {
      closeVideo();
    }

  });


  /* =====================================
     VIDEO PLAYER ERROR
  ===================================== */

  if (player) {
    player.addEventListener("error", function () {
      console.error(
        "Main video could not load. Check the filename and video location."
      );
    });
  }


  /* =====================================
     AUTOMATIC FOOTER YEAR
  ===================================== */

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

});
