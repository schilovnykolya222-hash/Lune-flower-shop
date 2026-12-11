const menuToggle = document.querySelector('.lune-menu-toggle');
const nav = document.querySelector('#mainNav');
const orderDialog = document.querySelector('#orderDialog');
const infoDialog = document.querySelector('#infoDialog');
const orderDescription = document.querySelector('#orderDescription');
const orderTitle = document.querySelector('#orderTitle');
const productDialog = document.querySelector('#productDialog');
const successDialog = document.querySelector('#successDialog');
const orderForm = document.querySelector('#orderForm');
let currentOrder = '';
const openOrderDialog = (bouquet = '') => {
  currentOrder = bouquet;
  document.querySelector('#orderBouquet').value = bouquet;
  orderTitle.textContent = bouquet ? 'Оформить заказ' : 'Обсудим ваш букет';
  orderDescription.textContent = bouquet
    ? `Вы выбрали «${bouquet}». Заполните данные, и мы уточним состав и детали.`
    : 'Оставьте контакты и пожелания — мы поможем подобрать букет и уточним детали.';
  const wishes = document.querySelector('#orderWishes');
  if (wishes) wishes.value = '';
  orderDialog.showModal();
};

document.querySelectorAll('[data-order]').forEach((button) => {
  button.addEventListener('click', () => openOrderDialog(button.dataset.order || ''));
});

const productCards = [...document.querySelectorAll('.lune-card')];
const setProductCard = (card) => {
  const image = card.querySelector('.lune-card__image img');
  const name = card.querySelector('.lune-card__title-button span:last-child').textContent.trim();
  document.querySelector('#productImage').src = image.src;
  document.querySelector('#productImage').alt = image.alt;
  document.querySelector('#productTitle').textContent = name;
  document.querySelector('#productDescription').textContent =
    card.querySelector('.lune-card__tag')?.textContent.replace(/[()]/g, '').trim() || 'Композиция Lune из сезонных цветов.';
  document.querySelector('#productComposition').textContent = card.dataset.composition;
  document.querySelector('#productPrice').textContent = card.querySelector('.lune-card__price').textContent;
  currentOrder = name;
  document.querySelectorAll('.lune-product-dialog__thumbnail').forEach((thumb) => {
    thumb.setAttribute('aria-current', String(thumb.dataset.productName === name));
  });
};
const productGalleryThumbs = document.querySelector('#productGalleryThumbs');
if (productGalleryThumbs) {
  productCards.forEach((card) => {
    const image = card.querySelector('.lune-card__image img');
    const name = card.querySelector('.lune-card__title-button span:last-child').textContent.trim();
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'lune-product-dialog__thumbnail';
    thumb.dataset.productName = name;
    thumb.setAttribute('aria-label', `Показать букет «${name}»`);
    thumb.innerHTML = `<img src="${image.getAttribute('src')}" alt="" loading="lazy">`;
    productGalleryThumbs.append(thumb);
    thumb.addEventListener('click', () => setProductCard(card));
  });
}
document.querySelectorAll('[data-product]').forEach((button) => {
  button.addEventListener('click', () => {
    setProductCard(button.closest('.lune-card'));
    productDialog.showModal();
  });
});

document.querySelector('#productOrder')?.addEventListener('click', () => {
  productDialog.close();
  openOrderDialog(currentOrder);
});

orderForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  orderDialog.close();
  successDialog.showModal();
  orderForm.reset();
  customPreferenceInputs.forEach((input) => { input.value = ''; });
  customFieldButtons.forEach((button) => {
    button.setAttribute('aria-expanded', 'false');
    const field = document.getElementById(button.getAttribute('aria-controls'));
    if (field) field.hidden = true;
  });
});

const orderDate = document.querySelector('#orderDate');
if (orderDate) {
  const localToday = new Date();
  localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset());
  orderDate.min = localToday.toISOString().slice(0, 10);
}

const infoCopy = {
  delivery: ['Доставка', 'Доступные способы получения, срок и стоимость доставки подтвердим индивидуально до оформления заказа.'],
  social: ['Соцсети Lune', 'Ссылки на аккаунты магазина не указаны в материалах. Добавьте подтверждённые ссылки перед публикацией.'],
  contacts: ['Контакты Lune', 'Телефон: +375 29 355-55-55. Адрес: ул. Гагарина, 40. Ежедневно с 9:00 до 21:00.']
};
document.querySelectorAll('[data-info]').forEach((button) => {
  button.addEventListener('click', () => {
    const [title, description] = infoCopy[button.dataset.info] || ['Информация', ''];
    document.querySelector('#infoTitle').textContent = title;
    document.querySelector('#infoDescription').textContent = description;
    infoDialog.showModal();
    nav?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.lune-card')];
const bouquetGrid = document.querySelector('#bouquetGrid');
const carouselCurrent = document.querySelector('#bouquetCurrent');
const carouselTotal = document.querySelector('#bouquetTotal');
const carouselProgress = document.querySelector('#bouquetProgress');
const previousBouquet = document.querySelector('[data-carousel-prev]');
const nextBouquet = document.querySelector('[data-carousel-next]');
let carouselFrame = 0;
const visibleCards = () => cards.filter((card) => !card.hidden);
const updateCarousel = () => {
  carouselFrame = 0;
  const visible = visibleCards();
  if (!visible.length || !bouquetGrid) return;
  const gridCenter = bouquetGrid.getBoundingClientRect().left + bouquetGrid.clientWidth / 2;
  let activeIndex = 0;
  let closest = Infinity;
  visible.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - gridCenter);
    if (distance < closest) { closest = distance; activeIndex = index; }
  });
  if (carouselCurrent) carouselCurrent.textContent = String(activeIndex + 1).padStart(2, '0');
  if (carouselTotal) carouselTotal.textContent = String(visible.length).padStart(2, '0');
  if (carouselProgress) {
    const progress = (activeIndex + 1) / visible.length * 100;
    carouselProgress.setAttribute('aria-valuemax', String(visible.length));
    carouselProgress.setAttribute('aria-valuenow', String(activeIndex + 1));
    carouselProgress.querySelector('span').style.width = `${progress}%`;
  }
  if (previousBouquet) previousBouquet.disabled = activeIndex === 0;
  if (nextBouquet) nextBouquet.disabled = activeIndex === visible.length - 1;
};
const scheduleCarouselUpdate = () => {
  if (!carouselFrame) carouselFrame = requestAnimationFrame(updateCarousel);
};
bouquetGrid?.addEventListener('scroll', scheduleCarouselUpdate, { passive: true });
window.addEventListener('resize', scheduleCarouselUpdate, { passive: true });
previousBouquet?.addEventListener('click', () => {
  const visible = visibleCards();
  const center = bouquetGrid.getBoundingClientRect().left + bouquetGrid.clientWidth / 2;
  let index = 0;
  let closest = Infinity;
  visible.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - center);
    if (distance < closest) { closest = distance; index = i; }
  });
  visible[Math.max(0, index - 1)]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
});
nextBouquet?.addEventListener('click', () => {
  const visible = visibleCards();
  const center = bouquetGrid.getBoundingClientRect().left + bouquetGrid.clientWidth / 2;
  let index = 0;
  let closest = Infinity;
  visible.forEach((card, i) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - center);
    if (distance < closest) { closest = distance; index = i; }
  });
  visible[Math.min(visible.length - 1, index + 1)]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
});
scheduleCarouselUpdate();
filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    const selected = filter.dataset.filter;
    filters.forEach((item) => {
      const active = item === filter;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    cards.forEach((card) => card.classList.remove('is-entering'));
    if (bouquetGrid) void bouquetGrid.offsetWidth;
    let visibleIndex = 0;
    cards.forEach((card) => {
      const show = selected === 'all' || card.dataset.category === selected;
      card.hidden = !show;
      if (show) {
        card.style.setProperty('--card-enter-delay', `${visibleIndex * 90}ms`);
        card.classList.add('is-entering');
        visibleIndex += 1;
      } else {
        card.style.removeProperty('--card-enter-delay');
      }
    });
    if (bouquetGrid) bouquetGrid.scrollTo({ left: 0, behavior: 'smooth' });
    scheduleCarouselUpdate();
  });
});

[orderDialog, productDialog, successDialog, infoDialog].forEach((dialog) => {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
document.querySelectorAll('[data-dialog-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
});





const valueCards = [...document.querySelectorAll('.lune-value-card')];
valueCards.forEach((card) => {
  card.addEventListener('click', () => {
    const wasActive = card.classList.contains('is-active');
    valueCards.forEach((item) => {
      item.classList.remove('is-active');
      item.setAttribute('aria-pressed', 'false');
    });
    if (!wasActive) {
      card.classList.add('is-active');
      card.setAttribute('aria-pressed', 'true');
    }
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      card.classList.remove('is-active');
      card.setAttribute('aria-pressed', 'false');
    }
  });
});


/* Reveal the title first, then the order steps one by one on scroll */
const orderStepsTitle = document.querySelector('[data-step-title]');
const orderSteps = [...document.querySelectorAll('[data-step-reveal]')];
const orderRevealItems = [orderStepsTitle, ...orderSteps].filter(Boolean);
if ('IntersectionObserver' in window) {
  const orderStepsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  orderRevealItems.forEach((item, index) => {
    const delay = index === 0 ? 0 : 200 + (index - 1) * 200;
    item.style.setProperty('--step-reveal-delay', `${delay}ms`);
    orderStepsObserver.observe(item);
  });
} else {
  orderRevealItems.forEach((item) => item.classList.add('is-visible'));
}




/* Reveal the experience heading and copy once when the section enters the viewport */
const experienceIntro = document.querySelector('[data-experience-reveal]');
if (experienceIntro) {
  if ('IntersectionObserver' in window) {
    experienceIntro.classList.add('is-reveal-pending');
    const experienceIntroObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        experienceIntro.classList.remove('is-reveal-pending');
        experienceIntro.classList.add('is-revealed');
        observer.unobserve(experienceIntro);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    experienceIntroObserver.observe(experienceIntro);
  } else {
    experienceIntro.classList.add('is-revealed');
  }
}


/* Reveal the copy first, then let the flowers unfold from the center. */
const flowerRevealSection = document.querySelector('#custom');
const flowerLayer = flowerRevealSection?.querySelector('.lune-custom__flowers');
const revealFlowers = flowerLayer ? [...flowerLayer.querySelectorAll('[data-start-x]')] : [];
if (flowerRevealSection && flowerLayer && revealFlowers.length) {
  let flowersHaveSpread = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  revealFlowers.forEach((flower, index) => flower.style.setProperty('--flower-delay', `${index * 85}ms`));
  const mobileFlowerLayout = window.matchMedia('(max-width: 760px)');
  const getTextOrigin = () => {
    const intro = flowerRevealSection.querySelector('.lune-custom__intro');
    const layerBox = flowerLayer.getBoundingClientRect();
    const textBox = intro?.getBoundingClientRect();
    if (!textBox || !layerBox.width || !layerBox.height) return { x: 50, y: 44 };
    return {
      x: Math.max(10, Math.min(90, ((textBox.left + textBox.width / 2 - layerBox.left) / layerBox.width) * 100)),
      y: Math.max(18, Math.min(70, ((textBox.top + textBox.height / 2 - layerBox.top) / layerBox.height) * 100))
    };
  };
  const setFlowerPositions = (spread = false) => {
    const mobile = mobileFlowerLayout.matches;
    const origin = getTextOrigin();
    revealFlowers.forEach((flower) => {
      const x = spread ? Number(mobile ? flower.dataset.mobileX : flower.dataset.endX) : origin.x;
      const y = spread ? Number(mobile ? flower.dataset.mobileY : flower.dataset.endY) : origin.y;
      const rotation = spread ? Number(flower.dataset.turn || 0) : 0;
      flower.style.left = `${x}%`;
      flower.style.top = `${y}%`;
      flower.style.transform = `translate(-50%, -50%) rotate(${rotation}deg) scale(${spread ? 1 : .72})`;
      flower.style.opacity = spread ? '.98' : '0';
    });
  };
  const spreadFlowers = () => {
    if (flowersHaveSpread) return;
    flowersHaveSpread = true;
    flowerLayer.classList.add('is-spreading');
    setFlowerPositions(true);
  };
  setFlowerPositions(false);
  if ('IntersectionObserver' in window) {
    const flowerObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.unobserve(flowerRevealSection);
      window.setTimeout(spreadFlowers, reducedMotion ? 0 : 2400);
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    flowerObserver.observe(flowerRevealSection);
  } else {
    spreadFlowers();
  }
  mobileFlowerLayout.addEventListener('change', () => setFlowerPositions(flowersHaveSpread));
}

/* Stagger the three bouquet-value cards as they enter the viewport. */
const valuesGrid = document.querySelector('#about .lune-values-showcase__grid');
if (valuesGrid) {
  const valueCards = [...valuesGrid.querySelectorAll('.lune-value-card')];
  valueCards.forEach((card, index) => card.style.setProperty('--value-reveal-delay', `${index * 190}ms`));
  valuesGrid.classList.add('is-scroll-reveal-pending');
  const revealValueCards = () => {
    valuesGrid.classList.remove('is-scroll-reveal-pending');
    valuesGrid.classList.add('is-scroll-revealed');
  };
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const valuesObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      revealValueCards();
      observer.unobserve(valuesGrid);
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
    valuesObserver.observe(valuesGrid);
  } else {
    revealValueCards();
  }
}


/* Full-screen flower photo viewer on hover (desktop) and tap/click. */
const valuePhotoViewer = document.createElement('dialog');
valuePhotoViewer.className = 'lune-photo-viewer';
valuePhotoViewer.setAttribute('aria-label', 'Просмотр фотографии');
valuePhotoViewer.innerHTML = `
  <button type="button" class="lune-photo-viewer__close" aria-label="Закрыть фотографию">×</button>
  <figure class="lune-photo-viewer__figure">
    <img class="lune-photo-viewer__image" alt="">
    <figcaption class="lune-photo-viewer__caption">
      <strong class="lune-photo-viewer__title"></strong>
      <span class="lune-photo-viewer__description"></span>
    </figcaption>
  </figure>
`;
document.body.append(valuePhotoViewer);

const openValuePhoto = (card) => {
  const source = card.querySelector('.lune-value-card__image img');
  const title = card.querySelector('.lune-value-card__title');
  const description = card.querySelector('.lune-value-card__description');
  if (!source) return;
  const viewerImage = valuePhotoViewer.querySelector('.lune-photo-viewer__image');
  viewerImage.src = source.currentSrc || source.src;
  viewerImage.alt = source.alt || '';
  valuePhotoViewer.querySelector('.lune-photo-viewer__title').textContent = title?.textContent?.trim() || '';
  valuePhotoViewer.querySelector('.lune-photo-viewer__description').textContent = description?.textContent?.trim() || '';
  if (!valuePhotoViewer.open) valuePhotoViewer.showModal();
};

valuePhotoViewer.querySelector('.lune-photo-viewer__close').addEventListener('click', () => valuePhotoViewer.close());
valuePhotoViewer.addEventListener('click', (event) => {
  if (event.target === valuePhotoViewer) valuePhotoViewer.close();
});
valueCards.forEach((card) => {
  let hoverOpenTimer;
  card.addEventListener('mouseenter', () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    hoverOpenTimer = window.setTimeout(() => openValuePhoto(card), 100);
  });
  card.addEventListener('mouseleave', () => window.clearTimeout(hoverOpenTimer));
  card.addEventListener('click', () => openValuePhoto(card));
});
