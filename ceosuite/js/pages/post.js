/**
 * ceosuite/js/pages/post.js  -  post.html?type=blog|news&slug=...
 * Shows one article from data/blog.js or data/news.js, plus three more posts.
 */
(function () {
  'use strict';
  var E = CEO.esc, type = CEO.qs('type') === 'blog' ? 'blog' : 'news', slug = CEO.qs('slug');
  var posts = (type === 'blog' ? window.CEO_BLOG : window.CEO_NEWS) || [];
  var post = posts.filter(function (p) { return p.slug === slug; })[0];
  var el = document.getElementById('post');

  if (!post) {
    el.innerHTML = '<div class="article"><h1>Article not found</h1><p><a class="accent" href="' + type + '.html">Back to ' + type + '</a></p></div>';
    return;
  }
  document.title = post.title + ' | CEO SUITE';

  var more = posts.filter(function (p) { return p.slug !== slug; }).slice(0, 3);
  el.innerHTML =
    '<div class="article"><a class="link-arrow" href="' + type + '.html">Back</a><h1>' + E(post.title) + '</h1>' +
    '<time class="muted" datetime="' + E(post.date) + '">' + E(CEO.fmtDate(post.date)) + '</time>' +
    (post.image ? '<img class="article__hero" src="' + E(post.image) + '" alt="">' : '') +
    '<div class="article__body">' + SafeContent.html(post.body) + '</div></div>' +
    (more.length ? '<div style="margin-top:64px"><div class="section__head"><h2>Recent Posts</h2></div><div class="post-grid">' + more.map(function (p) {
      return '<a class="post-card" href="post.html?type=' + type + '&slug=' + encodeURIComponent(p.slug) + '">' +
        (p.image ? '<img src="' + E(p.image) + '" alt="" loading="lazy">' : '') +
        '<div class="post-card__body"><time>' + E(CEO.fmtDate(p.date)) + '</time><h3>' + E(p.title) + '</h3><span class="link-arrow">Read More</span></div></a>';
    }).join('') + '</div></div>' : '');
})();
