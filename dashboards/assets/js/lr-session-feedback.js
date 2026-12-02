(function () {
  'use strict';

  function storeGet(key) {
    if (window.LR && LR.services && LR.services.Store) return LR.services.Store.get(key);
    try { return JSON.parse(localStorage.getItem('lrt_' + key)); } catch (e) { return null; }
  }

  function storeSet(key, value) {
    if (window.LR && LR.services && LR.services.Store) {
      LR.services.Store.set(key, value);
      return;
    }
    try { localStorage.setItem('lrt_' + key, JSON.stringify(value)); } catch (e) {}
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var style = document.createElement('style');
  style.textContent =
    '.lr-feedback-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}' +
    '.lr-monitor-card,.lr-feedback-card{background:#fff;border:1px solid var(--tt-border-soft);border-radius:12px;padding:18px}' +
    '.lr-monitor-preview{height:180px;border-radius:10px;background:linear-gradient(135deg,#17324d,#0e9c88);display:flex;align-items:center;justify-content:center;color:#fff;text-align:center;margin-bottom:12px}' +
    '.lr-rating{display:flex;gap:6px;margin:8px 0 14px}' +
    '.lr-rating label{cursor:pointer;font-size:24px;color:#bbb;margin:0}' +
    '.lr-rating input{position:absolute;opacity:0}' +
    '.lr-rating input:checked + span,.lr-rating label:hover span,.lr-rating label:hover ~ label span{color:var(--tt-yellow-dark)}' +
    '.lr-feedback-list{margin-top:14px}' +
    '.lr-feedback-item{border-top:1px solid var(--tt-border-soft);padding:12px 0}' +
    '@media(max-width:768px){.lr-feedback-grid{grid-template-columns:1fr}}';
  document.head.appendChild(style);

  var role = document.body.getAttribute('data-lr-shell');
  if (!role) return;

  var container = document.querySelector('.main-panel .container-fluid');
  if (!container || document.getElementById('section-feedback')) return;

  var section = document.createElement('div');
  section.id = 'section-feedback';
  section.className = 'dashboard-section';
  section.style.display = 'none';

  var title = role === 'tutor' ? 'Session Feedback' :
    (role === 'learner' ? 'Feedback & Monitoring' : 'Session Feedback');

  var monitoring = '';
  if (role === 'learner') {
    monitoring =
      '<h4 class="page-title"><span class="page-title-icon" style="background:var(--tt-teal-soft);color:var(--tt-teal);"><i class="la la-eye"></i></span> Live Session Monitoring</h4>' +
      '<div class="lr-feedback-grid">' +
      '<div class="lr-monitor-card"><h5>Chidi — Mathematics</h5><p class="text-muted" style="font-size:12px;">Home visit · Dr. Adebayo Okafor · Mon 28 Nov, 4:00 PM</p>' +
      '<div class="lr-monitor-preview" id="lr-monitor-home"><div><i class="la la-video-camera" style="font-size:34px;"></i><br><strong>Authorized CCTV View</strong><br><small>Available only during the booked session</small></div></div>' +
      '<button class="btn btn-success btn-rounded lr-monitor-btn" data-monitor="Chidi"><i class="la la-lock"></i> Open Authorized View</button></div>' +
      '<div class="lr-monitor-card"><h5>Amara — English Language</h5><p class="text-muted" style="font-size:12px;">Virtual class · Mrs. Chidinma Eze · Wed 30 Nov, 5:30 PM</p>' +
      '<div class="lr-monitor-preview" id="lr-monitor-online"><div><i class="la la-desktop" style="font-size:34px;"></i><br><strong>Virtual Classroom View</strong><br><small>Join as a parent observer</small></div></div>' +
      '<button class="btn btn-primary btn-rounded lr-monitor-btn" data-monitor="Amara"><i class="la la-eye"></i> Open Observer View</button></div>' +
      '</div>';
  }

  var formHtml = '';
  if (role === 'tutor') {
    formHtml =
      '<div class="lr-feedback-card"><h5>Teacher Feedback Form</h5>' +
      '<p class="text-muted" style="font-size:12px;">Complete this at the end of every training session.</p>' +
      '<form data-feedback-form="tutor">' +
      '<div class="form-group"><label class="tt-label">Learner</label><select class="form-control" name="session"><option>Chidi Adeyemi — Mathematics</option><option>Taiwo Okonkwo — Further Maths</option><option>Amaka Bello — JAMB Maths</option></select></div>' +
      '<div class="form-group"><label class="tt-label">Overall Session Rating</label><div class="lr-rating">' +
      [1,2,3,4,5].map(function(n){return '<label><input type="radio" name="rating" value="'+n+'" '+(n===5?'checked':'')+' required><span>★</span></label>';}).join('') +
      '</div></div>' +
      '<div class="form-group"><label class="tt-label">Attendance</label><select class="form-control" name="attendance"><option>Present and focused</option><option>Present</option><option>Absent — notified</option><option>Absent — no notice</option></select></div>' +
      '<div class="form-group"><label class="tt-label">Strengths Demonstrated</label><textarea class="form-control" name="strengths" rows="3" required placeholder="What did the learner do well?"></textarea></div>' +
      '<div class="form-group"><label class="tt-label">Areas to Improve</label><textarea class="form-control" name="improvements" rows="3" required placeholder="What should be practiced next?"></textarea></div>' +
      '<div class="form-group"><label class="tt-label">Actions for Next Training</label><textarea class="form-control" name="nextSteps" rows="3" required placeholder="Homework and next-session priorities"></textarea></div>' +
      '<button type="submit" class="btn btn-primary btn-rounded"><i class="la la-send"></i> Submit Teacher Feedback</button>' +
      '</form></div>';
  } else {
    var submitter = role === 'learner' ? 'Parent / Guardian' : 'Student';
    formHtml =
      '<div class="lr-feedback-card"><h5>'+submitter+' Feedback Form</h5>' +
      '<p class="text-muted" style="font-size:12px;">Complete this at the end of every training session.</p>' +
      '<form data-feedback-form="'+role+'">' +
      '<div class="form-group"><label class="tt-label">Training Session</label><select class="form-control" name="session"><option>'+ (role === 'learner' ? 'Chidi — Mathematics with Dr. Okafor' : 'Mathematics — Dr. Adebayo Okafor') +'</option><option>'+ (role === 'learner' ? 'Amara — English with Mrs. Eze' : 'English — Mrs. Chidinma Eze') +'</option></select></div>' +
      '<div class="form-group"><label class="tt-label">How useful was the session?</label><div class="lr-rating">' +
      [1,2,3,4,5].map(function(n){return '<label><input type="radio" name="rating" value="'+n+'" '+(n===5?'checked':'')+' required><span>★</span></label>';}).join('') +
      '</div></div>' +
      '<div class="form-group"><label class="tt-label">How engaging was the tutor?</label><select class="form-control" name="engagement"><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs improvement</option></select></div>' +
      '<div class="form-group"><label class="tt-label">How well were the objectives understood?</label><select class="form-control" name="understanding"><option>Fully understood</option><option>Mostly understood</option><option>Needs more practice</option><option>Not understood</option></select></div>' +
      '<div class="form-group"><label class="tt-label">Comments or Concerns</label><textarea class="form-control" name="comments" rows="4" required placeholder="Share feedback about the training"></textarea></div>' +
      '<button type="submit" class="btn btn-primary btn-rounded"><i class="la la-send"></i> Submit Feedback</button>' +
      '</form></div>';
  }

  section.innerHTML =
    '<h4 class="page-title"><span class="page-title-icon" style="background:var(--tt-magenta-soft);color:var(--tt-magenta);"><i class="la la-commenting"></i></span> ' + title + '</h4>' +
    monitoring +
    '<div class="lr-feedback-grid" style="margin-top:16px;">' +
    formHtml +
    '<div class="lr-feedback-card"><h5>Submitted Feedback</h5><div class="lr-feedback-list" id="lr-feedback-list"></div></div>' +
    '</div>';
  container.appendChild(section);

  function renderFeedback() {
    var list = document.getElementById('lr-feedback-list');
    if (!list) return;
    var items = (storeGet('sessionFeedback') || []).filter(function (item) {
      return item.role === role;
    }).slice(-5).reverse();
    list.innerHTML = items.length ? items.map(function (item) {
      return '<div class="lr-feedback-item"><div style="display:flex;justify-content:space-between;gap:8px;"><strong style="font-size:13px;">' + esc(item.session) + '</strong><span style="color:var(--tt-yellow-dark);">' + esc(item.rating) + ' ★</span></div><div class="text-muted" style="font-size:11px;margin-top:3px;">Submitted ' + esc(item.date) + '</div></div>';
    }).join('') : '<p class="text-muted" style="font-size:12px;">No feedback submitted yet.</p>';
  }

  section.querySelectorAll('[data-feedback-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var items = storeGet('sessionFeedback') || [];
      items.push({
        id: items.length + 1,
        role: role,
        session: data.get('session'),
        rating: data.get('rating'),
        attendance: data.get('attendance') || null,
        engagement: data.get('engagement') || null,
        understanding: data.get('understanding') || null,
        strengths: data.get('strengths') || null,
        improvements: data.get('improvements') || null,
        nextSteps: data.get('nextSteps') || null,
        comments: data.get('comments') || null,
        date: new Date().toISOString()
      });
      storeSet('sessionFeedback', items);
      if (window.LR && LR.track) LR.track('session.feedback_submitted', { role: role });
      form.reset();
      renderFeedback();
      var button = form.querySelector('[type="submit"]');
      var original = button.innerHTML;
      button.innerHTML = '<i class="la la-check"></i> Feedback Submitted';
      button.disabled = true;
      setTimeout(function () { button.innerHTML = original; button.disabled = false; }, 1800);
    });
  });

  section.querySelectorAll('.lr-monitor-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      var child = button.getAttribute('data-monitor');
      var preview = button.previousElementSibling;
      preview.innerHTML = '<div><i class="la la-eye" style="font-size:34px;"></i><br><strong>Monitoring session for ' + esc(child) + '</strong><br><small>Secure access granted for this scheduled session</small></div>';
      if (window.LR && LR.track) LR.track('session.monitor_opened', { child: child });
    });
  });

  renderFeedback();
})();
