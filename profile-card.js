
    const root = document.documentElement;
    const card = document.querySelector('.card');
    const themeToggle = document.querySelector('#theme-toggle');
    const savedTheme = localStorage.getItem('profile-card-theme');
    if (savedTheme === 'dark') root.dataset.theme = 'dark';
    updateToggle();

    themeToggle.addEventListener('click', () => {
      const isDark = root.dataset.theme !== 'dark';
      root.dataset.theme = isDark ? 'dark' : 'light';
      localStorage.setItem('profile-card-theme', isDark ? 'dark' : 'light');
      updateToggle();
    });

    function updateToggle() {
      const isDark = root.dataset.theme === 'dark';
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    const badgeCard = document.querySelector('#badge-card');
    const badgeFront = document.querySelector('.badge-front');
    const badgeBack = document.querySelector('.badge-back');
    const flipToggle = document.querySelector('#flip-toggle');
    const flipBack = document.querySelector('#flip-back');
    function setBadgeFlipped(flipped, moveFocus = true) {
      badgeCard.classList.toggle('is-flipped', flipped);
      badgeFront.inert = flipped;
      badgeBack.inert = !flipped;
      badgeFront.setAttribute('aria-hidden', String(flipped));
      badgeBack.setAttribute('aria-hidden', String(!flipped));
      flipToggle.setAttribute('aria-pressed', String(flipped));
      if (moveFocus) (flipped ? flipBack : flipToggle).focus();
    }
    setBadgeFlipped(false, false);
    flipToggle.addEventListener('click', () => setBadgeFlipped(true));
    flipBack.addEventListener('click', () => setBadgeFlipped(false));

    const contactToggle = document.querySelector('#contact-toggle');
    const contactPanel = document.querySelector('#contact-panel');
    const nameInput = document.querySelector('#contact-name');
    const emailInput = document.querySelector('#contact-email');
    const messageInput = document.querySelector('#contact-message');
    const wordCount = document.querySelector('#word-count');
    const nameError = document.querySelector('#name-error');
    const emailError = document.querySelector('#email-error');
    const messageError = document.querySelector('#message-error');
    const contactForm = document.querySelector('#contact-form');
    const submitButton = document.querySelector('#submit-button');
    function setContactOpen(open) {
      card.classList.toggle('is-contact-open', open);
      contactPanel.inert = !open;
      contactPanel.setAttribute('aria-hidden', String(!open));
      contactToggle.inert = open;
      contactToggle.setAttribute('aria-expanded', String(open));
      if (open) window.setTimeout(() => nameInput.focus(), 250);
      else contactToggle.focus();
    }
    contactToggle.addEventListener('click', () => setContactOpen(contactPanel.inert));
    document.querySelector('#contact-close').addEventListener('click', () => setContactOpen(false));

    function messageWords() { return (messageInput.value.trim().match(/\S+/g) || []).length; }
    function updateWordCount() {
      const count = messageWords();
      wordCount.textContent = `${count} / 250 words`;
      wordCount.classList.toggle('over-limit', count > 250);
      messageError.textContent = count > 250 ? 'Please keep your message to 250 words or fewer.' : '';
    }
    function validateName() {
      const value = nameInput.value.trim();
      const valid = value.length > 0 && /^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(value);
      nameError.textContent = valid ? '' : 'Enter a name using letters, spaces, hyphens, or apostrophes.';
      return valid;
    }
    function validateEmail() {
      emailInput.value = emailInput.value.trim();
      const valid = emailInput.value.length > 0 && emailInput.checkValidity();
      emailError.textContent = valid ? '' : 'Enter a valid email address, such as name@example.com.';
      return valid;
    }
    nameInput.addEventListener('input', () => { if (nameError.textContent) validateName(); });
    emailInput.addEventListener('input', () => { if (emailError.textContent) validateEmail(); });
    messageInput.addEventListener('input', updateWordCount);
    updateWordCount();

    const toast = document.querySelector('#toast');
    const toastIcon = document.querySelector('#toast-icon');
    const toastMessage = document.querySelector('#toast-message');
    let toastTimeout;
    function showToast(success, message = '') {
      window.clearTimeout(toastTimeout);
      toast.classList.toggle('is-error', !success);
      toastIcon.textContent = success ? '✓' : '⚠';
      toastMessage.textContent = message || (success ? 'Message sent successfully!' : 'Something went wrong. Please try again.');
      toast.classList.add('is-visible');
      toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
    }

    const copyEmailButton = document.querySelector('#copy-email');
    async function copyText(text) {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const temporaryInput = document.createElement('textarea');
      temporaryInput.value = text;
      temporaryInput.setAttribute('readonly', '');
      temporaryInput.style.position = 'fixed';
      temporaryInput.style.opacity = '0';
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand('copy');
      temporaryInput.remove();
      if (!copied) throw new Error('Clipboard copy was not available.');
    }
    copyEmailButton.addEventListener('click', async () => {
      try {
        await copyText(copyEmailButton.dataset.email);
        showToast(true, 'Email copied!');
      } catch {
        showToast(false, 'Email could not be copied. Please try again.');
      }
    });
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitButton.disabled) return;
      const validName = validateName();
      const validEmail = validateEmail();
      updateWordCount();
      const validMessage = messageInput.value.trim().length > 0 && messageWords() <= 250;
      if (!validMessage && !messageError.textContent) messageError.textContent = 'Please enter a message.';
      if (!(validName && validEmail && validMessage)) {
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
        const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData, headers: { Accept: 'application/json' } });
        const result = await response.json();
        if (!response.ok || result.success !== true) throw new Error('Web3Forms submission was not successful.');
        showToast(true);
        contactForm.reset();
        nameError.textContent = '';
        emailError.textContent = '';
        messageError.textContent = '';
        updateWordCount();
      } catch {
        showToast(false);
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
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
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) setLightboxOpen(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (lightbox.classList.contains('is-open')) setLightboxOpen(false);
        else if (card.classList.contains('is-contact-open')) setContactOpen(false);
      }
      if (event.key === 'Tab' && lightbox.classList.contains('is-open')) {
        event.preventDefault();
        lightboxClose.focus();
      }
    });
  
