// ----------------------------------------------------
// CONFIGURATION
const YOUTUBE_VIDEO_ID = 'l-nvcuvBg_I'; 
// ----------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
    lucide.createIcons();
    const lenis = new Lenis({ duration: 1.5, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);

    const introScreen = document.getElementById('intro-screen');
    const pathSelection = document.getElementById('path-selection');
    const publicExp = document.getElementById('public-experience');
    const passwordGate = document.getElementById('password-gate');
    const privateExp = document.getElementById('private-experience');
    
    // Audio Setup
    let audio = new Audio('assets/music/our-song.mp3');
    audio.loop = true;
    audio.volume = 0.4;
    const musicBtn = document.getElementById('music-toggle');
    const musicText = musicBtn.querySelector('span');
    let isPlaying = false;
    let audioAttempted = false;

    let ytPlayer;
    let isYtPlaying = false;

    const playAudioSafely = () => {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                musicBtn.classList.add('playing');
                isPlaying = true;
            }).catch(e => {
                isPlaying = false;
                musicBtn.classList.remove('playing');
            });
        }
    };

    const toggleMusic = () => {
        if (!audio.src || audio.src.includes('undefined')) return;
        
        if (isYtPlaying && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
            ytPlayer.pauseVideo();
        }
        
        if (isPlaying) {
            audio.pause();
            musicBtn.classList.remove('playing');
            isPlaying = false;
        } else {
            playAudioSafely();
        }
    };
    musicBtn.addEventListener('click', toggleMusic);

    const loadYouTubeAPI = () => {
        if (YOUTUBE_VIDEO_ID === 'PASTE_VIDEO_ID_HERE' || YOUTUBE_VIDEO_ID === '') return;
        const ytScriptTag = document.createElement('script');
        ytScriptTag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(ytScriptTag, firstScriptTag);
    };
    loadYouTubeAPI();

    window.onYouTubeIframeAPIReady = () => {
        if (YOUTUBE_VIDEO_ID === 'PASTE_VIDEO_ID_HERE' || YOUTUBE_VIDEO_ID === '') return;
        ytPlayer = new YT.Player('youtube-player', {
            host: 'https://www.youtube-nocookie.com',
            videoId: YOUTUBE_VIDEO_ID,
            playerVars: { 'playsinline': 1, 'rel': 0, 'showinfo': 0, 'modestbranding': 1, 'autoplay': 0 },
            events: { 'onStateChange': onPlayerStateChange }
        });
    };

    function onPlayerStateChange(event) {
        const glowWrapper = document.getElementById('video-glow-wrapper');
        
        // VIDEO PLAYING -> PAUSE BACKGROUND MUSIC
        if (event.data === YT.PlayerState.PLAYING) {
            isYtPlaying = true;
            if (glowWrapper) glowWrapper.classList.add('is-playing');
            
            if (isPlaying) {
                audio.pause();
                isPlaying = false;
            }
            musicBtn.classList.remove('playing');
            musicBtn.classList.add('video-override');
            musicText.innerText = "Video Audio";
        } 
        // VIDEO PAUSED OR ENDED
        else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
            isYtPlaying = false;
            if (glowWrapper) glowWrapper.classList.remove('is-playing');
            musicBtn.classList.remove('video-override');
            musicText.innerText = "Our Song";
            
            // WHEN VIDEO ENDS -> REVEAL OUTRO AND RESUME BACKGROUND MUSIC
            if (event.data === YT.PlayerState.ENDED) {
                const outro = document.getElementById('video-outro');
                if (outro && outro.classList.contains('hidden')) {
                    outro.classList.remove('hidden');
                    gsap.fromTo(outro, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.5, ease: "power2.out" });
                }
                playAudioSafely(); // Resume music automatically once she is done
            }
        }
    }

    const switchScreen = (hideEl, showEl, customTimeline = null) => {
        gsap.to(hideEl, { opacity: 0, duration: 0.8, ease: "power2.inOut", onComplete: () => {
            hideEl.classList.remove('active');
            hideEl.classList.add('hidden');
            showEl.classList.remove('hidden');
            showEl.classList.add('active');
            if (customTimeline) customTimeline();
            else gsap.fromTo(showEl, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out" });
        }});
    };

    const setupScrollStorytelling = () => {
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    gsap.to(entry.target, { opacity: 1, y: 0, duration: 1, ease: "power3.out" });
                    scrollObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -20px 0px" });

        document.querySelectorAll('.scroll-item').forEach(el => scrollObserver.observe(el));
    };

    // MUSIC STARTS IMMEDIATELY WHEN CLICKING "COME CLOSER"
    document.getElementById('btn-enter').addEventListener('click', () => {
        playAudioSafely();
        switchScreen(introScreen, pathSelection, () => {
            gsap.fromTo(pathSelection, { opacity: 0 }, { opacity: 1, duration: 0.8 });
            gsap.fromTo('.door-card', { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, stagger: 0.2, duration: 1, ease: "power3.out" });
        });
    });

    document.getElementById('path-public').addEventListener('click', () => {
        switchScreen(pathSelection, publicExp, () => {
            gsap.fromTo(publicExp, { opacity: 0 }, { opacity: 1, duration: 0.8 });
            setupScrollStorytelling();
        });
    });

    document.getElementById('path-private').addEventListener('click', () => {
        document.body.classList.add('private-mode');
        switchScreen(pathSelection, passwordGate, () => {
            gsap.fromTo(passwordGate, { opacity: 0 }, { opacity: 1, duration: 0.8 });
            gsap.fromTo('.gate-content', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 1, ease: "power2.out" });
        });
    });

    document.querySelectorAll('.btn-return').forEach(btn => {
        btn.addEventListener('click', () => {
            const currentScreen = btn.closest('.screen');
            document.body.classList.remove('private-mode');
            document.getElementById('secret-word').value = '';
            document.getElementById('password-error').classList.add('hidden');
            
            switchScreen(currentScreen, pathSelection, () => {
                gsap.fromTo(pathSelection, { opacity: 0 }, { opacity: 1, duration: 0.8 });
                gsap.fromTo('.door-card', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.15, duration: 1, ease: "power3.out" });
            });
        });
    });

    const passwordInput = document.getElementById('secret-word');
    const unlockBtn = document.getElementById('btn-unlock');
    const errorMsg = document.getElementById('password-error');

    const handleUnlock = () => {
        const attempt = passwordInput.value.trim();
        
        if (attempt === 'Nyaboke') {
            errorMsg.classList.add('hidden');
            playAudioSafely(); 
            
            const overlay = document.getElementById('transition-overlay');
            overlay.style.display = 'block';
            
            const tlGate = gsap.timeline();
            tlGate.to('#gate-lock-icon', { rotationY: 180, scale: 1.2, color: '#f4dcdb', duration: 0.8, ease: "power2.inOut" })
                  .to('.gate-content', { scale: 1.05, opacity: 0, duration: 0.8, ease: "power2.in" }, "-=0.2")
                  .to(overlay, { opacity: 1, duration: 0.6, ease: "power2.inOut" }, "-=0.4")
                  .add(() => {
                      passwordGate.classList.remove('active');
                      passwordGate.classList.add('hidden');
                      privateExp.classList.remove('hidden');
                      privateExp.classList.add('active');
                      lenis.stop(); 
                  })
                  .to(overlay, { opacity: 0, duration: 1, ease: "power2.inOut" })
                  .fromTo(privateExp, { opacity: 0 }, { opacity: 1, duration: 1 }, "-=1")
                  .add(() => {
                      overlay.style.display = 'none';
                      
                      const photoSection = document.getElementById('photo-reveal-section');
                      const dashboard = document.getElementById('private-dashboard');
                      
                      const tlPhoto = gsap.timeline({ onComplete: () => {
                          gsap.to(photoSection, { opacity: 0, y: -20, duration: 1, delay: 1.2, ease: "power2.in", onComplete: () => {
                              photoSection.classList.add('hidden');
                              dashboard.classList.remove('hidden');
                              lenis.start(); 
                              
                              gsap.fromTo(dashboard, { opacity: 0 }, { opacity: 1, duration: 1 });
                              setupScrollStorytelling();

                              const wordObserver = new IntersectionObserver((entries) => {
                                  entries.forEach(entry => {
                                      if (entry.isIntersecting) {
                                          gsap.to(entry.target, { opacity: 1, y: 0, duration: 1, ease: "power2.out" });
                                          wordObserver.unobserve(entry.target);
                                      }
                                  });
                              }, { threshold: 0.15 });
                              document.querySelectorAll('.soothing-word-container').forEach(el => wordObserver.observe(el));

                              const endingObserver = new IntersectionObserver((entries) => {
                                  entries.forEach(entry => {
                                      if (entry.isIntersecting) {
                                          gsap.fromTo(entry.target.querySelectorAll('.closing-text'), 
                                              { opacity: 0, y: 20 }, 
                                              { opacity: 1, y: 0, duration: 1.5, stagger: 1, ease: "power2.out" }
                                          );
                                          endingObserver.unobserve(entry.target);
                                      }
                                  });
                              }, { threshold: 0.2 });
                              const storyEnding = document.getElementById('story-ending');
                              if(storyEnding) endingObserver.observe(storyEnding);
                          }});
                      }});
                      
                      tlPhoto.fromTo('.pr-text', { opacity: 0, y: 15 }, { opacity: 1, y: 0, stagger: 0.6, duration: 1.2, ease: "power2.out" })
                             .fromTo('.pr-photo', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" }, "-=0.8");
                  });
        } else {
            errorMsg.classList.remove('hidden');
            gsap.fromTo(errorMsg, { opacity: 0 }, { opacity: 1, duration: 0.6 });
            gsap.fromTo('.input-wrapper', { x: -6 }, { x: 6, yoyo: true, repeat: 5, duration: 0.08, ease: "sine.inOut" });
        }
    };

    unlockBtn.addEventListener('click', handleUnlock);
    passwordInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleUnlock(); });

    // CINEMATIC ENVELOPE OPENING — TEXT APPEARS INSTANTLY WITHOUT DELAY
    const modal = document.getElementById('letter-modal');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');
    const appContainer = document.getElementById('app-container');
    const modalPaper = document.getElementById('modal-paper');
    let isModalOpen = false;
    let isModalAnimating = false;

    document.querySelectorAll('.interactive-card').forEach(card => {
        card.addEventListener('click', () => {
            if (isModalOpen || isModalAnimating) return;
            isModalAnimating = true;
            
            gsap.to(card, { scale: 0.98, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut", onComplete: () => {
                const titleHTML = card.querySelector('h3').outerHTML;
                const contentHTML = card.querySelector('.card-content').innerHTML;
                modalBody.innerHTML = `${titleHTML}${contentHTML}`;
                
                if (card.dataset.type === 'finale' || card.dataset.type === 'apology') {
                    modalPaper.classList.add('final-letter');
                } else {
                    modalPaper.classList.remove('final-letter');
                }

                modal.classList.remove('hidden');
                isModalOpen = true;
                lenis.stop(); 
                appContainer.classList.add('blur-bg');

                // Instant / ultra-fast text appearance with zero waiting time
                const tl = gsap.timeline({ onComplete: () => { isModalAnimating = false; } });
                tl.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.inOut" })
                  .fromTo('.letter-container', 
                      { opacity: 0, y: 20, scale: 0.98 }, 
                      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out" }, 
                      0)
                  .fromTo('.letter-text', 
                      { opacity: 0, y: 5 }, 
                      { opacity: 1, y: 0, stagger: 0.02, duration: 0.2, ease: "power2.out" }, 
                      0.1);
            }});
        });
    });

    const closeModal = () => {
        if (!isModalOpen || isModalAnimating) return;
        isModalAnimating = true;
        
        gsap.to('.letter-container', { opacity: 0, y: 20, scale: 0.98, duration: 0.3, ease: "power2.in" });
        appContainer.classList.remove('blur-bg');
        gsap.to('.modal-backdrop', { opacity: 0, duration: 0.4, delay: 0.1, onComplete: () => {
            modal.classList.add('hidden');
            isModalOpen = false;
            isModalAnimating = false;
            lenis.start();
            modalBody.innerHTML = '';
        }});
    };

    modalClose.addEventListener('click', closeModal);
    document.querySelector('.modal-backdrop').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    const tlIntro = gsap.timeline({ delay: 0.4 });
    tlIntro.fromTo('.text-reveal', { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.5, ease: "power2.out" })
           .fromTo('.elegant-btn', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 1, ease: "power2.out" }, "+=0.2");

    // SVG Particle System
    const particleCanvas = document.getElementById('particle-canvas');
    const isMobile = window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    const heartSVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23d63d5c' opacity='0.25'%3E%3Cpath d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E")`;
    const butterflySVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23f4dcdb' opacity='0.35'%3E%3Cpath d='M12 15s-2-2-4-2c-2.5 0-4 1.5-4 4 0 2.5 3 2.5 5 0 1-1.5 3-2 3-2s2 .5 3 2c2 2.5 5 2.5 5 0 0-2.5-1.5-4-4-4-2 0-4 2-4 2zM12 15c0-2.5-1.5-4-3-4s-3 1.5-3 4M12 15c0-2.5 1.5-4 3-4s3 1.5 3 4'/%3E%3C/svg%3E")`;

    if (!prefersReducedMotion) {
        const totalParticles = isMobile ? 8 : 20; 
        
        for (let i = 0; i < totalParticles; i++) {
            let p = document.createElement('div');
            let rand = Math.random();
            
            if(rand > 0.8) {
                p.classList.add('particle'); p.style.backgroundImage = heartSVG;
                let size = gsap.utils.random(14, 28); p.style.width = `${size}px`; p.style.height = `${size}px`;
            } else if (rand > 0.7) {
                p.classList.add('particle'); p.style.backgroundImage = butterflySVG;
                let size = gsap.utils.random(18, 32); p.style.width = `${size}px`; p.style.height = `${size}px`;
            } else {
                p.classList.add('petal');
                let size = gsap.utils.random(10, 20); p.style.width = `${size}px`; p.style.height = `${size}px`;
            }
            
            particleCanvas.appendChild(p);
            
            gsap.set(p, { x: gsap.utils.random(0, window.innerWidth), y: gsap.utils.random(-100, window.innerHeight), rotation: gsap.utils.random(0, 360) });
            gsap.to(p, { 
                y: window.innerHeight + 150, x: "+=random(-100, 100)", rotation: "+=random(90, 270)", 
                duration: gsap.utils.random(30, 60), ease: "none", repeat: -1, delay: gsap.utils.random(0, -40) 
            });
        }

        for (let i = 0; i < (isMobile ? 5 : 12); i++) {
            let s = document.createElement('div');
            s.classList.add('sparkle');
            let size = gsap.utils.random(2, 5);
            s.style.width = `${size}px`; s.style.height = `${size}px`;
            particleCanvas.appendChild(s);
            gsap.set(s, { x: gsap.utils.random(0, window.innerWidth), y: gsap.utils.random(0, window.innerHeight), opacity: gsap.utils.random(0.05, 0.25) });
            gsap.to(s, { y: "-=random(15, 30)", opacity: gsap.utils.random(0.25, 0.6), duration: gsap.utils.random(6, 12), yoyo: true, repeat: -1, ease: "sine.inOut", delay: gsap.utils.random(0, -10) });
        }
    }
});
