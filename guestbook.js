/* अतिथि पुस्तिका — फ़ॉर्म को बिना पेज बदले भेजना।
   जावास्क्रिप्ट बंद हो तो फ़ॉर्म सीधे FormSubmit पर जाता है, इसलिए हर हाल में काम करता है। */
(function () {
  var form = document.getElementById('gb-form');
  if (!form || !window.fetch || !window.FormData) return;

  var status = document.getElementById('gb-status');
  var button = document.getElementById('gb-send');
  var endpoint = 'https://formsubmit.co/ajax/54f7e1fdec8f4a6a1babd225f38610fa';

  function say(text) {
    if (status) status.textContent = text;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var data = {};
    new FormData(form).forEach(function (value, key) {
      data[key] = value;
    });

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
