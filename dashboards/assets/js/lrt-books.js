(function () {
  'use strict';

  var apiBase = (window.LRT_API_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');
  var token = localStorage.getItem('lrt_access_token');

  function request(url, options) {
    var config = options || {};
    config.headers = config.headers || {};
    if (token) config.headers.Authorization = 'Bearer ' + token;
    return fetch(apiBase + url, config).then(function (response) {
      return response.json().then(function (result) {
        if (!response.ok || !result.success) {
          throw new Error(result.error && result.error.message ? result.error.message : 'The book service is unavailable.');
        }
        return result.data;
      });
    });
  }

  function displayMessage(container, message, isError) {
    container.replaceChildren();
    var paragraph = document.createElement('p');
    paragraph.textContent = message;
    paragraph.style.color = isError ? 'var(--tt-danger)' : 'var(--tt-muted)';
    container.appendChild(paragraph);
  }

  function formatPrice(priceKobo) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(priceKobo / 100);
  }

  function renderTutorBooks(container, books) {
    container.replaceChildren();
    if (!books.length) {
      displayMessage(container, 'You have not listed any books yet.');
      return;
    }
    books.forEach(function (book) {
      var item = document.createElement('div');
      item.className = 'session-row';
      var icon = document.createElement('i');
      icon.className = 'la la-book';
      icon.style.cssText = 'font-size:24px;color:var(--tt-teal);';
      var details = document.createElement('div');
      details.style.flex = '1';
      var title = document.createElement('strong');
      title.textContent = book.title;
      var meta = document.createElement('div');
      meta.style.cssText = 'font-size:12px;color:var(--tt-muted);';
      meta.textContent = book.subject + ' · ' + book.gradeLevel + ' · ' + formatPrice(book.priceKobo);
      details.append(title, meta);
      var status = document.createElement('span');
      status.className = 'status-badge ' + (book.status === 'ACTIVE' ? 'status-verified' : 'status-scheduled');
      status.textContent = book.status === 'ACTIVE' ? 'Listed' : book.status;
      item.append(icon, details, status);
      container.appendChild(item);
    });
  }

  function initTutor() {
    var form = document.getElementById('tutor-book-form');
    if (!form) return;
    var list = document.getElementById('tutor-book-list');
    var errorBox = document.getElementById('tutor-book-error');
    var submit = document.getElementById('tutor-book-submit');
    var bookFile = document.getElementById('tutor-book-file');

    function loadTutorBooks() {
      if (!token) {
        displayMessage(list, 'Sign in as a tutor to manage your books.', true);
        return Promise.resolve();
      }
      return request('/books/mine')
        .then(function (books) { renderTutorBooks(list, books); })
        .catch(function (error) { displayMessage(list, error.message, true); });
    }

    bookFile.addEventListener('change', function () {
      if (bookFile.files[0] && bookFile.files[0].size > 25 * 1024 * 1024) {
        bookFile.setCustomValidity('Choose a PDF smaller than 25 MB.');
      } else {
        bookFile.setCustomValidity('');
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (!token) {
        errorBox.textContent = 'Sign in to your tutor account before publishing a book.';
        errorBox.style.display = 'block';
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Uploading…';
      errorBox.style.display = 'none';
      request('/books', { method: 'POST', body: new FormData(form) })
        .then(function () {
          form.reset();
          return loadTutorBooks();
        })
        .catch(function (error) {
          errorBox.textContent = error.message;
          errorBox.style.display = 'block';
        })
        .finally(function () {
          submit.disabled = false;
          submit.innerHTML = '<i class="la la-cloud-upload"></i> Publish book';
        });
    });

    loadTutorBooks();
  }

  function renderParentBooks(container, books) {
    container.replaceChildren();
    if (!books.length) {
      displayMessage(container, 'No books are listed yet. Tutor-published books will appear here.');
      return;
    }

    books.forEach(function (book) {
      var column = document.createElement('div');
      column.className = 'col-md-6';
      var card = document.createElement('div');
      card.className = 'card';
      var body = document.createElement('div');
      body.className = 'card-body';
      var title = document.createElement('h5');
      title.style.fontWeight = '800';
      title.textContent = book.title;
      var detail = document.createElement('p');
      detail.style.cssText = 'font-size:12px;color:var(--tt-muted);';
      detail.textContent = book.subject + ' · ' + book.gradeLevel + ' · ' + formatPrice(book.priceKobo) + ' · ' + book.tutor;
      var description = document.createElement('p');
      description.style.fontSize = '13px';
      description.textContent = book.description;
      var childLabel = document.createElement('label');
      childLabel.textContent = 'Buy for';
      childLabel.style.cssText = 'font-size:12px;font-weight:700;';
      var childInput = document.createElement('input');
      childInput.className = 'form-control';
      childInput.type = 'text';
      childInput.maxLength = 100;
      childInput.required = true;
      childInput.placeholder = "Child's name";
      childInput.setAttribute('aria-label', "Child's name for " + book.title);
      childLabel.appendChild(childInput);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-primary btn-rounded';
      button.style.marginTop = '12px';
      button.textContent = 'Buy with Paystack';
      button.addEventListener('click', function () {
        if (!childInput.value.trim()) {
          childInput.focus();
          childInput.setCustomValidity("Enter the child's name.");
          childInput.reportValidity();
          return;
        }
        childInput.setCustomValidity('');
        button.disabled = true;
        button.textContent = 'Connecting to Paystack…';
        request('/books/' + encodeURIComponent(book.id) + '/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ childName: childInput.value.trim() })
        })
          .then(function (checkout) { window.location.assign(checkout.authorizationUrl); })
          .catch(function (error) {
            button.disabled = false;
            button.textContent = 'Buy with Paystack';
            displayMessage(card, error.message, true);
          });
      });
      body.append(title, detail, description, childLabel, button);
      card.appendChild(body);
      column.appendChild(card);
      container.appendChild(column);
    });
  }

  function renderPurchases(container, purchases) {
    container.replaceChildren();
    if (!purchases.length) {
      displayMessage(container, 'Books you buy will be saved here for your family.');
      return;
    }
    purchases.forEach(function (purchase) {
      var row = document.createElement('div');
      row.className = 'session-row';
      var details = document.createElement('div');
      details.style.flex = '1';
      var title = document.createElement('strong');
      title.textContent = purchase.book.title;
      var meta = document.createElement('div');
      meta.style.cssText = 'font-size:12px;color:var(--tt-muted);';
      meta.textContent = purchase.childName + ' · ' + formatPrice(purchase.amountKobo) + ' · ' + purchase.status;
      details.append(title, meta);
      row.appendChild(details);

      if (purchase.status === 'PAID' && purchase.downloadUrl) {
        var link = document.createElement('a');
        link.className = 'btn btn-primary btn-sm btn-rounded';
        link.href = apiBase.replace(/\/api\/v1$/, '') + purchase.downloadUrl;
        link.textContent = 'Download';
        link.addEventListener('click', function (event) {
          event.preventDefault();
          fetch(link.href, { headers: { Authorization: 'Bearer ' + token } })
            .then(function (response) {
              if (!response.ok) throw new Error('Could not download this book.');
              return response.blob();
            })
            .then(function (blob) {
              var url = URL.createObjectURL(blob);
              var download = document.createElement('a');
              download.href = url;
              download.download = purchase.book.title + '.pdf';
              download.click();
              URL.revokeObjectURL(url);
            })
            .catch(function (error) { displayMessage(container, error.message, true); });
        });
        row.appendChild(link);
      }
      container.appendChild(row);
    });
  }

  function initParent() {
    var catalog = document.getElementById('parent-book-catalog');
    var purchases = document.getElementById('parent-book-purchases');
    if (!catalog || !purchases) return;
    if (!token) {
      displayMessage(catalog, 'Sign in to your parent or guardian account to buy books.', true);
      displayMessage(purchases, 'Sign in to view your purchases.', true);
      return;
    }
    request('/books')
      .then(function (books) { renderParentBooks(catalog, books); })
      .catch(function (error) { displayMessage(catalog, error.message, true); });
    request('/books/purchases')
      .then(function (items) { renderPurchases(purchases, items); })
      .catch(function (error) { displayMessage(purchases, error.message, true); });
  }

  initTutor();
  initParent();
})();
