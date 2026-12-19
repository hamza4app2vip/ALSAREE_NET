/* Unified light/dark theme controller for all portal pages.
 * Handles both [data-portal-theme] (subpages) and #theme-toggle (login page).
 */
(function(){
    'use strict';

    var themeTransitionTimer=null;
    var utils=window.PortalUtils||{};

    function supportsCustomProperties(){
        if(typeof utils.supportsCustomProperties==='function')return utils.supportsCustomProperties();
        try{return !!(window.CSS&&CSS.supports&&CSS.supports('color','var(--compat)'));}catch(e){return false;}
    }

    function storedTheme(){
        var value=null;
        var match;
        try{value=localStorage.getItem('theme');}catch(e){}
        if(value==='light'||value==='dark')return value;
        match=document.cookie.match(/(?:^|;\s*)theme=(dark|light)(?:;|$)/);
        return match?match[1]:'light';
    }

    function getThemeControls(){
        var list=document.querySelectorAll('[data-portal-theme],#theme-toggle,[data-theme-toggle]');
        var result=[];
        var i;
        for(i=0;i<list.length;i++){
            if(result.indexOf(list[i])===-1)result.push(list[i]);
        }
        return result;
    }

    function updateThemeColor(dark){
        var color=dark?'#08110f':'#f5f3ec';
        var configured='';
        var meta;
        try{
            configured=window.getComputedStyle(document.documentElement).getPropertyValue('--portal-browser-color').trim();
            if(configured)color=configured;
        }catch(e){}
        meta=document.querySelector('meta[name="theme-color"]');
        if(meta)meta.setAttribute('content',color);
    }

    function updateControls(){
        var supported=supportsCustomProperties();
        var dark=supported&&document.documentElement.getAttribute('data-theme')==='dark';
        var buttons=getThemeControls();
        var label=dark?'تفعيل الوضع الفاتح':'تفعيل الوضع الداكن';
        var i;
        var button;
        var icon;
        for(i=0;i<buttons.length;i++){
            button=buttons[i];
            if(!supported){
                button.style.display='none';
                continue;
            }
            button.setAttribute('aria-label',label);
            button.setAttribute('title',label);
            button.setAttribute('aria-pressed',dark?'true':'false');
            icon=button.querySelector('i');
            if(icon)icon.className=dark?'fas fa-sun':'fas fa-moon';
        }
        updateThemeColor(dark);
    }

    function apply(theme,persist,animate){
        var root=document.documentElement;
        var supported=supportsCustomProperties();
        var next=supported&&theme==='dark'?'dark':'light';
        var reduceMotion=false;

        if(animate&&supported){
            try{
                reduceMotion=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            }catch(e){}
            if(themeTransitionTimer!==null){
                clearTimeout(themeTransitionTimer);
                themeTransitionTimer=null;
            }
            if(reduceMotion){
                root.classList.remove('theme-transition');
            }else{
                root.classList.add('theme-transition');
                void root.offsetWidth;
            }
        }

        if(next==='dark')root.setAttribute('data-theme','dark');
        else root.removeAttribute('data-theme');

        if(document.body&&document.body.getAttribute('data-network-page')==='instructions'){
            document.body.classList.toggle('dark-mode',next==='dark');
        }

        if(persist){
            try{localStorage.setItem('theme',next);}catch(e){}
            document.cookie='theme='+next+'; max-age=31536000; path=/; SameSite=Lax';
        }

        updateControls();

        if(animate&&supported&&!reduceMotion){
            themeTransitionTimer=setTimeout(function(){
                root.classList.remove('theme-transition');
                themeTransitionTimer=null;
            },560);
        }
    }

    function onToggleClick(){
        if(!supportsCustomProperties())return;
        var next=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
        apply(next,true,true);
    }

    function init(){
        var buttons=getThemeControls();
        var i;
        apply(storedTheme(),false,false);
        for(i=0;i<buttons.length;i++){
            if(buttons[i].getAttribute('data-theme-bound')==='1')continue;
            buttons[i].setAttribute('data-theme-bound','1');
            buttons[i].addEventListener('click',onToggleClick);
        }
        window.addEventListener('storage',function(event){
            if(event.key==='theme')apply(storedTheme(),false,false);
        });
        window.addEventListener('pageshow',function(){
            apply(storedTheme(),false,false);
        });
    }

    apply(storedTheme(),false,false);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
    else init();
})();
