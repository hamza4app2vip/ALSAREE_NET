(function(){
    'use strict';

    var CARD_INPUT_TYPE='number';
    var POINTS_LOGIN_API=(window.NETWORK_CONFIG&&window.NETWORK_CONFIG.links&&window.NETWORK_CONFIG.links.pointsApi)||'https://lo.radiusos.org/portal/points/add_card_on_login';
    var REMEMBER_ENABLED_KEY='rememberLoginEnabled';
    var RECENT_KEY='recentCards';
    var PENDING_KEY='pendingHotspotLogin';
    var POINTS_TIMEOUT_MS=5000;

    var form=null;
    var usernameInput=null;
    var pointsInput=null;
    var rememberInput=null;
    var loginButton=null;
    var loginButtonLabel=null;
    var pointsRequestActive=false;
    var submitAfterPoints=false;
    /* نظام النقاط يُفعَّل من network-config.js عبر features.pointsSystem */
    var POINTS_ENABLED=!!(window.NETWORK_CONFIG&&window.NETWORK_CONFIG.features&&window.NETWORK_CONFIG.features.pointsSystem===true);
    var preservedPointsAccount='';
    var lockedFormActions=[];
    var utils=window.PortalUtils||{};

    function dispatchInput(field){
        var event;
        try{event=new Event('input',{bubbles:true})}
        catch(e){event=document.createEvent('Event');event.initEvent('input',true,true)}
        field.dispatchEvent(event);
    }

    function toLatinDigits(value){
        if(typeof utils.toLatinDigits==='function')return utils.toLatinDigits(value);
        if(value==null)return '';
        return String(value)
            .replace(/[٠-٩]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-0x0660+48)})
            .replace(/[۰-۹]/g,function(d){return String.fromCharCode(d.charCodeAt(0)-0x06F0+48)});
    }

    function cleanCardValue(value){
        var v=toLatinDigits(value||'');
        if(v.indexOf('$(')>-1)return '';
        if(CARD_INPUT_TYPE==='number')return v.replace(/[^0-9]/g,'');
        return v.replace(/[\s\-_]+/g,'').toLowerCase();
    }

    function cleanDigits(value){
        if(typeof utils.cleanDigits==='function')return utils.cleanDigits(value);
        return toLatinDigits(value||'').replace(/[^0-9]/g,'');
    }

    function hapt(pattern){try{if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;if(navigator.vibrate)navigator.vibrate(pattern)}catch(e){}}

    function clearField(id){
        var field=document.getElementById(id);
        if(!field||field.readOnly||field.disabled||pointsRequestActive)return;
        field.value='';
        dispatchInput(field);
        try{field.focus({preventScroll:true})}catch(e){try{field.focus()}catch(x){}}
    }

    function clearLoginError(){
        var box=document.getElementById('error-message-box');
        var actions=document.getElementById('error-actions');
        if(box)box.hidden=true;
        if(actions){actions.hidden=true;actions.textContent=''}
        if(usernameInput){
            usernameInput.setAttribute('aria-invalid','false');
            usernameInput.removeAttribute('aria-errormessage');
            var wrap=usernameInput.closest?usernameInput.closest('.inp-box'):usernameInput.parentNode;
            if(wrap)wrap.classList.remove('shake');
        }
    }

    function shakeField(){
        if(!usernameInput)return;
        var wrap=usernameInput.closest?usernameInput.closest('.inp-box'):usernameInput.parentNode;
        if(wrap){wrap.classList.remove('shake');void wrap.offsetWidth;wrap.classList.add('shake')}
        hapt([40,30,40]);
    }

    function normalizeLoginError(raw){
        var original=String(raw||'').trim();
        var error=original.toLowerCase();
        if(!original||original.indexOf('$(')>-1)return '';
        if(error==='login failed')return 'رقم الكرت غير صحيح أو غير موجود';
        if(error==='simultaneous session limit reached'||error.indexOf('no more sessions are allowed')>-1)return 'الكرت مستخدم على جهاز آخر حاليًا';
        if(error==='no valid profile found'||error==='account expired'||error==='validity expired')return 'انتهت صلاحية هذا الكرت';
        if(error==='transfer limit reached'||error.indexOf('traffic limit')>-1)return 'انتهى رصيد البيانات في هذا الكرت';
        if(error==='uptime limit reached'||error.indexOf('uptime limit')>-1)return 'انتهى الوقت المتاح لهذا الكرت';
        if(error==='card suspended'||error==='card suspended by user manager')return 'هذا الكرت موقوف - تواصل مع الدعم الفني';
        if(error.indexOf('not allowed to log in from this mac')>-1)return 'هذا الكرت مرتبط بجهاز آخر';
        if(error.indexOf('not found')>-1)return 'رقم الكرت غير موجود، تأكد من كتابته بشكل صحيح';
        if(error.indexOf('radius server is not responding')>-1||error.indexOf('radius timeout')>-1)return 'خادم المصادقة لا يستجيب، حاول لاحقًا';
        if(error.indexOf('already authorizing')>-1)return 'جاري التحقق من الكرت، انتظر لحظة ثم حاول مجددًا';
        if(error.indexOf('session limit reached')>-1)return 'تم الوصول إلى الحد الأقصى من الجلسات';
        if(error.indexOf('shutting down')>-1)return 'خدمة الشبكة متوقفة مؤقتًا';
        if(error.indexOf('challenge response')>-1||error.indexOf('chap')>-1)return 'تعذر إكمال التحقق الآمن، أعد فتح الصفحة وحاول مجددًا';
        return 'تعذر تسجيل الدخول حاليًا. حاول مرة أخرى أو تواصل مع الدعم.';
    }

    function addErrorAction(container,label,iconClass,handler){
        var button=document.createElement('button');
        var icon=document.createElement('i');
        button.type='button';
        button.className='err-action';
        icon.className='fas '+iconClass;
        icon.setAttribute('aria-hidden','true');
        button.appendChild(icon);
        button.appendChild(document.createTextNode(' '+label));
        button.addEventListener('click',handler);
        container.appendChild(button);
    }

    function showLoginError(message,options){
        var box=document.getElementById('error-message-box');
        var text=document.getElementById('error-message-text');
        var actions=document.getElementById('error-actions');
        if(!box||!text||!usernameInput)return;
        text.textContent=message;
        box.hidden=false;
        usernameInput.setAttribute('aria-invalid','true');
        usernameInput.setAttribute('aria-errormessage','error-message-text');
        if(actions){
            actions.textContent='';
            if(options&&options.packages)addErrorAction(actions,'عرض الباقات','fa-tags',function(){switchTab('prices',true)});
            if(options&&options.support)addErrorAction(actions,'الدعم','fa-headset',function(){showModal('contact-modal')});
            if(options&&options.clear)addErrorAction(actions,'مسح الرقم','fa-redo',function(){clearField('username')});
            actions.hidden=!actions.childNodes.length;
        }
        shakeField();
        focusLoginError();
    }

    function focusLoginError(){
        if(!usernameInput)return;
        try{usernameInput.focus({preventScroll:true})}catch(e){try{usernameInput.focus()}catch(x){}}
        function reveal(){
            var box=document.getElementById('error-message-box');
            if(!box||box.hidden)return;
            var fieldRect=usernameInput.getBoundingClientRect();
            var errorRect=box.getBoundingClientRect();
            var top=Math.min(fieldRect.top,errorRect.top);
            var bottom=Math.max(fieldRect.bottom,errorRect.bottom);
            var viewport=window.visualViewport;
            var viewportTop=viewport?viewport.offsetTop:0;
            var viewportHeight=viewport?viewport.height:(window.innerHeight||document.documentElement.clientHeight);
            if(top>=viewportTop+16&&bottom<=viewportTop+viewportHeight-16)return;
            var targetTop=viewportTop+Math.max(16,(viewportHeight-(bottom-top))/2);
            var root=document.documentElement;
            var previousBehavior=root.style.scrollBehavior;
            root.style.scrollBehavior='auto';
            try{window.scrollTo(0,(window.pageYOffset||root.scrollTop||0)+top-targetTop)}catch(e){}
            root.style.scrollBehavior=previousBehavior;
        }
        if(window.requestAnimationFrame)window.requestAnimationFrame(reveal);else setTimeout(reveal,0);
    }

    function initLoginError(){
        var text=document.getElementById('error-message-text');
        var message=text?normalizeLoginError(text.textContent):'';
        if(!message){clearLoginError();return false}
        var opts={
            packages:/رصيد|بيانات|وقت|صلاحية/.test(message),
            support:/جهاز آخر|لا يستجيب|الحد الأقصى|مرتبط|متوقفة/.test(message),
            clear:/غير صحيح|غير موجود|تأكد/.test(message)
        };
        showLoginError(message,opts);
        try{sessionStorage.removeItem(PENDING_KEY)}catch(e){}
        return true;
    }

    function attachCardInput(field){
        if(!field)return;
        field.setAttribute('inputmode',CARD_INPUT_TYPE==='number'?'numeric':'text');
        if(CARD_INPUT_TYPE==='number')field.setAttribute('pattern','[0-9]*');
        field.addEventListener('input',function(){
            var oldValue=this.value;
            var cursor=this.selectionStart;
            var clean=cleanCardValue(oldValue);
            if(clean!==oldValue){
                this.value=clean;
                try{this.setSelectionRange(Math.min(cursor,clean.length),Math.min(cursor,clean.length))}catch(e){}
            }
            clearLoginError();
            renderRecentCards();
        });
        field.addEventListener('paste',function(event){
            try{
                var text=(event.clipboardData||window.clipboardData).getData('text');
                if(text){event.preventDefault();this.value=cleanCardValue(text);dispatchInput(this)}
            }catch(e){}
        });
        field.value=cleanCardValue(field.value);
    }

    function attachDigitInput(field){
        if(!field)return;
        field.setAttribute('inputmode','numeric');
        field.setAttribute('aria-invalid','false');
        field.addEventListener('input',function(){
            var oldValue=this.value;
            var cursor=this.selectionStart;
            var clean=cleanDigits(oldValue);
            if(clean!==oldValue){
                this.value=clean;
                try{this.setSelectionRange(Math.min(cursor,clean.length),Math.min(cursor,clean.length))}catch(e){}
            }
            if(this.getAttribute('aria-invalid')==='true'){
                this.setAttribute('aria-invalid','false');
                hideToast();
            }
        });
        field.value=cleanDigits(field.value);
    }

    function isRememberEnabled(){return !!(rememberInput&&rememberInput.checked)}

    function clearSavedLoginData(){
        try{
            localStorage.removeItem('savedUsername');
            localStorage.removeItem(RECENT_KEY);
            localStorage.removeItem('pointsAccountLogin');
        }catch(e){}
    }

    function setRememberPreference(enabled){
        try{
            if(enabled)localStorage.setItem(REMEMBER_ENABLED_KEY,'1');
            else{
                localStorage.setItem(REMEMBER_ENABLED_KEY,'0');
                clearSavedLoginData();
                sessionStorage.removeItem(PENDING_KEY);
            }
        }catch(e){}
    }

    function getRecentCards(){
        try{
            if(!isRememberEnabled())return [];
            var stored=localStorage.getItem(RECENT_KEY);
            var list=stored?JSON.parse(stored):[];
            return Array.isArray(list)?list.filter(function(card){return typeof card==='string'&&card.length>0}).slice(0,3):[];
        }catch(e){return []}
    }

    function maskCard(card){
        var value=String(card||'');
        if(value.length<=2)return '••'+value;
        if(value.length<=4)return value.charAt(0)+'••'+value.slice(-1);
        return value.slice(0,2)+'••••'+value.slice(-2);
    }

    function removeRecentCard(card){
        try{
            var list=getRecentCards().filter(function(item){return item!==card});
            localStorage.setItem(RECENT_KEY,JSON.stringify(list));
        }catch(e){}
        renderRecentCards();
    }

    function useRecentCard(card){
        if(!usernameInput||usernameInput.readOnly||usernameInput.disabled||pointsRequestActive)return;
        usernameInput.value=card;
        dispatchInput(usernameInput);
        try{loginButton.focus({preventScroll:true})}catch(e){try{loginButton.focus()}catch(x){}}
    }

    function renderRecentCards(){
        var wrap=document.getElementById('recent-cards');
        var listNode=document.getElementById('rc-list');
        if(!wrap||!listNode)return;
        var cards=getRecentCards();
        listNode.textContent='';
        if(!cards.length||!isRememberEnabled()||(usernameInput&&usernameInput.value.trim())){wrap.hidden=true;return}
        wrap.hidden=false;
        cards.forEach(function(card){
            var chip=document.createElement('span');
            var use=document.createElement('button');
            var remove=document.createElement('button');
            var icon=document.createElement('i');
            var removeIcon=document.createElement('i');
            chip.className='rc-chip';
            use.type='button';
            use.className='rc-use';
            use.setAttribute('aria-label','استخدام كرت ينتهي بالرقمين '+card.slice(-2));
            icon.className='fas fa-credit-card';
            icon.setAttribute('aria-hidden','true');
            use.appendChild(icon);
            use.appendChild(document.createTextNode(' '+maskCard(card)));
            use.addEventListener('click',function(){useRecentCard(card)});
            remove.type='button';
            remove.className='rc-rm';
            remove.setAttribute('aria-label','حذف الكرت المحفوظ الذي ينتهي بالرقمين '+card.slice(-2));
            removeIcon.className='fas fa-times';
            removeIcon.setAttribute('aria-hidden','true');
            remove.appendChild(removeIcon);
            remove.addEventListener('click',function(){removeRecentCard(card)});
            chip.appendChild(use);
            chip.appendChild(remove);
            listNode.appendChild(chip);
        });
    }

    function stagePendingLogin(){
        try{
            if(!isRememberEnabled()){
                sessionStorage.removeItem(PENDING_KEY);
                clearSavedLoginData();
                return;
            }
            sessionStorage.setItem(PENDING_KEY,JSON.stringify({
                username:cleanCardValue(usernameInput.value),
                points:cleanDigits(pointsInput?pointsInput.value:preservedPointsAccount),
                remember:true,
                createdAt:Date.now()
            }));
        }catch(e){}
    }

    function setFormLocked(locked){
        if(usernameInput)usernameInput.readOnly=locked;
        if(pointsInput)pointsInput.readOnly=locked;
        if(rememberInput)rememberInput.disabled=locked;
        getInlineSpeedOptions().forEach(function(option){option.disabled=locked});
        getSpeedOptions().forEach(function(option){option.disabled=locked});
        var pointsToggle=document.getElementById('points-toggle');
        if(pointsToggle)pointsToggle.disabled=locked;
        if(locked){
            Array.prototype.forEach.call(document.querySelectorAll('[data-clear-target],.rc-use,.rc-rm'),function(button){
                var tracked=lockedFormActions.some(function(item){return item.element===button});
                if(!tracked)lockedFormActions.push({element:button,disabled:button.disabled});
                button.disabled=true;
            });
        }else{
            lockedFormActions.forEach(function(item){item.element.disabled=item.disabled});
            lockedFormActions=[];
        }
    }

    function setLoginBusy(busy,label){
        if(!loginButton)return;
        if(busy)loginButton.classList.add('loading');else loginButton.classList.remove('loading');
        loginButton.disabled=busy;
        loginButton.setAttribute('aria-busy',busy?'true':'false');
        if(loginButtonLabel)loginButtonLabel.textContent=label||(busy?'جارٍ الاتصال…':'اتصال');
    }

    function resetLoginControls(){
        pointsRequestActive=false;
        setFormLocked(false);
        setLoginBusy(false,'دخول واتصال');
    }

    function showToast(type,iconClass,message,actions){
        var toast=document.getElementById('points-toast');
        if(!toast)return;
        toast.textContent='';
        toast.className='toast show toast-'+type;
        toast.setAttribute('role',actions&&actions.length?'alert':'status');
        var icon=document.createElement('i');
        var text=document.createElement('span');
        var copyWrap=document.createElement('div');
        icon.className='toast-icon fas '+iconClass;
        icon.setAttribute('aria-hidden','true');
        text.className='toast-msg';
        text.textContent=message;
        copyWrap.className='toast-copy';
        copyWrap.appendChild(icon);
        copyWrap.appendChild(text);
        toast.appendChild(copyWrap);
        if(actions&&actions.length){
            var actionWrap=document.createElement('div');
            actionWrap.className='toast-actions';
            actions.forEach(function(action){
                var button=document.createElement('button');
                button.type='button';
                button.textContent=action.label;
                button.addEventListener('click',action.handler);
                actionWrap.appendChild(button);
            });
            toast.appendChild(actionWrap);
        }
    }

    function hideToast(){
        var toast=document.getElementById('points-toast');
        if(!toast)return;
        toast.className='toast';
        toast.textContent='';
        toast.setAttribute('role','status');
    }

    function validateCard(){
        var value=cleanCardValue(usernameInput?usernameInput.value:'');
        if(usernameInput)usernameInput.value=value;
        if(value)return true;
        showLoginError('أدخل رقم الكرت أولًا.',{clear:false});
        return false;
    }

    function fetchPoints(cardNumber,pointsAccount){
        return new Promise(function(resolve,reject){
            if(typeof window.fetch!=='function'){reject(new Error('fetch-unavailable'));return}
            var settled=false;
            var controller=null;
            try{if(typeof AbortController!=='undefined')controller=new AbortController()}catch(e){}
            var timeout=setTimeout(function(){
                if(settled)return;
                settled=true;
                try{if(controller)controller.abort()}catch(e){}
                reject(new Error('timeout'));
            },POINTS_TIMEOUT_MS);
            var options={method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({account_number:pointsAccount,card_username:cardNumber})};
            if(controller)options.signal=controller.signal;
            fetch(POINTS_LOGIN_API,options)
                .then(function(response){
                    return response.text().then(function(body){
                        var data={};
                        if(body){
                            try{data=JSON.parse(body)}
                            catch(e){data={message:body}}
                        }
                        if(!data||typeof data!=='object')data={message:String(data||'')};
                        data._httpStatus=response.status;
                        return data;
                    });
                })
                .then(function(data){if(settled)return;settled=true;clearTimeout(timeout);resolve(data||{})})
                .catch(function(error){if(settled)return;settled=true;clearTimeout(timeout);reject(error)});
        });
    }

    function isInvalidPointsAccount(data){
        data=data||{};
        if(data.invalid_account===true||data.account_valid===false||data.account_exists===false)return true;
        if(data.errors&&(data.errors.account_number||data.errors.points_account||data.errors.points_account_number))return true;
        var code=String(data.code||data.error_code||data.type||'').toLowerCase().replace(/[\s-]+/g,'_');
        var message=String(data.message||data.error||data.detail||'').toLowerCase();
        var invalidWords='(?:invalid|incorrect|unknown|not[_ ]found|does[_ ]not[_ ]exist)';
        var accountWords='(?:points?[_ ]account|account[_ ]number|account)';
        if(new RegExp(accountWords+'.*'+invalidWords+'|'+invalidWords+'.*'+accountWords).test(code))return true;
        if(new RegExp(accountWords+'.*'+invalidWords+'|'+invalidWords+'.*'+accountWords).test(message))return true;
        if(/(?:رقم\s*)?(?:حساب\s*)?(?:النقاط|الحساب).*?(?:غير\s*صحيح|غير\s*موجود|غير\s*صالح|لا\s*يوجد|خاطئ|خطأ)/.test(message))return true;
        if(/(?:غير\s*صحيح|غير\s*موجود|غير\s*صالح|لا\s*يوجد|خاطئ|خطأ).*?(?:رقم\s*)?(?:حساب\s*)?(?:النقاط|الحساب)/.test(message))return true;
        return false;
    }

    function requestFormSubmit(){
        if(!form)return;
        if(typeof form.requestSubmit==='function'){form.requestSubmit(loginButton);return}
        var event=document.createEvent('Event');
        event.initEvent('submit',true,true);
        if(form.dispatchEvent(event))form.submit();
    }

    function submitAfterPointsCheck(){
        resetLoginControls();
        submitAfterPoints=true;
        requestFormSubmit();
    }

    function showInvalidPointsAccount(message){
        resetLoginControls();
        if(pointsInput){
            pointsInput.setAttribute('aria-invalid','true');
            try{pointsInput.focus({preventScroll:true})}catch(e){try{pointsInput.focus()}catch(x){}}
        }
        showToast('error','fa-exclamation-circle',message||'رقم حساب النقاط غير صحيح أو غير موجود. صحح الرقم ثم حاول مجددًا.');
    }

    function proceedWithoutPoints(message){
        showToast('info','fa-info-circle',message||'تعذر تحديث النقاط. جارٍ الدخول إلى الشبكة بدون نقاط…');
        setTimeout(submitAfterPointsCheck,120);
    }

    function startPointsRequest(cardNumber,pointsAccount){
        if(pointsRequestActive)return;
        if(typeof window.Promise!=='function'||typeof window.fetch!=='function'){
            proceedWithoutPoints('هذا المتصفح لا يدعم خدمة النقاط. جارٍ الدخول إلى الشبكة مباشرة…');
            return;
        }
        pointsRequestActive=true;
        setFormLocked(true);
        setLoginBusy(true,'جارٍ التحقق من النقاط…');
        showToast('info','fa-spinner','جارٍ إضافة نقاط الكرت إلى حسابك…');
        fetchPoints(cardNumber,pointsAccount).then(function(data){
            if(data.success){
                showToast('success','fa-check-circle',data.message||'تمت إضافة النقاط بنجاح. جارٍ الاتصال…');
                setTimeout(submitAfterPointsCheck,700);
                return;
            }
            if(isInvalidPointsAccount(data)){
                showInvalidPointsAccount(data.message||data.error||'رقم حساب النقاط غير صحيح أو غير موجود.');
                return;
            }
            proceedWithoutPoints(data.message||data.error||'لم تُضف النقاط. جارٍ الدخول إلى الشبكة بدون نقاط…');
        }).catch(function(error){
            var message=error&&error.message==='timeout'?'انتهت مهلة خدمة النقاط. جارٍ الدخول إلى الشبكة مباشرة…':'تعذر الوصول إلى خدمة النقاط. جارٍ الدخول إلى الشبكة مباشرة…';
            proceedWithoutPoints(message);
        });
    }

    function handleLoginSubmit(event){
        if(!validateCard()){event.preventDefault();return false}
        if(pointsInput)pointsInput.value=cleanDigits(pointsInput.value);
        clearLoginError();
        hapt(10);

        if(submitAfterPoints){
            submitAfterPoints=false;
            preparePassword();
            stagePendingLogin();
            setFormLocked(true);
            setLoginBusy(true,'جارٍ الاتصال…');
            return true;
        }

        var pointsAccount=pointsInput?pointsInput.value.trim():'';
        if(!pointsAccount){
            preparePassword();
            stagePendingLogin();
            setFormLocked(true);
            setLoginBusy(true,'جارٍ الاتصال…');
            return true;
        }

        event.preventDefault();
        startPointsRequest(usernameInput.value.trim(),pointsAccount);
        return false;
    }

    function togglePoints(){
        var section=document.getElementById('pol-section');
        var toggle=document.getElementById('points-toggle');
        var body=document.getElementById('pol-body');
        if(!section||!toggle||!body)return;
        var open=!section.classList.contains('open');
        if(open)section.classList.add('open');else section.classList.remove('open');
        toggle.setAttribute('aria-expanded',open?'true':'false');
        body.hidden=!open;
        body.setAttribute('aria-hidden',open?'false':'true');
    }

    /* Theme switching is owned by js/portal-theme.js across all portal pages. */

    function showModal(id){window.PortalSheet.open(document.getElementById(id));}

    function copyText(text,button){
        if(!button||button.getAttribute('data-copy-busy')==='1')return;
        function done(){
            var original=button.innerHTML;
            button.setAttribute('data-copy-busy','1');
            button.innerHTML='<i class="fas fa-check" aria-hidden="true"></i> تم النسخ';
            setTimeout(function(){
                button.innerHTML=original;
                button.removeAttribute('data-copy-busy');
            },1800);
        }
        if(typeof utils.copyText==='function'){
            utils.copyText(text,done);
            return;
        }
        function fallback(){
            var area=document.createElement('textarea');
            area.value=text;
            area.setAttribute('readonly','');
            area.style.position='fixed';
            area.style.opacity='0';
            document.body.appendChild(area);
            area.select();
            try{if(document.execCommand('copy'))done()}catch(e){}
            document.body.removeChild(area);
        }
        try{
            if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done).catch(fallback);
            else fallback();
        }catch(e){fallback()}
    }

    function initSavedLogin(){
        var enabled=true;
        try{
            var preference=localStorage.getItem(REMEMBER_ENABLED_KEY);
            enabled=preference!=='0';
            if(preference===null)localStorage.setItem(REMEMBER_ENABLED_KEY,'1');
        }catch(e){}
        rememberInput.checked=enabled;
        if(!enabled){clearSavedLoginData();return}
        try{
            var saved=localStorage.getItem('savedUsername');
            if(saved&&!usernameInput.value)usernameInput.value=cleanCardValue(saved);
            var savedPoints=localStorage.getItem('pointsAccountLogin');
            if(savedPoints&&pointsInput){
                pointsInput.value=cleanDigits(savedPoints);
                var pointsSection=document.getElementById('pol-section');
                if(pointsSection&&!pointsSection.classList.contains('open'))togglePoints();
            }
        }catch(e){}
    }

    function bindEvents(){
        form.addEventListener('submit',handleLoginSubmit);
        var pointsToggleButton=document.getElementById('points-toggle');
        if(pointsToggleButton&&POINTS_ENABLED)pointsToggleButton.addEventListener('click',togglePoints);
        rememberInput.addEventListener('change',function(){setRememberPreference(this.checked);renderRecentCards()});

        Array.prototype.forEach.call(document.querySelectorAll('[data-clear-target]'),function(button){button.addEventListener('click',function(){clearField(this.getAttribute('data-clear-target'))})});
        Array.prototype.forEach.call(document.querySelectorAll('[data-copy-text]'),function(button){button.addEventListener('click',function(){copyText(this.getAttribute('data-copy-text'),this)})});
    }

    function init(){
        form=document.getElementById('login-form');
        usernameInput=document.getElementById('username');
        pointsInput=document.getElementById('points-account-login');
        if(!POINTS_ENABLED){
            /* النقاط معطلة مؤقتًا: لا تعبئة ولا طلبات، مع الحفاظ على الحساب المحفوظ لحين إعادة التفعيل. */
            pointsInput=null;
            try{preservedPointsAccount=localStorage.getItem('pointsAccountLogin')||''}catch(e){preservedPointsAccount=''}
        }
        rememberInput=document.getElementById('remember');
        loginButton=document.getElementById('login-btn');
        loginButtonLabel=document.getElementById('login-button-label');
        if(!form||!usernameInput||!rememberInput||!loginButton)return;

        attachCardInput(usernameInput);
        attachDigitInput(pointsInput);
        initSavedLogin();
        bindEvents();
        initLoginError();
        renderRecentCards();
    }

    document.addEventListener('DOMContentLoaded',init);
})();
