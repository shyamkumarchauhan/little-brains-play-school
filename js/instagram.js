/* ============================================
   Instagram Reels on the Videos page
   ============================================
   HOW TO ADD A REEL:
   1. Open the reel on Instagram (instagram.com/littlebrainsplayschool).
   2. Tap "..." > "Copy link".
   3. Paste the link into the list below, in quotes, followed by a comma.
      Example:  'https://www.instagram.com/reel/ABC123xyz/',
   The newest reel should go first. Posts (/p/...) work too.
   ============================================ */

var INSTAGRAM_REELS = [
  // 'https://www.instagram.com/reel/PASTE_REEL_ID_HERE/',
];

var INSTAGRAM_PROFILE = 'https://www.instagram.com/littlebrainsplayschool/';

(function () {
  var grid = document.getElementById('instaGrid');
  if (!grid) return;

  var reels = INSTAGRAM_REELS.filter(function (url) {
    return /^https:\/\/www\.instagram\.com\/(reel|p|tv)\/[\w-]+\/?/.test(url);
  });

  if (reels.length === 0) {
    grid.classList.add('insta-empty');
    grid.innerHTML =
      '<a class="insta-teaser" href="' + INSTAGRAM_PROFILE + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="insta-teaser-icon">&#127916;</span>' +
      '<strong>Our reels are on Instagram!</strong>' +
      '<span>Songs, dances, crafts and classroom fun &mdash; tap to watch @littlebrainsplayschool</span>' +
      '</a>';
    return;
  }

  reels.forEach(function (url) {
    var permalink = url.split('?')[0].replace(/\/?$/, '/');
    var card = document.createElement('div');
    card.className = 'insta-item';
    var quote = document.createElement('blockquote');
    quote.className = 'instagram-media';
    quote.setAttribute('data-instgrm-permalink', permalink + '?utm_source=ig_embed');
    quote.setAttribute('data-instgrm-version', '14');
    var link = document.createElement('a');
    link.href = permalink;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Watch this reel on Instagram';
    quote.appendChild(link);
    card.appendChild(quote);
    grid.appendChild(card);
  });

  // Instagram's own script turns each blockquote into a playable embed.
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.instagram.com/embed.js';
  script.onload = function () {
    if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
  };
  document.body.appendChild(script);
})();
