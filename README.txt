HARLY — Coffee_4
================

نسخة مدمجة: هيكل وتخطيط Coffee_1 (ChatGPT) + لوحة ألوان ونافذة سلة Coffee_3 (Claude).

1) التشغيل
   cd Coffee_4
   python -m http.server 8080
   ثم افتح: http://localhost:8080

   يفضّل التشغيل عبر خادم محلي وليس file:// حتى يعمل LocalStorage بشكل موثوق.

2) الهيكلة
   index.html
   css/style.css        التصميم الأساسي + نافذة السلة
   css/responsive.css   التجاوب
   js/config.js         رقم واتساب، العملة، رسوم التوصيل
   js/products.js       بيانات المنتجات والأسعار
   js/cart.js           حالة السلة، الكميات، LocalStorage
   js/main.js           العرض، البحث، الفلاتر، القائمة، السلة، الطلب
   images/hero/         صورة الهيرو
   images/products/     صور المنتجات product-01..15
   icon/                Font Awesome محلي

3) التخصيص
   - المنتجات والأسعار: js/products.js
   - رقم واتساب والعملة: js/config.js
   - الصور: images/hero/hero-image.webp و images/products/product-XX.webp

4) السلة
   - تُحفظ في LocalStorage تحت المفتاح: harly_cart
   - الإضافة من بطاقة المنتج، والزيادة/التقليل/الحذف من لوحة الطلب أو النافذة الجانبية.
   - الإجمالي يُحدّث تلقائياً، ورسوم التوصيل تُضاف من CONFIG.deliveryFee.

5) لوحة الألوان (من Coffee_3)
   --color-primary:    #1F2E27
   --color-primary-2:  #2A3D34
   --color-accent:     #B08D57
   --color-accent-dark:#8A6C3E
   --color-bg:         #E4DFD2
   --color-surface:    #EFEBE0
   --color-text:       #241C16
   --color-muted:      #5E554B
   --color-border:     #C9C2B0
   كل الألوان معرّفة في :root داخل css/style.css.

6) ملاحظات
   - لا توجد مكتبات أو أطر عمل إضافية؛ Font Awesome فقط (محلي).
   - الطلب يُرسل عبر واتساب بعد التحقق من الاسم ورقم الهاتف.
