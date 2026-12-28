// Skrypty strony Ośrodka Jeździeckiego Lubcza.
'use strict';

// Formularz rezerwacji: pokazuje cenę i wysyła zgłoszenie e-mailem przez Web3Forms.
(() => {
  const form = document.getElementById('booking-form');
  if (!form) return;

  const ride = document.getElementById('booking-ride');
  const date = document.getElementById('booking-date');
  const phone = document.getElementById('booking-phone');
  const price = document.getElementById('booking-price');
  const status = document.getElementById('booking-status');
  const button = form.querySelector('button[type="submit"]');

  // Nie pozwalaj wybrać daty z przeszłości (ani sprzed otwarcia, zob. min w HTML).
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0')).join('-');
  if (today > date.min) date.min = today;

  const currentPrice = () => {
    const value = ride.selectedOptions[0]?.dataset.price;
    return value ? `${value} zł` : '—';
  };
  const showPrice = () => { price.textContent = currentPrice(); };
  const showStatus = (text, type) => {
    status.textContent = text;
    status.dataset.type = type;
  };

  // Wzorzec polskich numerów komórkowych jest w atrybucie pattern w HTML.
  const checkPhone = () => {
    phone.setCustomValidity('');
    if (phone.validity.patternMismatch) phone.setCustomValidity(phone.title);
  };
  // Jednolity zapis w e-mailu: +48 600 100 200.
  const formatPhone = (value) =>
    `+48 ${value.replace(/\D/g, '').slice(-9).replace(/(\d{3})(?=\d)/g, '$1 ')}`;

  phone.addEventListener('input', checkPhone);
  checkPhone();
  ride.addEventListener('change', showPrice);
  showPrice();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.Telefon = formatPhone(data.Telefon);
    data.Cena = currentPrice();
    data.subject = `Rezerwacja: ${data.Jazda}, ${data.Data} ${data.Godzina}`;

    button.disabled = true;
    showStatus('Wysyłanie…', 'info');
    try {
      if (data.access_key === 'YOUR_ACCESS_KEY_HERE') throw new Error('Brak klucza Web3Forms');
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(`Web3Forms: ${response.status}`);
      form.reset();
      showPrice();
      showStatus('Dziękujemy! Zgłoszenie zostało wysłane. Poczekaj na SMS z potwierdzeniem terminu.', 'ok');
    } catch (error) {
      console.error(error);
      showStatus('Nie udało się wysłać zgłoszenia. Spróbuj ponownie lub zadzwoń: 695 922 825.', 'error');
    } finally {
      button.disabled = false;
    }
  });
})();
