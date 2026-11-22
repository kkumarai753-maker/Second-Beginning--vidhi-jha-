import { buildEnquiryLinks, matchesMoment } from './site-utils.js';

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
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});

const interestDialog = document.querySelector('#interest-dialog');
const interestSelect = document.querySelector('#visitor-interest');
const visitorName = document.querySelector('#visitor-name');
function refreshEnquiryLink() {
  document.querySelector('#interest-whatsapp').href = buildEnquiryLinks(visitorName.value, interestSelect.value).whatsapp;
}
function showInterest(interest) {
  interestSelect.value = interest;
  refreshEnquiryLink();
  openDialog(interestDialog);
}
document.querySelectorAll('.interest-trigger').forEach(button => {
  button.addEventListener('click', () => showInterest(button.dataset.interest));
});
visitorName.addEventListener('input', refreshEnquiryLink);
interestSelect.addEventListener('change', refreshEnquiryLink);
refreshEnquiryLink();
document.querySelector('#interest-form').addEventListener('submit', event => {
  event.preventDefault();
  window.location.href = buildEnquiryLinks(visitorName.value, interestSelect.value).email;
});

const experiences = {
  connection: { title: 'Find your people', interest: 'Friendship and connection', description: 'A conversation can be the beginning of a meaningful friendship. Explore opportunities to meet women who share your curiosity and interests.', items: ['Networking meets and shared conversations', 'Space to share your experiences and talents', 'Connections with like-minded women'] },
  learning: { title: 'Keep discovering', interest: 'Learning and new skills', description: 'Make room for the things you have always wanted to explore. The community programme brings learning, hobbies and women’s entrepreneurship into the conversation.', items: ['Hobby workshops and creative interests', 'Skill development and lifelong learning', 'Women’s entrepreneurship and talent sharing'] },
  wellbeing: { title: 'Make time for you', interest: 'Wellbeing and inspiration', description: 'Your voice, feelings and interests deserve attention. Community conversations create room to listen, learn and feel encouraged.', items: ['Health and wellbeing sessions', 'Motivational talks and shared experiences', 'Conversations about confidence and self-worth'] },
  celebrations: { title: 'Celebrate together', interest: 'Celebrations and community activities', description: 'Make memories through shared interests, cultural experiences and moments of celebration.', items: ['Festival celebrations and cultural programmes', 'Travel, picnic and recreational activities', 'Community service initiatives'] }
};
const experienceDialog = document.querySelector('#experience-dialog');
let selectedExperience = experiences.connection;
document.querySelectorAll('.experience-trigger').forEach(button => {
  button.addEventListener('click', () => {
    selectedExperience = experiences[button.dataset.experience];
    document.querySelector('#experience-title').textContent = selectedExperience.title;
    document.querySelector('#experience-description').textContent = selectedExperience.description;
    document.querySelector('#experience-list').replaceChildren(...selectedExperience.items.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
    openDialog(experienceDialog);
  });
});
document.querySelector('#experience-enquire').addEventListener('click', () => {
  experienceDialog.close();
  showInterest(selectedExperience.interest);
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

const moments = document.querySelectorAll('.moment-card');
const categorySelect = document.querySelector('#moment-category');
const momentSearch = document.querySelector('#moment-search');
const filterDisclosure = document.querySelector('#moment-filter');
function applyMomentFilters() {
  let count = 0;
  moments.forEach(card => {
    card.hidden = !matchesMoment(card.dataset.category, card.textContent, categorySelect.value, momentSearch.value);
    if (!card.hidden) count += 1;
  });
  document.querySelector('#current-filter').textContent = categorySelect.selectedOptions[0].textContent;
  document.querySelector('#filter-status').textContent = categorySelect.value === 'all' && !momentSearch.value.trim() ? `Showing all ${count} moments` : `${count} ${count === 1 ? 'moment' : 'moments'} found`;
  document.querySelector('#empty-moments').hidden = count !== 0;
}
categorySelect.addEventListener('change', applyMomentFilters);
momentSearch.addEventListener('input', applyMomentFilters);
document.querySelector('#apply-filters').addEventListener('click', () => {
  applyMomentFilters();
  filterDisclosure.open = false;
  filterDisclosure.querySelector('summary').focus();
});
document.querySelectorAll('.reset-filters').forEach(button => button.addEventListener('click', () => {
  categorySelect.value = 'all';
  momentSearch.value = '';
  applyMomentFilters();
  filterDisclosure.open = false;
  filterDisclosure.querySelector('summary').focus();
}));
document.addEventListener('pointerdown', event => {
  if (!filterDisclosure.contains(event.target)) filterDisclosure.open = false;
});
filterDisclosure.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    filterDisclosure.open = false;
    filterDisclosure.querySelector('summary').focus();
  }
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
