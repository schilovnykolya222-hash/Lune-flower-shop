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
    { name: 'Роза' },
    { name: 'Георгин' },
    { name: 'Ранункулюс' },
    { name: 'Нарцисс' },
    { name: 'Гортензия' },
    { name: 'Лизиантус' }
  ];
  const palette = document.querySelector('.lune-builder__palette');
  const stage = document.querySelector('#bouquetStage');
  const arrangement = document.querySelector('#bouquetArrangement');
  const status = document.querySelector('#bouquetStatus');
  const orderButton = document.querySelector('#builderOrder');
  const bouquetField = document.querySelector('#orderBouquet');
  const tools = document.querySelector('#flowerTools');
  const selectedName = document.querySelector('#selectedFlowerName');
  const angleLabel = document.querySelector('#flowerAngleValue');
  const rotateLeft = document.querySelector('#rotateFlowerLeft');
  const rotateRight = document.querySelector('#rotateFlowerRight');
  const removeFlower = document.querySelector('#removeFlower');
  if (!palette || !stage || !arrangement) return;
  let selectedFlower = null;
  let pointer = null;
  let ghost = null;
  let didDrag = false;

  const flowers = () => [...arrangement.querySelectorAll('.lune-builder-flower')];
  const updateStatus = () => {
    const items = flowers();
    const names = items.map((item) => item.dataset.flower);
    if (status) status.textContent = names.length
      ? `В букете цветов: ${names.length} · ${names.join(', ')}. Нажмите на цветок, чтобы повернуть или убрать его.`
      : 'Пока ни одного цветка';
  };
  const selectFlower = (item) => {
    selectedFlower = item;
    flowers().forEach((flower) => {
      const active = flower === item;
      flower.classList.toggle('is-selected', active);
      flower.setAttribute('aria-pressed', String(active));
    });
    if (tools) tools.hidden = !item;
    if (item) {
      if (selectedName) selectedName.textContent = item.dataset.flower;
      if (angleLabel) angleLabel.textContent = `${Number(item.dataset.angle || 0)}°`;
    }
  };
  const addFlower = (name, x, y) => {
    const rect = stage.getBoundingClientRect();
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'lune-builder-flower';
    item.dataset.flower = name;
    item.dataset.angle = '0';
    item.setAttribute('aria-label', `${name}, цветок в букете. Нажмите, чтобы изменить`);
    item.setAttribute('aria-pressed', 'false');
    item.style.left = `${Math.max(39, Math.min(rect.width - 39, x))}px`;
    item.style.top = `${Math.max(58, Math.min(rect.height - 58, y))}px`;
    item.style.setProperty('--flower-angle', '0deg');
    item.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      pointer = { id: event.pointerId, item, x: event.clientX, y: event.clientY, left: parseFloat(item.style.left), top: parseFloat(item.style.top), moved: false };
      didDrag = false;
      item.setPointerCapture?.(event.pointerId);
    });
    item.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!didDrag) selectFlower(item);
    });
    arrangement.append(item);
    selectFlower(item);
    updateStatus();
  };

  const rotateSelected = (delta) => {
    if (!selectedFlower) return;
    const angle = ((Number(selectedFlower.dataset.angle || 0) + delta + 360) % 360);
    selectedFlower.dataset.angle = String(angle);
    selectedFlower.style.setProperty('--flower-angle', `${angle}deg`);
    if (angleLabel) angleLabel.textContent = `${angle}°`;
  };
  rotateLeft?.addEventListener('click', () => rotateSelected(-15));
  rotateRight?.addEventListener('click', () => rotateSelected(15));
  removeFlower?.addEventListener('click', () => {
    if (!selectedFlower) return;
    selectedFlower.remove();
    selectFlower(null);
    updateStatus();
  });

  palette.querySelectorAll('[data-flower]').forEach((choice) => {
    choice.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      pointer = { id: event.pointerId, name: choice.dataset.flower, x: event.clientX, y: event.clientY, item: null };
      didDrag = false;
      choice.setPointerCapture?.(event.pointerId);
    });
    choice.addEventListener('click', () => {
      if (didDrag) return;
      addFlower(choice.dataset.flower, stage.clientWidth / 2 + (Math.random() - .5) * 90, stage.clientHeight * .42 + (Math.random() - .5) * 36);
    });
  });

  document.addEventListener('pointermove', (event) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.item) {
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (Math.hypot(dx, dy) > 5) {
        didDrag = true;
        pointer.moved = true;
        const rect = stage.getBoundingClientRect();
        pointer.item.style.left = `${Math.max(39, Math.min(rect.width - 39, pointer.left + dx))}px`;
        pointer.item.style.top = `${Math.max(58, Math.min(rect.height - 58, pointer.top + dy))}px`;
      }
      return;
    }
    if (!ghost && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 8) {
      didDrag = true;
      ghost = document.createElement('div');
      ghost.className = 'lune-builder__ghost lune-builder-flower';
      ghost.dataset.flower = pointer.name;
      document.body.append(ghost);
    }
    if (ghost) {
      ghost.style.left = `${event.clientX}px`;
      ghost.style.top = `${event.clientY}px`;
    }
  });

  const finishDrag = (event) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.item) {
      selectFlower(pointer.item);
      pointer = null;
      setTimeout(() => { didDrag = false; }, 0);
      return;
    }
    if (ghost) {
      const rect = stage.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
        addFlower(pointer.name, event.clientX - rect.left, event.clientY - rect.top);
      }
      ghost.remove();
      ghost = null;
    }
    pointer = null;
    setTimeout(() => { didDrag = false; }, 0);
  };
  document.addEventListener('pointerup', finishDrag);
  document.addEventListener('pointercancel', finishDrag);
  stage.addEventListener('click', (event) => {
    if (event.target === stage || event.target.classList.contains('lune-builder__drop-hint')) selectFlower(null);
  });

  orderButton?.addEventListener('click', () => {
    const names = [...new Set(flowers().map((item) => item.dataset.flower))];
    if (bouquetField) bouquetField.value = names.length ? `Индивидуальный букет: ${names.join(', ')}` : 'Индивидуальный букет';
    const title = document.querySelector('#orderTitle');
    const text = document.querySelector('#orderDescription');
    if (title) title.textContent = 'Собрать индивидуальный заказ';
    if (text) text.textContent = 'Выбранные цветы добавлены в описание заказа. Оставьте контакты, чтобы обсудить букет.';
    document.querySelector('#orderDialog')?.showModal();
  });
})();
