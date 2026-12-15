/* अतिथि पुस्तिका — फ़ॉर्म को बिना पेज बदले भेजना और स्क्रीन रीडर के लिए गलतियाँ बताना।
   जावास्क्रिप्ट बंद हो तो फ़ॉर्म सीधे FormSubmit पर जाता है, इसलिए हर हाल में काम करता है। */
(function () {
  var form = document.getElementById('gb-form');
  if (!form || !window.fetch || !window.FormData) return;

  var status = document.getElementById('gb-status');
  var errorBox = document.getElementById('gb-error');
  var button = document.getElementById('gb-send');
  var endpoint = 'https://formsubmit.co/ajax/54f7e1fdec8f4a6a1babd225f38610fa';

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
    event.preventDefault();
    clearAll();

    var bad = check();
    if (bad.length) {
      var first = bad[0];
      if (errorBox) {
        errorBox.textContent = bad.length === 1
          ? 'एक जानकारी ठीक नहीं है। नीचे बताया गया है।'
          : bad.length + ' जानकारियाँ ठीक नहीं हैं। नीचे बताया गया है।';
        errorBox.hidden = false;
      }
      say('');
      if (first.el) first.el.focus();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (value, key) {
      data[key] = value;
    });

    if (data._honey) {
      form.reset();
      say('धन्यवाद! आपकी बात भेज दी गई है। जाँच के बाद यह इस पेज पर दिखेगी।');
      return;
    }

    button.disabled = true;
    say('भेजा जा रहा है, कृपया रुकिए…');

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (result && String(result.success) === 'true') {
          form.reset();
          say('धन्यवाद! आपकी बात भेज दी गई है। जाँच के बाद यह इस पेज पर दिखेगी।');
        } else {
          say('क्षमा करें, बात नहीं भेजी जा सकी। कृपया दोबारा कोशिश करें, या मुझे WhatsApp पर संपर्क करें।');
        }
      })
      .catch(function () {
        say('क्षमा करें, बात नहीं भेजी जा सकी। कृपया दोबारा कोशिश करें, या मुझे WhatsApp पर संपर्क करें।');
      })
      .then(function () {
        button.disabled = false;
      });
  });
})();
