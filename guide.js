/* Points guide page controller (copy-to-clipboard + toast).
 * Theme switching is owned by js/portal-theme.js.
 */
(function(){
    'use strict';

    function showCopied(button){
        var toast=document.getElementById('guide-toast');
        var label=button.querySelector('span');
        var icon=button.querySelector('i');
        var oldLabel=label?label.textContent:'';
        if(button.getAttribute('data-copy-busy')==='1')return;
        button.setAttribute('data-copy-busy','1');
        if(label)label.textContent='تم النسخ';
        if(icon){
            icon.classList.remove('fa-copy');
            icon.classList.add('fa-check');
        }
        if(toast){
            toast.textContent='تم نسخ رابط بوابة النقاط.';
            toast.classList.add('show','toast-success');
        }
        window.setTimeout(function(){
            if(label)label.textContent=oldLabel;
            if(icon){
                icon.classList.remove('fa-check');
                icon.classList.add('fa-copy');
            }
            if(toast)toast.classList.remove('show','toast-success');
            button.removeAttribute('data-copy-busy');
        },1800);
    }

    function showCopyError(){
        var toast=document.getElementById('guide-toast');
        if(!toast)return;
        toast.textContent='تعذر النسخ تلقائيًا؛ افتح البوابة من الزر المجاور.';
        toast.classList.add('show','toast-error');
        window.setTimeout(function(){toast.classList.remove('show','toast-error');},2600);
    }

    function init(){
        var buttons=document.querySelectorAll('[data-copy-text]');
        var i;
        for(i=0;i<buttons.length;i++){
            buttons[i].addEventListener('click',function(){
                var button=this;
                var value=button.getAttribute('data-copy-text')||'';
                if(window.PortalUtils&&typeof window.PortalUtils.copyText==='function'){
                    window.PortalUtils.copyText(value,function(){showCopied(button);},showCopyError);
                }else{
                    showCopyError();
                }
            });
        }
    }

    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
})();
