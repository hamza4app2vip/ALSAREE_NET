(function () {
    'use strict';

    var page = document.body.getAttribute('data-network-page');
    // Carry navigation context only. Access to status still belongs to RouterOS.
    var connected = page === 'status' || page === 'success' ||
        /(?:^|[?&])view=connected(?:&|$)/.test(location.search);
    var links = document.querySelectorAll('[data-portal-home], [data-portal-route]');
    for (var i = 0; connected && i < links.length; i++) {
        var link = links[i];
        if (link.hasAttribute('data-portal-home')) link.href = 'status.html';
        else link.href = link.getAttribute('href') + '?view=connected';
    }

    var title = document.querySelector('.floating-brand-title');
    if (title) {
        // A cross-document transition animates the captured title instead.
        if ('onpagereveal' in window) {
            window.addEventListener('pagereveal', function (event) {
                if (!event.viewTransition) title.classList.add('is-entering');
            });
        } else {
            title.classList.add('is-entering');
        }
    }

    // visualViewport detects a soft keyboard even when the layout viewport stays fixed.
    var viewport = window.visualViewport;
    if (!viewport) return;
    function adjustNavigation() {
        var active = document.activeElement;
        var editing = active && /^(INPUT|TEXTAREA)$/.test(active.tagName) &&
            !/^(checkbox|radio|button|submit)$/.test(active.type);
        document.documentElement.classList.toggle('portal-keyboard',
            Boolean(editing && viewport.scale === 1 && window.innerHeight - viewport.height > 120));
    }
    viewport.addEventListener('resize', adjustNavigation);
    document.addEventListener('focusin', adjustNavigation);
    document.addEventListener('focusout', function () { setTimeout(adjustNavigation, 0); });
})();
