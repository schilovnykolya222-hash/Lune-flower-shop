const menuToggle = document.querySelector('.lune-menu-toggle');
const nav = document.querySelector('#mainNav');
const orderDialog = document.querySelector('#orderDialog');
const infoDialog = document.querySelector('#infoDialog');
const orderDescription = document.querySelector('#orderDescription');
const orderTitle = document.querySelector('#orderTitle');
const copyStatus = document.querySelector('#copyStatus');
let currentOrder = '';

menuToggle?.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Открыть меню' : 'Закрыть меню');
  nav.classList.toggle('is-open', !open);
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Открыть меню');
}));

document.querySelectorAll('[data-order]').forEach((button) => {
  button.addEventListener('click', () => {
    currentOrder = button.dataset.order || '';
    const isCustom = currentOrder === 'Индивидуальный букет';
    orderTitle.textContent = isCustom ? 'С чего начнём?' : 'Обсудим ваш букет';
    orderDescription.textContent = isCustom
      ? 'Расскажите, кому предназначен букет, к какому событию и какие оттенки вам нравятся. Состав и стоимость уточним.'
      : currentOrder
        ? `Вы выбрали «${currentOrder}». Состав и стоимость уточняются.`
        : 'Напишите, для кого букет и какие оттенки вам нравятся. Состав и стоимость уточняются.';
    copyStatus.textContent = 'Позвоните в Lune или скопируйте готовый текст заказа и отправьте его удобным способом.';
    orderDialog.showModal();
  });
});

document.querySelector('#copyOrder')?.addEventListener('click', async () => {
  const message = currentOrder === 'Индивидуальный букет'
    ? 'Здравствуйте! Хочу собрать индивидуальный букет. Повод: [повод], оттенки: [цвета], настроение: [пожелания]. Подскажите варианты и стоимость.'
    : currentOrder
      ? `Здравствуйте! Хочу заказать букет «${currentOrder}». Подскажите, пожалуйста, состав и стоимость.`
      : 'Здравствуйте! Хочу заказать букет. Он для [повод], в оттенках [цвета]. Подскажите варианты и стоимость.';
  try {
    await navigator.clipboard.writeText(message);
    copyStatus.textContent = 'Текст скопирован. Позвоните в Lune по номеру +375 29 355-55-55, чтобы оформить заказ.';
  } catch {
    copyStatus.textContent = message;
  }
});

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
    cards.forEach((card) => {
      card.hidden = selected !== 'all' && card.dataset.category !== selected;
    });
    if (bouquetGrid) bouquetGrid.scrollTo({ left: 0, behavior: 'smooth' });
    scheduleCarouselUpdate();
  });
});

document.querySelectorAll('.lune-faq details').forEach((item) => {
  const summary = item.querySelector('summary');
  let openedByHover = false;
  let pinnedOpen = false;
  item.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !item.open) {
      item.open = true;
      openedByHover = true;
    }
  });
  item.addEventListener('pointerleave', () => {
    if (openedByHover && !pinnedOpen) item.open = false;
    openedByHover = false;
  });
  summary?.addEventListener('click', (event) => {
    if (openedByHover) {
      event.preventDefault();
      pinnedOpen = true;
      openedByHover = false;
      return;
    }
    if (pinnedOpen) {
      event.preventDefault();
      pinnedOpen = false;
      item.open = false;
      return;
    }
    requestAnimationFrame(() => { pinnedOpen = item.open; });
  });
});

[orderDialog, infoDialog].forEach((dialog) => {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});



const luneAboutVideo = document.querySelector('.lune-about__video-player');
if (luneAboutVideo) {
  const clipEnd = 10;
  luneAboutVideo.muted = true;
  luneAboutVideo.defaultMuted = true;
  luneAboutVideo.loop = false;
  luneAboutVideo.addEventListener('timeupdate', () => {
    if (luneAboutVideo.currentTime >= clipEnd) luneAboutVideo.currentTime = 0;
  });
  luneAboutVideo.addEventListener('volumechange', () => {
    if (!luneAboutVideo.muted) luneAboutVideo.muted = true;
  });
}
