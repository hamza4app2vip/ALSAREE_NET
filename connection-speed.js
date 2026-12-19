(function () {
    'use strict';

    // Restore the two authentic RouterOS redirect values when porting this snapshot.
    var redirect = 'http://a.net/status';
    var status = 'http://a.net/status';
    function valid(value) { return value && value.indexOf('$(') === -1; }
    var destination = valid(redirect) ? redirect : (valid(status) ? status : 'status.html');
    var continueLink = document.getElementById('continue-link');
    var dialog = document.getElementById('connection-speed');
    var preview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) &&
        /(?:^|[?&])preview=speed(?:&|$)/.test(location.search);
    var confirmed = window.ALSAREE_AUTHENTICATED === true;
    if (preview) {
        destination = 'status.html';
        document.getElementById('success-title').textContent = 'معاينة نجاح الاتصال';
        document.getElementById('speed-note').textContent = 'معاينة محلية. اختيار السرعة هنا لا يغيّر الاتصال.';
    }
    continueLink.href = destination;

    if (!preview && !confirmed) {
        setTimeout(function () { location.href = destination; }, 1200);
        return;
    }

    var fieldset = document.getElementById('connection-profiles');
    var approve = document.getElementById('approve-speed');
    var result = document.getElementById('speed-result');
    var profiles = window.NETWORK_CONFIG.speedProfiles;
    for (var i = 0; i < profiles.length; i++) {
        var profile = profiles[i];
        var label = document.createElement('label');
        var radio = document.createElement('input');
        var name = document.createElement('span');
        var rate = document.createElement('bdi');
        radio.type = 'radio';
        radio.name = 'profile';
        radio.value = profile.id;
        radio.checked = Boolean(profile.initial);
        name.textContent = profile.label;
        rate.textContent = profile.rate;
        label.appendChild(radio);
        label.appendChild(name);
        label.appendChild(rate);
        fieldset.appendChild(label);
    }
    approve.disabled = !preview;
    fieldset.disabled = !preview;
    approve.addEventListener('click', function () {
        var selected = fieldset.querySelector(':checked');
        if (!selected || !preview) return;
        result.textContent = 'تم تسجيل الاختيار في المعاينة فقط.';
        result.hidden = false;
    });
    fieldset.addEventListener('change', function () { result.hidden = true; });
    dialog.addEventListener('close', function () { location.href = destination; });
    document.querySelector('.message-progress').hidden = true;
    window.PortalSheet.open(dialog);
})();
