/* Tells Google Tag Manager when someone books, writes or signs up.
   Sends the event name and where on the site it happened. Never sends form contents. */
(function () {
  var KEY = 'pendingLead';
  var layer = window.dataLayer = window.dataLayer || [];

  function send(name, placement) { layer.push({ event: name, placement: placement }); }

  function pageName() {
    return location.pathname.replace(/^\/|\.html$|\/$/g, '') || 'home';
  }

  function spot(el) {
    if (el.closest('.nl-pop')) return 'popup';
    if (el.closest('.sticky-talk')) return 'sticky button';
    if (el.closest('header')) return 'top menu';
    if (el.closest('footer')) return 'footer';
    var section = el.closest('section');
    if (section) {
      if (section.id) return section.id;
      if (section === document.querySelector('section')) return 'top of page';
    }
    return 'page';
  }

  // Booking happens on Google Calendar, so the click is the last step we can see.
  function onClick(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var link = e.target.closest && e.target.closest('a[href*="calendar.google.com/calendar/appointments"], a[href*="calendar.app.google"]');
    if (link) send('book_call_click', pageName() + ': ' + spot(link));
  }
  document.addEventListener('click', onClick);
  document.addEventListener('auxclick', onClick);

  // Remember which form was sent. Count it only when the thank-you page loads.
  document.addEventListener('submit', function (e) {
    var form = e.target, lead = null;
    if (form.getAttribute('data-sv-form')) lead = { event: 'sign_up', done: 'subscribed' };
    else if (form.getAttribute('name') === 'contact') lead = { event: 'generate_lead', done: 'thanks' };
    if (!lead) return;
    lead.placement = pageName() + ': ' + spot(form);
    try { sessionStorage.setItem(KEY, JSON.stringify(lead)); } catch (err) {}
  });

  try {
    var lead = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (lead && lead.done === pageName()) {
      sessionStorage.removeItem(KEY);
      send(lead.event, lead.placement);
    }
  } catch (err) {}
})();
