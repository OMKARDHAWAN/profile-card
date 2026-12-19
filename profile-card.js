const root = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const themeLabel = document.querySelector('#theme-label');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const savedTheme = localStorage.getItem('profile-card-theme');

root.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

function updateThemeUI() {
  const isDark = root.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  if (themeLabel) themeLabel.textContent = isDark ? 'Dark' : 'Light';
  if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#121311' : '#eaeae3');
}

function setTheme(nextTheme) {
  root.dataset.theme = nextTheme;
  localStorage.setItem('profile-card-theme', nextTheme);
  updateThemeUI();
}

themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const bounds = themeToggle.getBoundingClientRect();
  root.style.setProperty('--theme-origin-x', `${bounds.left + bounds.width / 2}px`);
  root.style.setProperty('--theme-origin-y', `${bounds.top + bounds.height / 2}px`);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !document.startViewTransition) {
    setTheme(nextTheme);
    return;
  }

  document.startViewTransition(() => setTheme(nextTheme));
});
updateThemeUI();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
let pointerFrame = 0;

function resetParallax() {
  for (const property of [
    '--background-shift-x', '--background-shift-y',
    '--photo-shift-x', '--photo-shift-y',
    '--arrow-shift-x', '--arrow-shift-y',
    '--spark-large-shift-x', '--spark-large-shift-y',
    '--spark-small-shift-x', '--spark-small-shift-y',
    '--smile-shift-x', '--smile-shift-y'
  ]) root.style.setProperty(property, '0px');
}

if (finePointer.matches && !reduceMotion.matches) {
  window.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches) {
      resetParallax();
      return;
    }
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      const put = (name, amount) => root.style.setProperty(name, `${amount.toFixed(2)}px`);
      put('--background-shift-x', x * 5);
      put('--background-shift-y', y * 5);
      put('--photo-shift-x', x * -10);
      put('--photo-shift-y', y * -7);
      put('--arrow-shift-x', x * 8);
      put('--arrow-shift-y', y * 6);
      put('--spark-large-shift-x', x * -5);
      put('--spark-large-shift-y', y * 4);
      put('--spark-small-shift-x', x * 4);
      put('--spark-small-shift-y', y * -5);
      put('--smile-shift-x', x * -7);
      put('--smile-shift-y', y * 5);
    });
  }, { passive: true });
  window.addEventListener('pointerleave', resetParallax);
  reduceMotion.addEventListener('change', (event) => {
    if (event.matches) resetParallax();
  });
}

const toast = document.querySelector('#toast');
const toastIcon = document.querySelector('#toast-icon');
const toastMessage = document.querySelector('#toast-message');
let toastTimeout;

const stage = document.querySelector('#card-stage');
const contactToggle = document.querySelector('#contact-toggle');
const contactSubtitle = document.querySelector('#contact-subtitle');
const contactPanel = document.querySelector('#contact-panel');
const contactClose = document.querySelector('#contact-close');

function showToast(success, message = '') {
  window.clearTimeout(toastTimeout);
  toast.classList.toggle('is-error', !success);
  toastIcon.textContent = success ? '✓' : '⚠';
  toastMessage.textContent = message || (success ? 'Message sent successfully!' : 'Something went wrong. Please try again.');
  toast.classList.add('is-visible');
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
}

function setContactOpen(open, returnFocus = true) {
  stage.classList.toggle('is-contact-open', open);
  contactPanel.inert = !open;
  contactPanel.setAttribute('aria-hidden', String(!open));
  contactToggle.setAttribute('aria-expanded', String(open));
  if (contactSubtitle) contactSubtitle.textContent = open ? 'close form' : 'get in touch';

  if (open) {
    window.setTimeout(() => {
      document.querySelector('#contact-name')?.focus();
    }, 320);
  } else if (returnFocus) {
    contactToggle.focus();
  }
}

contactToggle.addEventListener('click', () => setContactOpen(contactPanel.inert));
contactClose.addEventListener('click', () => setContactOpen(false));

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#contact-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const submitButton = document.querySelector('#submit-button');
const submitButtonDefaultHTML = submitButton.innerHTML;
const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');

function messageWords() {
  return (messageInput.value.trim().match(/\S+/g) || []).length;
}

function validateForm() {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();
  const nameValid = name.length > 0;
  emailInput.value = email;
  const emailValid = email.length > 0 && emailInput.checkValidity();
  const messageValid = message.length > 0 && messageWords() <= 250;

  nameError.textContent = nameValid ? '' : 'Please enter your name.';
  emailError.textContent = emailValid ? '' : 'Please enter a valid email address.';
  messageError.textContent = messageValid
    ? ''
    : (message.length ? 'Please keep your message to 250 words or fewer.' : 'Please enter a message.');
  return nameValid && emailValid && messageValid;
}

contactForm.addEventListener('input', (event) => {
  const field = event.target;
  if (field === nameInput && nameError.textContent) {
    nameError.textContent = nameInput.value.trim() ? '' : 'Please enter your name.';
  }
  if (field === emailInput && emailError.textContent) {
    emailError.textContent = emailInput.checkValidity() ? '' : 'Please enter a valid email address.';
  }
  if (field === messageInput && messageError.textContent) {
    const words = messageWords();
    messageError.textContent = !messageInput.value.trim()
      ? 'Please enter a message.'
      : (words > 250 ? 'Please keep your message to 250 words or fewer.' : '');
  }
});

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  if (!validateForm()) {
    showToast(false, 'Please check the required fields and email address.');
    contactForm.querySelector('.field-error:not(:empty)')?.previousElementSibling?.focus?.();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Sending...';

  const formData = new FormData();
  formData.append('access_key', '47c2c704-06c7-4e1a-ba39-878199a9e85d');
  formData.append('name', nameInput.value.trim());
  formData.append('email', emailInput.value.trim());
  formData.append('message', messageInput.value.trim());

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error('Web3Forms submission failed.');
    contactForm.reset();
    nameError.textContent = '';
    emailError.textContent = '';
    messageError.textContent = '';
    showToast(true, 'Message sent successfully!');
  } catch {
    showToast(false, 'Something went wrong. Please try again.');
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = submitButtonDefaultHTML;
  }
});

const lightbox = document.querySelector('#lightbox');
const photoOpen = document.querySelector('#photo-open');
const lightboxClose = document.querySelector('#lightbox-close');

function setLightboxOpen(open) {
  lightbox.classList.toggle('is-open', open);
  lightbox.inert = !open;
  lightbox.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) lightboxClose.focus();
  else photoOpen.focus();
}

photoOpen.addEventListener('click', () => setLightboxOpen(true));
lightboxClose.addEventListener('click', () => setLightboxOpen(false));
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) setLightboxOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
    setLightboxOpen(false);
  } else if (event.key === 'Escape' && stage.classList.contains('is-contact-open')) {
    setContactOpen(false);
  }

  if (event.key === 'Tab' && lightbox.classList.contains('is-open')) {
    event.preventDefault();
    lightboxClose.focus();
  }
});
