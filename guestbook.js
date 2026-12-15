/* अतिथि पुस्तिका — जाँच (validation) और स्क्रीन रीडर के लिए गलतियाँ बताना।
   फ़ॉर्म खुद FormSubmit पर जाता है (कोई अजाक्स नहीं), इसलिए जावास्क्रिप्ट बंद होने पर भी
   बात पहुँचती है। भेजने के बाद FormSubmit वापस guestbook.html?sent=1 पर लौटा देता है। */
(function () {
  var form = document.getElementById('gb-form');
  if (!form) return;

  var status = document.getElementById('gb-status');
  var errorBox = document.getElementById('gb-error');
  var button = document.getElementById('gb-send');

  var fields = [
    {
      el: document.getElementById('gb-name'),
      err: document.getElementById('gb-name-err'),
      empty: 'अपना नाम लिखें।',
      long: 'नाम साठ अक्षर से छोटा रखें।'
    },
    {
      el: document.getElementById('gb-comment'),
      err: document.getElementById('gb-comment-err'),
      empty: 'अपनी बात लिखें।',
      long: 'बात आठ सौ अक्षर से छोटी रखें।'
    },
    {
      el: document.getElementById('gb-phone'),
      err: document.getElementById('gb-phone-err'),
      empty: '',
      long: 'मोबाइल नंबर ठीक से लिखें, जैसे 9876543210।'
    }
  ];

  function say(text) {
    if (status) status.textContent = text;
  }

  function showError(field, message) {
    if (!field.el || !field.err) return;
    field.err.textContent = message;
    field.err.hidden = false;
    field.el.setAttribute('aria-invalid', 'true');
  }

  function clearError(field) {
    if (!field.el || !field.err) return;
    field.err.textContent = '';
    field.err.hidden = true;
    field.el.removeAttribute('aria-invalid');
  }

  function clearAll() {
    fields.forEach(clearError);
    if (errorBox) {
      errorBox.textContent = '';
      errorBox.hidden = true;
    }
  }

  function check() {
    var bad = [];
    fields.forEach(function (field) {
      if (!field.el) return;
      var value = (field.el.value || '').trim();
      if (field.el.hasAttribute('required') && value === '') {
        showError(field, field.empty);
        bad.push(field);
        return;
      }
      if (field.el.id === 'gb-phone' && value !== '' && !/^[0-9+\-\s()]{6,20}$/.test(value)) {
        showError(field, field.long);
        bad.push(field);
        return;
      }
      if (value.length > (parseInt(field.el.getAttribute('maxlength'), 10) || 100000)) {
        showError(field, field.long);
        bad.push(field);
        return;
      }
      clearError(field);
    });
    return bad;
  }

  fields.forEach(function (field) {
    if (!field.el) return;
    field.el.addEventListener('input', function () {
      if (field.el.getAttribute('aria-invalid') === 'true') clearError(field);
    });
  });

  form.addEventListener('submit', function (event) {
    clearAll();

    var bad = check();
    if (bad.length) {
      event.preventDefault();
      if (errorBox) {
        errorBox.textContent = bad.length === 1
          ? 'एक जानकारी ठीक नहीं है। नीचे बताया गया है।'
          : bad.length + ' जानकारियाँ ठीक नहीं हैं। नीचे बताया गया है।';
        errorBox.hidden = false;
      }
      say('');
      if (bad[0].el) bad[0].el.focus();
      return;
    }

    /* सब ठीक है: फ़ॉर्म अपने आप FormSubmit पर जाएगा, हम रोकते नहीं। */
    say('भेजा जा रहा है, कृपया रुकिए…');
    if (button) button.disabled = true;
  });

  /* भेजने के बाद वापस लौटने पर धन्यवाद दिखाएँ और वहीं फ़ोकस ले जाएँ। */
  if (/(^|[?&])sent=1(&|$)/.test(window.location.search)) {
    window.setTimeout(function () {
      say('धन्यवाद! आपकी बात भेज दी गई है। जाँच के बाद यह इस पेज पर दिखेगी।');
      if (status) {
        status.setAttribute('tabindex', '-1');
        status.focus();
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash);
      }
    }, 100);
  }
})();
