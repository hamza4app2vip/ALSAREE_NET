(function () {
    'use strict';

    var current = null;
    var opener = null;
    var nativeDialog = typeof document.createElement('dialog').showModal === 'function';
    var background = [];

    function focusable(sheet) {
        return Array.prototype.filter.call(sheet.querySelectorAll('button, a[href], input'), function (item) {
            return !item.matches(':disabled') && item.getClientRects().length;
        });
    }

    function reset() {
        document.documentElement.classList.remove('sheet-open');
        background.forEach(function (item) {
            if (item.hidden === null) item.element.removeAttribute('aria-hidden');
            else item.element.setAttribute('aria-hidden', item.hidden);
            if ('inert' in item.element) item.element.inert = item.inert;
        });
        background = [];
        current = null;
        if (opener && document.contains(opener)) opener.focus();
        opener = null;
    }

    function close() {
        if (!current) return;
        if (nativeDialog) current.close();
        else {
            var sheet = current;
            sheet.removeAttribute('open');
            reset();
            sheet.dispatchEvent(new Event('close'));
        }
    }

    function open(sheet) {
        if (!sheet || current) return;
        current = sheet;
        opener = document.activeElement;
        document.documentElement.classList.add('sheet-open');
        if (nativeDialog) sheet.showModal();
        else {
            sheet.setAttribute('role', 'dialog');
            sheet.setAttribute('aria-modal', 'true');
            sheet.setAttribute('data-sheet-fallback', '');
            sheet.setAttribute('open', '');
            Array.prototype.forEach.call(document.body.children, function (element) {
                if (element === sheet || element.tagName === 'SCRIPT') return;
                background.push({ element: element, hidden: element.getAttribute('aria-hidden'), inert: element.inert });
                element.setAttribute('aria-hidden', 'true');
                if ('inert' in element) element.inert = true;
            });
        }
        var first = focusable(sheet)[0];
        if (first) first.focus();
    }

    document.addEventListener('click', function (event) {
        var button = event.target;
        while (button && button !== document &&
            !(button.hasAttribute && (button.hasAttribute('data-sheet-open') || button.hasAttribute('data-sheet-close')))) {
            button = button.parentNode;
        }
        if (button === document) button = null;
        if (button && button.hasAttribute('data-sheet-open')) {
            open(document.getElementById(button.getAttribute('data-sheet-open')));
        } else if (current && (event.target === current || (button && current.contains(button)))) {
            close();
        }
    });
    document.addEventListener('close', function (event) {
        if (event.target === current) reset();
    }, true);
    document.addEventListener('submit', function (event) {
        if (!nativeDialog && current && event.target.getAttribute('method') === 'dialog' && current.contains(event.target)) {
            event.preventDefault();
            close();
        }
    });
    document.addEventListener('keydown', function (event) {
        if (nativeDialog || !current) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            close();
        }
        if (event.key !== 'Tab') return;
        var items = focusable(current);
        var index = items.indexOf(document.activeElement);
        if (index < 0 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
            event.preventDefault();
            var next = items[event.shiftKey ? items.length - 1 : 0];
            if (next) next.focus();
        }
    });
    window.PortalSheet = { open: open };
})();
