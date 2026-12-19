/* Al-Kuraimi purchase guidance page controller (copy-to-clipboard + toast).
 * Theme switching is owned by js/portal-theme.js.
 */
(function(){
    'use strict';

    var toastTimer=null;

    function showToast(message){
        var toast=document.getElementById('kuraimi-toast');
        if(!toast)return;
        toast.textContent=message;
        toast.classList.add('show');
        if(toastTimer)clearTimeout(toastTimer);
        toastTimer=setTimeout(function(){toast.classList.remove('show');},1900);
    }

    function copyValue(value){
        var onSuccess=function(){showToast('تم نسخ رقم نقطة حاسب: '+value);};
        var onError=function(){showToast('رقم نقطة حاسب: '+value);};
        if(window.PortalUtils&&typeof window.PortalUtils.copyText==='function'){
            window.PortalUtils.copyText(value,onSuccess,onError);
        }else{
            onError();
        }
    }

    function init(){
        var copyButtons=document.querySelectorAll('[data-copy-value]');
        var i;
        for(i=0;i<copyButtons.length;i++){
            copyButtons[i].addEventListener('click',function(){
                copyValue(this.getAttribute('data-copy-value')||'');
            });
        }
    }

    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
})();
