// Menu: items that do not fit move into the drop-down, and the section being read is marked.
(function () {
  var nav = document.querySelector('.menu nav'), list = nav.querySelector('.menu-list'),
      more = nav.querySelector('.menu-more'), rest = nav.querySelector('.menu-rest'),
      links = [].slice.call(list.querySelectorAll('a'));

  function open(yes) {
    rest.hidden = !yes;
    more.setAttribute('aria-expanded', yes);
  }
  function fit() {
    while (rest.firstElementChild) list.appendChild(rest.firstElementChild);
    more.hidden = true;
    var room = nav.clientWidth - 16 - list.offsetLeft;
    if (list.scrollWidth <= room) return open(false);
    more.hidden = false;
    room -= more.offsetWidth;
    while (list.lastElementChild && list.scrollWidth > room) rest.insertBefore(list.lastElementChild, rest.firstElementChild);
  }
  more.addEventListener('click', function () { open(rest.hidden); });
  document.addEventListener('click', function (e) {
    if (!more.contains(e.target) && (!rest.contains(e.target) || e.target.closest('a'))) open(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });

  function mark(link) {
    links.forEach(function (a) { if (a === link) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  var sections = links.map(function (a) { return { link: a, el: document.getElementById(a.hash.slice(1)) }; })
    .filter(function (s) { return s.el; });
  function follow() {
    var now = sections[0];
    sections.forEach(function (s) { if (s.el.getBoundingClientRect().top <= 160) now = s; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = sections[sections.length - 1];
    mark(now.link);
  }
  var width = 0;
  function resize() { if (innerWidth !== width) { width = innerWidth; fit(); } }
  addEventListener('resize', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  resize();

  if (sections.length > 1) {
    var waiting = false;
    addEventListener('scroll', function () {
      if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; follow(); }); }
    }, { passive: true });
    follow();
  } else {
    mark(links.filter(function (a) { return location.pathname.indexOf(a.hash.slice(1)) > 0; })[0]);
  }
})();

// "Show more" buttons: <button data-more="id of the hidden part">
document.querySelectorAll('[data-more]').forEach(function (button) {
  var part = document.getElementById(button.dataset.more), label = button.textContent;
  button.addEventListener('click', function () {
    part.hidden = !part.hidden;
    button.textContent = part.hidden ? label : 'Show less';
  });
});
