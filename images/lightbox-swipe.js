(function() {
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightbox-img');
  var originalOpenLightbox = window.openLightbox;
  if (!lightbox || !lightboxImage || typeof originalOpenLightbox !== 'function') return;

  var photos = Array.prototype.map.call(document.querySelectorAll('.gallery-item'), function(item) {
    var image = item.querySelector('img');
    if (!image) return null;
    var footerCaption = item.querySelector('.gallery-item-footer span');
    return {
      src: image.getAttribute('src'),
      caption: footerCaption ? footerCaption.textContent : image.alt
    };
  }).filter(function(photo) {
    return photo !== null;
  });
  var currentPhotoIndex = -1;
  var touchStart = null;

  window.openLightbox = function(src, caption) {
    currentPhotoIndex = photos.findIndex(function(photo) {
      return photo.src === src;
    });
    return originalOpenLightbox(src, caption);
  };

  function showPhoto(index) {
    currentPhotoIndex = (index + photos.length) % photos.length;
    lightboxImage.src = photos[currentPhotoIndex].src;
    document.getElementById('lightbox-caption').textContent = photos[currentPhotoIndex].caption;
  }

  if (photos.length > 1) {
    lightbox.classList.add('has-lightbox-nav');
    var previousButton = document.createElement('button');
    previousButton.type = 'button';
    previousButton.className = 'lightbox-nav lightbox-prev';
    previousButton.setAttribute('aria-label', 'Previous photo');
    previousButton.textContent = '\u276E';

    var nextButton = document.createElement('button');
    nextButton.type = 'button';
    nextButton.className = 'lightbox-nav lightbox-next';
    nextButton.setAttribute('aria-label', 'Next photo');
    nextButton.textContent = '\u276F';

    previousButton.addEventListener('click', function(event) {
      event.preventDefault();
      event.stopPropagation();
      showPhoto(currentPhotoIndex - 1);
    });
    nextButton.addEventListener('click', function(event) {
      event.preventDefault();
      event.stopPropagation();
      showPhoto(currentPhotoIndex + 1);
    });

    lightbox.appendChild(previousButton);
    lightbox.appendChild(nextButton);
  }

  lightbox.addEventListener('touchstart', function(event) {
    if (!lightbox.classList.contains('active') || event.target !== lightboxImage || event.touches.length !== 1) {
      touchStart = null;
      return;
    }
    touchStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }, { passive: true });

  lightbox.addEventListener('touchend', function(event) {
    if (!touchStart || event.changedTouches.length !== 1 || photos.length < 2) {
      touchStart = null;
      return;
    }
    var deltaX = event.changedTouches[0].clientX - touchStart.x;
    var deltaY = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    event.preventDefault();
    showPhoto(currentPhotoIndex + (deltaX < 0 ? 1 : -1));
  }, { passive: false });

  lightbox.addEventListener('touchcancel', function() {
    touchStart = null;
  }, { passive: true });
})();
