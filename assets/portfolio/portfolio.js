const documentRoot = document.documentElement;
const progressBar = document.getElementById('prog');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 스크롤 진행률
function updateProgress() {
  const scrollRange = documentRoot.scrollHeight - documentRoot.clientHeight;
  const progress = scrollRange > 0 ? (documentRoot.scrollTop / scrollRange) * 100 : 0;
  progressBar.style.width = progress + '%';
}

window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

if ('IntersectionObserver' in window) {
  // 현재 목차 항목
  const tocLinks = document.querySelectorAll('nav.toc a');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('seen');
        const sectionLink = '#' + entry.target.id;

        tocLinks.forEach((link) => {
          const isCurrent = link.getAttribute('href') === sectionLink;
          link.classList.toggle('on', isCurrent);

          if (isCurrent) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );

  document.querySelectorAll('.content > section').forEach((section) => {
    sectionObserver.observe(section);
  });

  // 스크롤 등장 효과
  if (!reduceMotion) {
    documentRoot.classList.add('js');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );

    document
      .querySelectorAll('.content .box, .content figure, .content table, .content .code, .content .compare')
      .forEach((element) => {
        element.classList.add('reveal');
        revealObserver.observe(element);
      });
  }
}

// 비교 탭 전환
document.querySelectorAll('[role=tablist]').forEach((tabList) => {
  const tabs = Array.from(tabList.querySelectorAll('[role=tab]'));

  function selectTab(selectedTab) {
    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));

      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      panel.hidden = !isSelected;
    });

    selectedTab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      let nextIndex;

      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else {
        return;
      }

      event.preventDefault();
      selectTab(tabs[nextIndex]);
    });
  });
});

// 코드 구문 색상
function highlightCode(markup) {
  return markup
    .replace(/("[^"\n]*")(\s*:)?/g, (match, text, colon) => {
      const tokenClass = colon ? 'k' : 's';
      return '<span class="' + tokenClass + '">' + text + '</span>' + (colon || '');
    })
    .replace(/(&lt;\/?)([\w:-]+)/g, '$1<span class="t">$2</span>')
    .replace(/^(#.*)$/gm, '<span class="c">$1</span>')
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="c">$1</span>');
}

// 코드 제목과 복사 버튼
document.querySelectorAll('pre[data-file]').forEach((pre) => {
  const code = pre.querySelector('code');
  code.innerHTML = highlightCode(code.innerHTML);

  const codeBlock = document.createElement('div');
  codeBlock.className = 'code';

  const codeHeader = document.createElement('div');
  codeHeader.className = 'code-h';

  const fileName = document.createElement('span');
  fileName.textContent = pre.dataset.file;

  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.textContent = '복사';

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copyButton.textContent = '복사됨';
    } catch {
      copyButton.textContent = '복사 실패';
    }

    setTimeout(() => {
      copyButton.textContent = '복사';
    }, 1500);
  });

  codeHeader.append(fileName, copyButton);
  pre.before(codeBlock);
  codeBlock.append(codeHeader, pre);
});
