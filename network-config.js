/*
 * إعدادات الشبكة الوحيدة التي تحتاج لتعديلها عند نسخ الصفحة لشبكة أخرى.
 * استخدم صيغة JavaScript القديمة كما هي، وتجنب الفاصلة بعد آخر عنصر.
 */
window.NETWORK_CONFIG={
    name:'شبكة السريع نت',
    shortName:'السريع نت',

    logos:{
        wide:'assets/img/logo.png',
        wideFallback:'assets/img/logo.png',
        square:'assets/img/logo.png',
        squareFallback:'assets/img/logo.png'
    },

    headerImages:{
        modern:'',
        fallback:''
    },

    colors:{
        brand:'#07543c',
        brandStrong:'#053c2b',
        header:'#07543c',
        gold:'#07543c'
    },

    contacts:{
        supportPrimary:'733461778',
        supportSecondary:'',
        sales:'733461778'
    },

    links:{
        supportWhatsapp:'https://wa.me/967733461778',
        whatsapp:'https://wa.me/967773883557',
        pointsPortal:'https://lo.radiusos.org/portal/login',
        pointsApi:'https://lo.radiusos.org/portal/points/add_card_on_login',
        /* NOTE: Configured below but NOT called by the current frontend JS; kept for external reference only. */
        speedOptionsApi:'https://lo.radiusos.org/portal/api/hotspot/speed-options',
        speedSelectApi:'https://lo.radiusos.org/portal/api/hotspot/select-speed'
    },

    /*
     * رابط البث المباشر المحلي للمشتركين بعد تسجيل الدخول (إعداد عرض فقط).
     */
    speedProfiles:[
        {id:'55987b0d-ca6d-464f-93c8-db9ac4a08111', label:'اقتصادية', rate:'2M'},
        {id:'55987b0d-ca6d-464f-93c8-db9ac4a08000', label:'متوازنة', rate:'5M', initial:true},
        {id:'55987b0d-ca6d-464f-93c8-db9ac4a08222', label:'عالية', rate:'10M'},
        {id:'55987b0d-ca6d-464f-93c8-db9ac4a08333', label:'فائقة', rate:'20M'}
    ],

    liveStream:{
        enabled:true,
        url:'http://192.168.2.201/'
    },

    /*
     * بيانات عرض خدمة الكريمي (حاسب). تعديل هذه القيم هنا لا يغيّر إعدادات الدفع لدى المصرف.
     */
    kuraimi:{
        hasibAccount:'2732939',
        regularAmounts:['200','300','500','1000'],
        exclusiveAmounts:['3000','5000']
    },

    /*
     * إظهار أو إخفاء خدمة وصفحة الشراء عبر الكريمي:
     * false = إخفاء صفحة وإشعارات الكريمي حاليًا
     * true  = إعادة إظهارها بالكامل
     */
    /*
     * pointsSystem: إظهار أو إخفاء نظام النقاط بالكامل
     * (خانة رقم حساب النقاط + بوابة النقاط + دليل النقاط):
     * false = مخفي مؤقتًا ولا يتم إرسال أي طلب لخدمة النقاط
     * true  = إعادة تفعيله وإظهاره كما كان
     */
    features:{
        kuraimiPurchase:true,
        pointsSystem:true
    },

    packagesDescription:'تنتهي الباقة عند بلوغ حد البيانات أو الساعات أو الأيام، أيها أولًا.',

    /*
     * لإضافة باقة: انسخ عنصرًا كاملًا داخل القائمة وعدّل قيمه.
     * لحذف باقة: احذف العنصر كاملًا من القوس { إلى القوس } والفاصلة التابعة له.
     * مظهر الباقة الاختياري (appearance): featured أو emerald أو metallic-gold.
     * الأيقونات المتاحة: fa-wifi أو fa-rocket أو fa-crown أو fa-gem أو fa-tags أو fa-database.
     */
    packages:[
        {
            price:'50',
            currency:'ريال',
            style:'pkg-blue',
            icon:'fa-wifi',
            badge:'',
            details:[
                {icon:'fa-database',text:'200 ميجابايت'},
                {icon:'fa-calendar',text:'الصلاحية يوم واحد'},
                {icon:'fa-clock',text:'الاستخدام ساعتان'}
            ]
        },
        {
            price:'200',
            currency:'ريال',
            style:'pkg-blue',
            icon:'fa-wifi',
            badge:'',
            details:[
                {icon:'fa-database',text:'1200 ميجابايت'},
                {icon:'fa-calendar',text:'الصلاحية يومان'},
                {icon:'fa-clock',text:'الاستخدام 6 ساعات'}
            ]
        },
        {
            price:'300',
            currency:'ريال',
            style:'pkg-brown',
            icon:'fa-rocket',
            badge:'',
            details:[
                {icon:'fa-database',text:'1700 ميجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 5 أيام'},
                {icon:'fa-clock',text:'الاستخدام 12 ساعة'}
            ]
        },
        {
            price:'500',
            currency:'ريال',
            style:'pkg-offer',
            appearance:'featured',
            icon:'fa-tags',
            badge:'',
            details:[
                {icon:'fa-database',text:'2500 ميجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 6 أيام'},
                {icon:'fa-clock',text:'الاستخدام 25 ساعة'}
            ]
        },
        {
            price:'1000',
            currency:'ريال',
            style:'pkg-black',
            icon:'fa-database',
            badge:'',
            details:[
                {icon:'fa-database',text:'8 جيجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 10 أيام'},
                {icon:'fa-clock',text:'الاستخدام 50 ساعة'}
            ]
        },
        {
            price:'2000',
            currency:'ريال',
            style:'pkg-blue',
            icon:'fa-rocket',
            badge:'',
            details:[
                {icon:'fa-database',text:'16 جيجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 30 يومًا'},
                {icon:'fa-clock',text:'الاستخدام 30 يومًا'}
            ]
        },
        {
            price:'3000',
            currency:'ريال',
            style:'pkg-brown',
            appearance:'emerald',
            icon:'fa-crown',
            badge:'',
            details:[
                {icon:'fa-database',text:'28 جيجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 30 يومًا'},
                {icon:'fa-clock',text:'الاستخدام 30 يومًا'}
            ]
        },
        {
            price:'5000',
            currency:'ريال',
            style:'pkg-black',
            appearance:'metallic-gold',
            icon:'fa-gem',
            badge:'',
            details:[
                {icon:'fa-database',text:'45 جيجابايت'},
                {icon:'fa-calendar',text:'الصلاحية 30 يومًا'},
                {icon:'fa-clock',text:'الاستخدام 30 يومًا'}
            ]
        }
    ]
};
