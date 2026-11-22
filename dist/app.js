const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('is-open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 1001px)').addEventListener('change', closeMenu);

const dialogs = document.querySelectorAll('dialog');
function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add('modal-open');
}
dialogs.forEach(dialog => {
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

const interestDialog = document.querySelector('#interest-dialog');
const interestSelect = document.querySelector('#visitor-interest');
document.querySelectorAll('.interest-trigger').forEach(button => {
  button.addEventListener('click', () => {
    interestSelect.value = button.dataset.interest;
    openDialog(interestDialog);
  });
});
document.querySelector('#interest-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.querySelector('#visitor-name').value.trim();
  const subject = 'Second Beginning — community enquiry';
  const body = `Hello Vidhi ji,\n\n${name ? `My name is ${name}. ` : ''}I would love to know more about Second Beginning.\n\nI am interested in: ${interestSelect.value}.\n\nPlease share the current membership details and upcoming gatherings.\n\nThank you${name ? `,\n${name}` : '.'}`;
  window.location.href = `mailto:secondbeginning50plus@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const photoDialog = document.querySelector('#photo-dialog');
document.querySelectorAll('[data-lightbox]').forEach(button => {
  button.addEventListener('click', () => {
    const fullImage = document.querySelector('#photo-full');
    fullImage.src = button.dataset.lightbox;
    fullImage.alt = button.dataset.caption;
    document.querySelector('#photo-caption').textContent = button.dataset.caption;
    openDialog(photoDialog);
  });
});

const filterButtons = document.querySelectorAll('[data-filter]');
const moments = document.querySelectorAll('.moment-card');
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    moments.forEach(card => {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
      if (!card.hidden) count += 1;
    });
    document.querySelector('#filter-status').textContent = `${count} ${count === 1 ? 'highlight' : 'highlights'} shown.`;
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
if ('IntersectionObserver' in window) {
  const sectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      sectionLinks.forEach(link => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}
