document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('js-loaded');

  // 1. Мобильное меню
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => nav.classList.toggle('open'));
  }

  // 2. Анимации появления
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealElements.forEach(el => revealObserver.observe(el));

  // 3. Модальные окна (в том числе закрытие по Escape)
  const modalTriggers = document.querySelectorAll('[data-modal]');
  const modalCloses = document.querySelectorAll('.modal-close');
  const modals = document.querySelectorAll('.modal-overlay');

  function openModal(id) {
    const m = document.getElementById(id);
    if (m) {
      m.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeAllModals() {
    modals.forEach(m => m.classList.remove('active'));
    document.body.style.overflow = '';
  }

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(trigger.getAttribute('data-modal'));
    });
  });

  modalCloses.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) closeAllModals();
    });
  });

  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAllModals();
    });
  });

  // Закрытие по Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // 4. Уведомление «Спасибо» (создаём программно, если его нет на странице)
  let thanksModal = document.getElementById('thanks-modal');
  if (!thanksModal) {
    thanksModal = document.createElement('div');
    thanksModal.id = 'thanks-modal';
    thanksModal.className = 'modal-overlay';
    thanksModal.innerHTML = `
      <div class="modal-content" style="text-align:center; border-top: 5px solid var(--sage);">
        <div style="font-size: 48px; color: var(--sage); margin-bottom: 16px;">✓</div>
        <h2 style="font-family: var(--font-heading); margin-bottom: 12px;">Спасибо за заявку!</h2>
        <p style="color: var(--gray); margin-bottom: 24px;">Ваше сообщение успешно сохранено. Мы свяжемся с вами в ближайшее время.</p>
        <button class="btn btn--primary modal-close" style="width:100%;">Закрыть</button>
      </div>
    `;
    document.body.appendChild(thanksModal);
    // добавляем кнопке закрытие
    thanksModal.querySelector('.modal-close').addEventListener('click', () => {
      thanksModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // 5. Отправка форм в БД (api.php)
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    if (form.closest('.contact-form-box') || form.closest('.review-form-wrapper')) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const inputs = form.querySelectorAll('input, select, textarea');
        let payload = {};
        inputs.forEach(input => {
          if (input.name) payload[input.name] = input.value.trim();
        });

        // Простая проверка телефона/контакта (если есть)
        if (payload.contact && payload.contact.length < 5) {
          alert('Пожалуйста, введите корректный номер телефона или email.');
          return;
        }

        try {
          const response = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          const result = await response.json();

          if (result.status === 'success') {
            form.reset();
            thanksModal.classList.add('active');
            document.body.style.overflow = 'hidden';
          } else {
            alert('Ошибка при сохранении: ' + (result.message || 'попробуйте позже'));
          }
        } catch (error) {
          console.error('Ошибка отправки:', error);
          alert('Сервер недоступен. Убедитесь, что сайт запущен через PHP-сервер (OpenServer/XAMPP).');
        }
      });
    }
  });

  // 6. Автовыбор услуги на странице контактов
  const urlParams = new URLSearchParams(window.location.search);
  const serviceParam = urlParams.get('service');
  if (serviceParam) {
    const select = document.getElementById('service-select');
    if (select) {
      for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === serviceParam) {
          select.selectedIndex = i;
          break;
        }
      }
    }
  }

  // 7. Страница эксперта
  const expertNameEl = document.getElementById('expert-name');
  if (expertNameEl) {
    const expertsData = {
      natalia: { /* ... данные Натальи ... */ },
      ivan: { /* ... данные Ивана ... */ },
      anna: { /* ... данные Анны ... */ }
    };
    const expertId = urlParams.get('id') || 'natalia';
    const data = expertsData[expertId];
    if (data) {
      document.title = data.name + " — Эксперт Клуб";
      expertNameEl.innerText = data.name;
      document.getElementById('expert-role').innerText = data.role;
      document.getElementById('expert-desc').innerText = data.desc;
      // ... фото и навыки ...
    }
  }
});