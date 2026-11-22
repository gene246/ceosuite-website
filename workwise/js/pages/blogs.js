/**
 * workwise/js/pages/blogs.js  -  blogs.html (list) and blog-post.html?slug=... (article)
 * Data: data/blogs.js. The page decides what to draw from <main data-page="list|post">.
 */
(function () {
  'use strict';
  var E = WW.esc, posts = (window.WW_BLOGS || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
  var mode = document.querySelector('[data-page]').getAttribute('data-page');

  if (mode === 'list') {
    document.getElementById('grid').innerHTML = posts.map(function (p) {
      return '<a class="post-card" href="blog-post.html?slug=' + encodeURIComponent(p.slug) + '"><img src="' + E(p.image) + '" alt="" loading="lazy">' +
        '<div class="post-card__body"><time datetime="' + E(p.date) + '">' + E(WW.fmtDate(p.date)) + '</time><h3>' + E(p.title) + '</h3><p>' + E(p.excerpt) + '</p><span class="more">Read More →</span></div></a>';
    }).join('');
    return;
  }

  var slug = WW.qs('slug'), post = posts.filter(function (p) { return p.slug === slug; })[0];
  var el = document.getElementById('post');
  if (!post) { el.innerHTML = '<div class="article"><h1>Article not found</h1><p><a class="btn btn--navy" href="blogs.html">Back to blogs</a></p></div>'; return; }
  document.title = post.title + ' | Work Wise';
  el.innerHTML = '<div class="article"><a href="blogs.html" style="font-weight:700">← Back</a><h1>' + E(post.title) + '</h1>' +
    '<time class="muted" datetime="' + E(post.date) + '">' + E(WW.fmtDate(post.date)) + '</time>' +
    (post.image ? '<img class="article__hero" src="' + E(post.image) + '" alt="">' : '') + '<div class="article__body">' + SafeContent.html(post.body) + '</div></div>';
})();
