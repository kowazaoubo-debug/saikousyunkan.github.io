// Interactive Elements & Micro-Animations

document.addEventListener("DOMContentLoaded", () => {
    // 1. Scroll Reveal Animation for Elements
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply basic reveal styles to work cards
    const workCards = document.querySelectorAll('.work-card');
    workCards.forEach((card, index) => {
        card.style.opacity = 0;
        card.style.transform = 'translateY(40px)';
        card.style.transition = `all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1) ${index * 0.1}s`;
        observer.observe(card);
    });

    // 2. Parallax effect for Hero Shapes
    const hero = document.querySelector('.hero');
    const shape1 = document.querySelector('.shape-1');
    const shape2 = document.querySelector('.shape-2');
    const shape3 = document.querySelector('.shape-3');

    hero.addEventListener('mousemove', (e) => {
        const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 25;

        shape1.style.transform = `translate(${xAxis}px, ${yAxis}px)`;
        shape2.style.transform = `translate(${xAxis * -1.5}px, ${yAxis * -1.5}px)`;
        shape3.style.transform = `translate(${xAxis * 2}px, ${yAxis * 2}px)`;
    });

    // Reset rotation when mouse leaves
    hero.addEventListener('mouseleave', () => {
        shape1.style.transform = `translate(0px, 0px)`;
        shape2.style.transform = `translate(0px, 0px)`;
        shape3.style.transform = `translate(0px, 0px)`;
    });

    // 3. Smooth scrolling for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // adjust for header
                    behavior: 'smooth'
                });
            }
        });
    });

    // 4. Video Mockup click handler
    const videoMockup = document.querySelector('.video-mockup');
    if (videoMockup) {
        videoMockup.addEventListener('click', () => {
            // Example alert, ideally this opens a modal with a real video
            alert("準備中のビデオ再生プレイヤーを起動！🎉");
        });
    }

    // 5. Seamless Infinite Looping Carousels
    const sliderContainers = document.querySelectorAll('.slider-container');

    sliderContainers.forEach(container => {
        const track = container.querySelector('.slider-track');
        const prevBtn = container.querySelector('.prev');
        const nextBtn = container.querySelector('.next');
        const originalCards = Array.from(track.querySelectorAll('.work-card'));

        if (originalCards.length === 0) return;

        // クローン要素を作って表示をリセット（元のopacity:0を受け継がないようにする）
        const createClones = () => originalCards.map(c => {
            const clone = c.cloneNode(true);
            clone.style.opacity = '1';
            clone.style.transform = 'translateY(0)';
            clone.style.transition = 'none'; // スクロールジャンプ時のチラつきを防止
            return clone;
        });

        const appendSets = [createClones(), createClones(), createClones()];
        const prependSets = [createClones(), createClones(), createClones()];

        appendSets.forEach(set => set.forEach(c => track.appendChild(c)));
        prependSets.forEach(set => set.reverse().forEach(c => track.insertBefore(c, track.firstChild)));

        const getCardWidth = () => {
            const card = track.querySelector('.work-card');
            // getComputedStyleのパースエラー(NaN)を防ぐため、安全に数値化。CSSで30px固定なのでフォールバックを30に。
            const gapStr = window.getComputedStyle(track).gap;
            const gap = gapStr && gapStr !== 'normal' ? parseFloat(gapStr) : 30;
            return card.getBoundingClientRect().width + (isNaN(gap) ? 30 : gap);
        };

        const resetPosition = () => {
            const originalWidth = getCardWidth() * originalCards.length;
            // 前方のクローン3セット分だけスクロールさせて中央のオリジナル領域に配置
            track.scrollLeft = originalWidth * 3;
        };

        // 初期レイアウト後に位置調整
        requestAnimationFrame(() => {
            track.style.scrollBehavior = 'auto'; // ジャンプを見せない
            resetPosition();
        });

        window.addEventListener('resize', () => {
            track.style.scrollBehavior = 'auto';
            resetPosition();
        });

        // ドットの生成と初期化
        const dotsContainer = container.querySelector('.slider-dots');
        let dots = [];
        if (dotsContainer) {
            originalCards.forEach((_, index) => {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (index === 0) dot.classList.add('active'); // 最初をアクティブに

                // ドットクリックでその動画へスクロール
                dot.addEventListener('click', () => {
                    const originalWidth = getCardWidth() * originalCards.length;
                    const cardWidth = getCardWidth();
                    // クローン3セット（前方）+ クリックしたインデックスの位置へ
                    const targetScroll = (originalWidth * 3) + (cardWidth * index);
                    track.style.scrollBehavior = 'smooth';
                    track.scrollLeft = targetScroll;
                    updateActiveDot(index);
                });

                dotsContainer.appendChild(dot);
                dots.push(dot);
            });
        }

        const updateActiveDot = (activeIndex) => {
            dots.forEach((dot, idx) => {
                if (idx === activeIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        };

        // スクロール完了後にシームレスに位置を戻す
        // （モバイルの慣性スクロールを邪魔しないように、スクロールが止まってからジャンプさせる）
        let scrollTimeout;
        const checkLoopAfterScroll = () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                const cardWidth = getCardWidth();
                const originalTotalWidth = cardWidth * originalCards.length;

                // 左端領域に近づいたら右側の同一要素へジャンプ
                if (track.scrollLeft <= originalTotalWidth * 1.5) {
                    track.style.scrollBehavior = 'auto';
                    track.scrollLeft += originalTotalWidth * 3;
                }
                // 右端領域に近づいたら左側の同一要素へジャンプ
                else if (track.scrollLeft >= originalTotalWidth * 4.5) {
                    track.style.scrollBehavior = 'auto';
                    track.scrollLeft -= originalTotalWidth * 3;
                }

                // 現在表示されているオリジナル要素のインデックスを計算してドットを更新
                // 前方クローン3セット分を引いて、カード幅で割る
                const currentRelativeScroll = track.scrollLeft - (originalTotalWidth * 3);
                let activeIndex = Math.round(currentRelativeScroll / cardWidth);

                // 誤差によるはみ出しを補正 (0 ~ length-1 に収める)
                // %= ではマイナスになることがあるため、以下のように安全に処理
                activeIndex = ((activeIndex % originalCards.length) + originalCards.length) % originalCards.length;
                updateActiveDot(activeIndex);

            }, 100); // スクロール終了を待つ
        };

        track.addEventListener('scroll', checkLoopAfterScroll, { passive: true });

        // ボタン操作
        nextBtn.addEventListener('click', () => {
            track.style.scrollBehavior = 'smooth';
            track.scrollLeft += getCardWidth();
        });

        prevBtn.addEventListener('click', () => {
            track.style.scrollBehavior = 'smooth';
            track.scrollLeft -= getCardWidth();
        });

        // PC・スマホ 両対応のドラッグ＆スワイプ操作
        let isDragging = false;
        let startX;
        let didDrag = false;

        const dragStart = (e) => {
            isDragging = true;
            didDrag = false;
            track.style.cursor = 'grabbing';
            track.style.scrollBehavior = 'auto'; // ドラッグ中はスムーズスクロール解除
            track.classList.add('is-dragging');  // iframeの操作を無効化するクラス
            startX = e.pageX || (e.touches && e.touches[0].pageX);
        };

        const dragEnd = () => {
            if (!isDragging) return;
            isDragging = false;
            track.style.cursor = 'grab';
            track.classList.remove('is-dragging');
            checkLoopAfterScroll();
        };

        const dragMove = (e) => {
            if (!isDragging) return;
            didDrag = true;
            // 横スクロール時は画面自体のスクロールを防ぐ
            if (e.cancelable) e.preventDefault();
            const x = e.pageX || (e.touches && e.touches[0].pageX);
            const walk = (x - startX) * 1.5; // スクロール速度係数
            track.scrollLeft -= walk;
            startX = x; // 差分を次回の基準にする
        };

        track.addEventListener('mousedown', dragStart);
        track.addEventListener('touchstart', dragStart, { passive: false });

        window.addEventListener('mouseup', dragEnd);
        window.addEventListener('touchend', dragEnd);

        track.addEventListener('mousemove', dragMove);
        track.addEventListener('touchmove', dragMove, { passive: false });

        track.addEventListener('click', (e) => {
            if (didDrag) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, { capture: true });

        // 初期カーソル状態
        track.style.cursor = 'grab';
    });

    // 6. YouTube Thumbnails Click -> Iframe
    document.addEventListener('click', (e) => {
        const placeholder = e.target.closest('.youtube-placeholder');
        if (!placeholder) return;

        const videoId = placeholder.getAttribute('data-video-id');
        if (videoId) {
            // Error 153 is often caused by file:// protocol restrictions.
            // Using youtube-nocookie.com and passing a fake origin might bypass it locally.
            placeholder.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&origin=https://localhost" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position: absolute; top: 0; left: 0;"></iframe>`;
            placeholder.classList.remove('youtube-placeholder');
        }
    });
});

