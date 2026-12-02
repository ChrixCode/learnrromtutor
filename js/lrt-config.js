(function () {
  'use strict';
  if (window.LRT_API_BASE_URL) return;

  var hostname = window.location.hostname;
  var isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || window.location.protocol === 'file:';
  window.LRT_API_BASE_URL = isLocal
    ? 'http://localhost:3000/api/v1'
    : window.location.origin + '/api/v1';
})();
