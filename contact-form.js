'use strict';

// Commercial and Builder Program messages go to Superior Security, not SafeStreets.
const contactForm = document.querySelector('#business-contact-form');
if (contactForm) {
  const topic = contactForm.querySelector('#contact-topic');
  const message = contactForm.querySelector('#contact-message');
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('#contact-status');
  const unavailable = contactForm.querySelector('#contact-unavailable');
  const query = new URLSearchParams(window.location.search);

  if (query.get('topic') === 'commercial' || query.get('topic') === 'builder') {
    topic.value = query.get('topic');
  }
  if (query.get('purpose') === 'commission' && topic.value === 'builder') {
    message.value = 'I would like to know more about builder referral commissions.';
  }
  const propertyPrompts = new Map([
    ['business', 'I would like to discuss security and life-safety options for a commercial business.'],
    ['hotel', 'I would like to discuss security and life-safety options for a hotel.'],
    ['apartment', 'I would like to discuss security and life-safety options for an apartment or multifamily property.'],
    ['senior-living', 'I would like to discuss security and life-safety options for a senior living community.'],
  ]);
  const propertyPrompt = propertyPrompts.get(query.get('property'));
  if (topic.value === 'commercial' && propertyPrompt) message.value = propertyPrompt;
  document.querySelectorAll('[data-contact-topic]').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.contactTopic === 'commercial' || link.dataset.contactTopic === 'builder') {
        topic.value = link.dataset.contactTopic;
      }
    });
  });

  const setStatus = (state, text, focus = false) => {
    status.dataset.state = state;
    status.textContent = text;
    status.hidden = false;
    if (focus) status.focus();
  };
  submitButton.disabled = false;
  unavailable.hidden = true;
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    if (!contactForm.reportValidity()) return;
    const fields = contactForm.elements;
    const payload = {
      topic: fields.namedItem('topic').value,
      name: fields.namedItem('name').value,
      email: fields.namedItem('email').value,
      phone: fields.namedItem('phone').value,
      message: fields.namedItem('message').value,
      contactConsent: fields.namedItem('contactConsent').checked,
      website: fields.namedItem('website').value,
    };
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    setStatus('sending', 'Sending your message…');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 26000);
    try {
      const response = await fetch('/api/contact-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.ok === true) {
        contactForm.reset();
        setStatus('success', 'Thank you. Your message was accepted for delivery to Superior Security.', true);
      } else {
        setStatus('error', result.error || 'Your message could not be sent. Please email chris@superiorsecurity.us.com.', true);
      }
    } catch {
      setStatus('error', 'We could not confirm that your message was sent. Please email chris@superiorsecurity.us.com.', true);
    } finally {
      window.clearTimeout(timer);
      submitButton.disabled = false;
      submitButton.textContent = 'Send message';
    }
  });
}
