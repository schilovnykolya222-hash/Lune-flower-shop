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
  orderDialog.showModal();
};

document.querySelectorAll('[data-order]').forEach((button) => {
  button.addEventListener('click', () => openOrderDialog(button.dataset.order || ''));
});

document.querySelectorAll('[data-product]').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.lune-card');
    const image = card.querySelector('.lune-card__image img');
    const name = card.querySelector('.lune-card__title-button span:last-child').textContent.trim();
    document.querySelector('#productImage').src = image.src;
    document.querySelector('#productImage').alt = image.alt;
    document.querySelector('#productTitle').textContent = name;
    document.querySelector('#productComposition').textContent = card.dataset.composition;
    document.querySelector('#productPrice').textContent = card.querySelector('.lune-card__price').textContent;
    currentOrder = name;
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

[orderDialog, productDialog, successDialog, infoDialog].forEach((dialog) => {
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
document.querySelectorAll('[data-dialog-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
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

(() => {
  const flowerTypes = [
    { name: 'Роза', color: '#D9A6AB', light: '#F1DADD', petals: 8, style: 'rose' },
    { name: 'Георгин', color: '#E8B7AD', light: '#F5D9D3', petals: 14, style: 'dahlia' },
    { name: 'Ранункулюс', color: '#E9C9A6', light: '#F6E8D6', petals: 10, style: 'round' },
    { name: 'Нарцисс', color: '#E8D58E', light: '#F5EBC7', petals: 6, style: 'daffodil' },
    { name: 'Гортензия', color: '#CDD5BD', light: '#E7ECDD', petals: 5, style: 'round' },
    { name: 'Лизиантус', color: '#D8C6D7', light: '#EFE6EF', petals: 6, style: 'round' }
  ];
  const palette = document.querySelector('.lune-builder__palette');
  const stage = document.querySelector('#bouquetStage');
  const arrangement = document.querySelector('#bouquetArrangement');
  const status = document.querySelector('#bouquetStatus');
  const orderButton = document.querySelector('#builderOrder');
  const wrapButton = document.querySelector('#orderBouquet');
  if (!palette || !stage || !arrangement) return;
  const selected = [];

  const svgFor = (flower) => {
    const count = flower.petals;
    let petals = '';
    for (let i=0;i<count;i++) {
      const angle = i * 360 / count;
      const rx = flower.style === 'dahlia' ? 5 : 8;
      const ry = flower.style === 'dahlia' ? 15 : 13;
      petals += `<ellipse cx="40" cy="31" rx="${rx}" ry="${ry}" fill="${i%2?flower.light:flower.color}" transform="rotate(${angle} 40 40)"/>`;
    }
    const centers = flower.style === 'rose'
      ? '<circle cx="40" cy="40" r="13" fill="#F4E3D8"/><circle cx="40" cy="40" r="8" fill="#D9A6AB"/><circle cx="40" cy="40" r="3" fill="#F4E3D8"/>'
      : flower.style === 'daffodil'
        ? '<circle cx="40" cy="40" r="12" fill="#E9C780"/><circle cx="40" cy="40" r="7" fill="#F5E3B0"/>'
        : '<circle cx="40" cy="40" r="7" fill="#EBCB91"/><circle cx="40" cy="40" r="3" fill="#F6E8D6"/>';
    return `<svg viewBox="0 0 80 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M40 43 C38 73 46 102 39 146" fill="none" stroke="#9DAA8F" stroke-width="2.5" stroke-linecap="round"/><path d="M40 89 C27 75 19 80 26 93 C31 99 37 96 40 89Z" fill="#B7C0A9"/><path d="M42 111 C54 96 62 100 54 113 C50 118 45 116 42 111Z" fill="#AEB99F"/><g>${petals}${centers}</g></svg>`;
  };

  flowerTypes.forEach((flower) => {
    const choice = palette.querySelector(`[data-flower="${flower.name}"]`);
    if (choice) choice.querySelector('.lune-builder__choice-icon').innerHTML = svgFor(flower);
  });

  const addFlower = (name, x, y) => {
    const flower = flowerTypes.find((item) => item.name === name);
    if (!flower) return;
    const rect = stage.getBoundingClientRect();
    const px = Math.max(38, Math.min(rect.width - 38, x));
    const py = Math.max(64, Math.min(rect.height - 65, y));
    const item = document.createElement('span');
    item.className = 'lune-builder-flower';
    item.innerHTML = svgFor(flower);
    item.style.left = `${px}px`;
    item.style.top = `${py}px`;
    item.style.zIndex = String(2 + Math.round(py));
    arrangement.append(item);
    selected.push(name);
    if (status) status.textContent = `В букете цветов: ${selected.length} · ${selected.join(', ')}`;
  };

  let pointer = null;
  let ghost = null;
  let didDrag = false;
  palette.querySelectorAll('[data-flower]').forEach((choice) => {
    const name = choice.dataset.flower;
    choice.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      pointer = { id: event.pointerId, name, x: event.clientX, y: event.clientY };
      didDrag = false;
      choice.setPointerCapture?.(event.pointerId);
    });
    choice.addEventListener('pointermove', (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      if (!ghost && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8) {
        didDrag = true;
        ghost = document.createElement('div');
        ghost.className = 'lune-builder__ghost';
        ghost.innerHTML = svgFor(flowerTypes.find((item) => item.name === name));
        document.body.append(ghost);
      }
      if (ghost) {
        ghost.style.left = `${event.clientX}px`;
        ghost.style.top = `${event.clientY}px`;
      }
    });
    const finish = (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      if (ghost) {
        const rect = stage.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
          addFlower(name, event.clientX-rect.left, event.clientY-rect.top);
        }
        ghost.remove();
        ghost = null;
      }
      pointer = null;
      setTimeout(() => {
  const flowerTypes = [
    { name: 'Роза', slot: 0 },
    { name: 'Георгин', slot: 1 },
    { name: 'Ранункулюс', slot: 2 },
    { name: 'Нарцисс', slot: 3 },
    { name: 'Гортензия', slot: 4 },
    { name: 'Лизиантус', slot: 5 }
  ];
  const palette = document.querySelector('.lune-builder__palette');
  const stage = document.querySelector('#bouquetStage');
  const arrangement = document.querySelector('#bouquetArrangement');
  const status = document.querySelector('#bouquetStatus');
  const orderButton = document.querySelector('#builderOrder');
  const bouquetField = document.querySelector('#orderBouquet');
  if (!palette || !stage || !arrangement) return;
  const selected = [];

  const addFlower = (name, x, y) => {
    const flower = flowerTypes.find((item) => item.name === name);
    if (!flower) return;
    const rect = stage.getBoundingClientRect();
    const px = Math.max(39, Math.min(rect.width - 39, x));
    const py = Math.max(58, Math.min(rect.height - 58, y));
    const item = document.createElement('span');
    item.className = 'lune-builder-flower';
    item.dataset.flower = flower.name;
    item.style.left = `${px}px`;
    item.style.top = `${py}px`;
    arrangement.append(item);
    selected.push(name);
    if (status) status.textContent = `В букете цветов: ${selected.length} · ${selected.join(', ')}`;
  };

  let pointer = null;
  let ghost = null;
  let didDrag = false;
  palette.querySelectorAll('[data-flower]').forEach((choice) => {
    const name = choice.dataset.flower;
    choice.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      pointer = { id: event.pointerId, name, x: event.clientX, y: event.clientY };
      didDrag = false;
      choice.setPointerCapture?.(event.pointerId);
    });
    choice.addEventListener('pointermove', (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      if (!ghost && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8) {
        didDrag = true;
        ghost = document.createElement('div');
        ghost.className = 'lune-builder__ghost lune-builder-flower';
        ghost.dataset.flower = name;
        document.body.append(ghost);
      }
      if (ghost) {
        ghost.style.left = `${event.clientX}px`;
        ghost.style.top = `${event.clientY}px`;
      }
    });
    const finish = (event) => {
      if (!pointer || pointer.id !== event.pointerId) return;
      if (ghost) {
        const rect = stage.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
          addFlower(name, event.clientX-rect.left, event.clientY-rect.top);
        }
        ghost.remove();
        ghost = null;
      }
      pointer = null;
      setTimeout(() => { didDrag = false; }, 0);
    };
    choice.addEventListener('pointerup', finish);
    choice.addEventListener('pointercancel', finish);
    choice.addEventListener('click', () => {
      if (didDrag) return;
      addFlower(name, stage.clientWidth/2 + (Math.random()-.5)*95, Math.max(70,stage.clientHeight*.47 + (Math.random()-.5)*45));
    });
  });

  orderButton?.addEventListener('click', () => {
    const selectedNames = [...new Set(selected)];
    const description = selectedNames.length ? `Индивидуальный букет: ${selectedNames.join(', ')}` : 'Индивидуальный букет';
    if (bouquetField) bouquetField.value = description;
    const title = document.querySelector('#orderTitle');
    const text = document.querySelector('#orderDescription');
    if (title) title.textContent = 'Собрать индивидуальный заказ';
    if (text) text.textContent = 'Выбранные цветы добавлены в описание заказа. Оставьте контакты, чтобы обсудить букет.';
    document.querySelector('#orderDialog')?.showModal();
  });
})();
