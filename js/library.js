(function () {
  'use strict';

  var apiBase = (window.LRT_API_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');
  var state = document.getElementById('book-list-state');
  var list = document.getElementById('book-list');
  var search = document.getElementById('book-search');
  var subject = document.getElementById('book-subject');
  var grade = document.getElementById('book-grade');
  var modal = document.getElementById('book-purchase-modal');
  var form = document.getElementById('book-purchase-form');
  var selectedBook = null;
  var books = [];
  var pendingBookId = sessionStorage.getItem('lrt_pending_book');

  function formatPrice(priceKobo) {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0
    }).format(priceKobo / 100);
  }

  function showState(message, title) {
    state.replaceChildren();
    if (title) {
      var heading = document.createElement('h2');
      heading.textContent = title;
      state.appendChild(heading);
    }
    var text = document.createElement('p');
    text.textContent = message;
    state.appendChild(text);
    state.hidden = false;
  }

  function renderBooks() {
    var query = search.value.trim().toLowerCase();
    var filtered = books.filter(function (book) {
      var matchesQuery = !query || (book.title + ' ' + book.description + ' ' + book.subject).toLowerCase().indexOf(query) !== -1;
      return matchesQuery
        && (!subject.value || book.subject === subject.value)
        && (!grade.value || book.gradeLevel.toLowerCase().indexOf(grade.value.toLowerCase()) === 0);
    });

    list.replaceChildren();
    state.hidden = filtered.length > 0;
    if (!filtered.length) {
      showState(
        books.length ? 'Try another subject or search term.' : 'Verified tutors can publish books here. There are no books listed yet.',
        books.length ? 'No matching books' : 'No books listed yet'
      );
      return;
    }

    filtered.forEach(function (book) {
      var card = document.createElement('article');
      card.className = 'tt-card library-book';
      var icon = document.createElement('div');
      icon.className = 'library-book-icon';
      icon.innerHTML = '<i class="fa fa-book" aria-hidden="true"></i>';
      var title = document.createElement('h3');
      title.textContent = book.title;
      var description = document.createElement('p');
      description.textContent = book.description;
      var meta = document.createElement('div');
      meta.className = 'library-book-meta';
      meta.textContent = book.subject + ' · ' + book.gradeLevel + ' · By ' + book.tutor;
      var footer = document.createElement('div');
      footer.className = 'library-book-footer';
      var price = document.createElement('span');
      price.className = 'library-price';
      price.textContent = formatPrice(book.priceKobo);
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'tt-btn tt-btn-primary';
      button.textContent = 'Buy for a child';
      button.setAttribute('data-book-id', book.id);
      footer.append(price, button);
      card.append(icon, title, description, meta, footer);
      list.appendChild(card);
    });
  }

  function loadBooks() {
    showState('Loading books…');
    fetch(apiBase + '/books')
      .then(function (response) {
        if (!response.ok) throw new Error('The library is temporarily unavailable.');
        return response.json();
      })
      .then(function (result) {
        if (!result.success || !Array.isArray(result.data)) throw new Error('The library returned an invalid response.');
        books = result.data;
        renderBooks();
        if (pendingBookId && localStorage.getItem('lrt_access_token')) {
          var pendingBook = books.find(function (book) { return book.id === pendingBookId; });
          if (pendingBook) {
            sessionStorage.removeItem('lrt_pending_book');
            pendingBookId = null;
            openPurchase(pendingBook);
          }
        }
      })
      .catch(function (error) {
        showState(error.message, 'Could not load the library');
      });
  }

  function openPurchase(book) {
    if (!localStorage.getItem('lrt_access_token')) {
      sessionStorage.setItem('lrt_pending_book', book.id);
      window.location.href = 'dashboards/login.html?next=../library.html';
      return;
    }
    var user;
    try {
      user = JSON.parse(localStorage.getItem('lrt_user') || 'null');
    } catch (error) {
      user = null;
    }
    if (!user || ['LEARNER', 'PARENT'].indexOf(user.role) === -1) {
      document.getElementById('book-purchase-error').textContent = 'Sign in with a parent or guardian account to buy a book.';
      document.getElementById('book-purchase-error').style.display = 'block';
      modal.hidden = false;
      document.getElementById('book-purchase-submit').disabled = true;
      return;
    }
    selectedBook = book;
    document.getElementById('book-purchase-description').textContent = book.title + ' · ' + formatPrice(book.priceKobo);
    document.getElementById('book-purchase-error').style.display = 'none';
    document.getElementById('book-purchase-submit').disabled = false;
    modal.hidden = false;
    document.getElementById('book-child-name').focus();
  }

  list.addEventListener('click', function (event) {
    var button = event.target.closest('[data-book-id]');
    if (!button) return;
    var book = books.find(function (item) { return item.id === button.getAttribute('data-book-id'); });
    if (book) openPurchase(book);
  });

  search.addEventListener('input', renderBooks);
  subject.addEventListener('change', renderBooks);
  grade.addEventListener('change', renderBooks);
  document.getElementById('book-purchase-cancel').addEventListener('click', function () {
    modal.hidden = true;
    selectedBook = null;
  });
  modal.addEventListener('click', function (event) {
    if (event.target === modal) modal.hidden = true;
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!selectedBook) return;

    var submit = document.getElementById('book-purchase-submit');
    var errorBox = document.getElementById('book-purchase-error');
    var token = localStorage.getItem('lrt_access_token');
    submit.disabled = true;
    submit.textContent = 'Connecting to Paystack…';
    errorBox.style.display = 'none';

    fetch(apiBase + '/books/' + encodeURIComponent(selectedBook.id) + '/checkout', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ childName: document.getElementById('book-child-name').value.trim() })
    })
      .then(function (response) {
        return response.json().then(function (result) {
          if (!response.ok || !result.success || !result.data.authorizationUrl) {
            throw new Error(result.error && result.error.message ? result.error.message : 'Could not start checkout.');
          }
          return result.data;
        });
      })
      .then(function (checkout) {
        window.location.assign(checkout.authorizationUrl);
      })
      .catch(function (error) {
        errorBox.textContent = error.message;
        errorBox.style.display = 'block';
        submit.disabled = false;
        submit.textContent = 'Continue to payment';
      });
  });

  var reference = new URLSearchParams(window.location.search).get('reference');
  var token = localStorage.getItem('lrt_access_token');
  if (reference && token) {
    fetch(apiBase + '/books/purchases/verify/' + encodeURIComponent(reference), {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(function (response) {
        return response.json().then(function (result) {
          if (!response.ok || !result.success) {
            throw new Error(result.error && result.error.message ? result.error.message : 'Payment verification failed.');
          }
          return result;
        });
      })
      .then(function () {
        window.history.replaceState({}, '', window.location.pathname);
        window.alert('Payment confirmed. Your book is now available in your family dashboard.');
      })
      .catch(function (error) {
        showState(error.message, 'Payment verification needed');
      });
  }

  loadBooks();
})();
