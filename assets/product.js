(() => {
  // 언어별 알림·버튼 문구
  const messagesByLanguage = {
    ko: {
      liked: '찜했어요',
      unliked: '찜을 취소했어요',
      purchaseNotice: '예시 페이지라 실제 구매는 되지 않아요',
      showDetails: '상품정보 더 보기',
      hideDetails: '상품정보 접기',
    },
    en: {
      liked: 'Added to wishlist',
      unliked: 'Removed from wishlist',
      purchaseNotice: 'This is a demo page, so you cannot actually buy',
      showDetails: 'Show more details',
      hideDetails: 'Show less',
    },
  };
  const messages = messagesByLanguage[document.documentElement.lang];

  // 사진 슬라이더·색상 선택
  const slides = document.getElementById('slides');
  const currentSlideNumber = document.getElementById('cur');
  const thumbnails = document.querySelectorAll('.thumbs button');
  const slideCount = slides.children.length;

  function getCurrentSlide() {
    return Math.round(slides.scrollLeft / slides.clientWidth);
  }

  function goToSlide(index) {
    // 첫 사진에서 이전 누르면 마지막 사진으로 이어짐
    const nextIndex = (index + slideCount) % slideCount;
    slides.scrollTo({ left: nextIndex * slides.clientWidth, behavior: 'smooth' });
  }

  slides.addEventListener(
    'scroll',
    () => {
      const currentIndex = getCurrentSlide();
      currentSlideNumber.textContent = currentIndex + 1;

      thumbnails.forEach((thumbnail, index) => {
        thumbnail.setAttribute('aria-current', String(index === currentIndex));
      });
    },
    { passive: true }
  );

  document.querySelectorAll('.nav-btn').forEach((button) => {
    button.addEventListener('click', () => {
      goToSlide(getCurrentSlide() + Number(button.dataset.dir));
    });
  });

  thumbnails.forEach((thumbnail) => {
    thumbnail.addEventListener('click', () => goToSlide(Number(thumbnail.dataset.go)));
  });

  document.querySelectorAll('input[name="color"], input[name="color2"]').forEach((input) => {
    input.addEventListener('change', () => goToSlide(input.value === 'skin' ? 1 : 0));
  });

  // 쿠폰 안내·찜 상태
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.querySelectorAll('[data-toast]').forEach((button) => {
    button.addEventListener('click', () => showToast(button.dataset.toast));
  });

  const likeButtons = document.querySelectorAll('.like');

  likeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const isLiked = button.getAttribute('aria-pressed') !== 'true';

      // PC·모바일 찜 상태 맞춤
      likeButtons.forEach((likeButton) => {
        likeButton.setAttribute('aria-pressed', String(isLiked));
        likeButton.textContent = isLiked ? '♥' : '♡';
      });

      showToast(isLiked ? messages.liked : messages.unliked);
    });
  });

  // 모바일 구매 옵션·구매 안내
  const optionSheet = document.getElementById('sheet');
  document.getElementById('open-sheet').addEventListener('click', () => optionSheet.showModal());
  optionSheet.querySelector('[data-close]').addEventListener('click', () => optionSheet.close());

  optionSheet.addEventListener('click', (event) => {
    if (event.target === optionSheet) optionSheet.close();
  });

  document.querySelectorAll('[data-buy]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      // 모바일 창 기본 제출 시 대화 상자 닫힘
      if (form.method !== 'dialog') event.preventDefault();
      showToast(messages.purchaseNotice);
    });
  });

  // 상품 정보 펼치기
  const detailsToggle = document.querySelector('.more');
  const details = document.getElementById('detail-body');

  detailsToggle.addEventListener('click', () => {
    const isExpanded = details.classList.toggle('open');
    detailsToggle.setAttribute('aria-expanded', String(isExpanded));
    detailsToggle.textContent = isExpanded ? messages.hideDetails : messages.showDetails;
  });

  // 현재 구역 탭 표시
  const tabLinks = document.querySelectorAll('.tabs a');

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tabLinks.forEach((link) => {
              link.classList.toggle('on', link.hash === '#' + entry.target.id);
            });
          }
        });
      },
      { rootMargin: '-120px 0px -60% 0px' }
    );

    ['detail', 'size', 'faq', 'review'].forEach((id) => {
      sectionObserver.observe(document.getElementById(id));
    });
  }
})();
