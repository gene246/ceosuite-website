/**
 * ceosuite/js/pages/posts.js  -  blog.html and news.html (article lists)
 * ---------------------------------------------------------------------------
 * <main data-kind="blog">  or  data-kind="news"  picks the data set:
 *   blog → data/blog.js (CEO_BLOG)      news → data/news.js (CEO_NEWS)
 * Features: sort dropdown (newest / oldest / A-Z / Z-A) + pagination (9 per page).
 * Articles open in post.html?type=<kind>&slug=<slug>.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';
  var E = CEO.esc, PER_PAGE = 9;
  var kind = document.querySelector('[data-kind]').getAttribute('data-kind');
  var posts = (kind === 'blog' ? window.CEO_BLOG : window.CEO_NEWS) || [];
  var sortSel = document.getElementById('sort'), grid = document.getElementById('grid'), pager = document.getElementById('pager'), page = 1;

  var SORTS = {
    newest: function (a, b) { return b.date.localeCompare(a.date); },
    oldest: function (a, b) { return a.date.localeCompare(b.date); },
    az: function (a, b) { return a.title.localeCompare(b.title); },
    za: function (a, b) { return b.title.localeCompare(a.title); },
  };

  function draw() {
    var list = posts.slice().sort(SORTS[sortSel.value]);
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = Math.min(page, pages);
    grid.innerHTML = list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(function (p) {
      return '<a class="post-card" href="post.html?type=' + kind + '&slug=' + encodeURIComponent(p.slug) + '">' +
        (p.image ? '<img src="' + E(p.image) + '" alt="" loading="lazy">' : '') +
        '<div class="post-card__body"><time datetime="' + E(p.date) + '">' + E(CEO.fmtDate(p.date)) + '</time>' +
        '<h3>' + E(p.title) + '</h3><p>' + E(p.excerpt) + '</p><span class="link-arrow">Read More</span></div></a>';
    }).join('');
    pager.innerHTML = pages > 1 ? Array.from({ length: pages }, function (_, i) {
      return '<button type="button" data-page="' + (i + 1) + '" class="' + (i + 1 === page ? 'is-active' : '') + '" aria-label="Page ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('') : '';
  }

  sortSel.addEventListener('change', function () { page = 1; draw(); });
  pager.addEventListener('click', function (e) {
    var b = e.target.closest('[data-page]');
    if (b) { page = +b.getAttribute('data-page'); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  draw();
})();
