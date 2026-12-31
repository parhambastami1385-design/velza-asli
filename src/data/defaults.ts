import { CartItem, OrderRecord, StoreState, UserProfile } from '../types/velza';

export const STORAGE_KEYS = {
  STORE: 'velza_market_store_v1',
  CART: 'velza_market_cart_v1',
  ORDERS: 'velza_market_orders_v1',
  PROFILE: 'velza_market_profile_v1',
  SMS_LOG: 'velza_market_sms_log_v1',
  ADMIN_PASS: 'velza_admin_pass_v1',
  ADMIN_SESSION: 'velza_admin_session_v1',
  ADMIN_OTP: 'velza_admin_otp_v1',
} as const;

export const HERO_LOGO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAqP0X6GBfJHqqoWxgEYqHsJOlILxJdKk22vwbGFAO97T-NIXyTwDp90Eo0m_igyJFDK5QDwoi6HowoQNSHmJnbt3v3sl1yJKEj_3S50VSgLn3q8iXwSbxJSADQ4-lduNf4boF_-BYeD6EDprkEBf4I8P9HBuQSj-SAJ7xcz0ZX9eW8r1w6JIe2oCd59gaM-fBm7VUy3JmV9sNGw2hQV-hVzqXxm-mt-ZM-t2COI39_tWhJUfNc0K3o8Z5n';

export const CATEGORY_IMAGES = {
  stars:
    'https://lh3.googleusercontent.com/aida/ALJJyrCtaj2kiLdJ1s7-DLcCrIswoZCDt47Up_TRyjcLzksytQ7j-6ufopIJhIOdc1L0QMfVR_r0kXoH0sFo0Efa8yEinwKg-mRDE1Z0QoqV-hPxpSrb0qWN4jBzCxB7zByxMgwy-EadhDCAGSyovrlavkSE-ZQkqD69T9fdRqf-0NEs9pww_sGBlyc0hfzm0heY-Q46YHCLjrT_PMO96hGp9dMb8dHJpQmZNyUMqJcPFWbT88k',
  premium:
    'https://lh3.googleusercontent.com/aida/ALJJyrDMZ_gQ9MsLm68NV50j8bJQP4sw6t623Kuf7Rb5a599zlAFONoSTwsA7FuXRyzXLvL9hhhx1ian7G-nXBdHWuJRf1pjYSeWdi98gGLQam-30VYjdW1nS5CdJjgD9AphCQLB6DAYm4p9J8mvIvjWlGrk6JyNpn1UML9fhRIvhqPbobFZySiVVe_pE3oG7fYHrOpFGsRM_XsYaGfrKz75UIrzOsLfel-MDHCHKpeLryr_wWHCBw',
  gifts:
    'https://lh3.googleusercontent.com/aida/ALJJyrDI-5poxgOEFznM0hGMhbzj1sBP-gJGsshHQj0pH4NgICfSs9uTuZEUyeCtcQ7V3H9nzo2Xn-6X55W6EXOMTzj36OXQr2chO53EewSEilbN0c7us7HMP1xEiguRRbAp0It6npYgH4JpU-bZ8IFn3AgGNsKMbmEPKT4JCvsLtpw5DJ6yPe-UltC_fMFGpYFTl_gOO5oWOowyD08LsBOA-x2a0vNsfc106SzWNKl_wQWfpIQ',
  config:
    'https://lh3.googleusercontent.com/aida/ALJJyrCrgLh_vkH_mxgM7jGklMpJyOQQeCWy5x8eGSqEkXC8jHbt4ZPWquxB9cBwLYvM6gW6ZsDnvZyZgheTrbcxCPfR0nOKXHyH0_mwbHW6QQ-RHnPTdbeQxlxrcyAfAHyq2oI0pXJlmsBz6ConxLxlDCO6mFPQ5jEmnBUkphKK0iYGm95wL8x2nAcF44YikX2RyrRG2G0T-Fbxjd3o_aCIV6VGDSois12fdstaH3qpjH14c-k',
} as const;

export const DEFAULT_GIFT_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrB5wCghakISjJCr99RiM7Beteqpk4tm6cjaSBYvOwnJHr4b3MkInCV6tPAKeSXDvetYClSgLljU13WWsv4m6GGPakBZ0WbVMCFB-itZ2prFXNZ6rK-cIaOGg8ZvJyUlYwCoWIndVOUmHCbAi43NHT0RQlJ_qcrsHDhAv6zZAnBxwdD4ZJno4JdrsJFc_pyjMne0HG7i85OIPrkgoaTRHBuQZAEOHYco5uNd06NejxxgQTLAjAg';

export const DEFAULT_STORE: StoreState = {
  storeEnabled: true,
  seasonTheme: 'winter',
  seasonIntensity: 'medium',
  seasonSpeed: 'normal',
  siteContent: {
    heroTitle: 'تجربه‌ای لوکس، سریع و مطمئن در خرید محصولات تلگرام',
    heroSubtitle:
      'در ولزا مارکت می‌توانید استارز تلگرام با تعداد دلخواه، اشتراک‌های رسمی تلگرام پریمیوم، گیفت‌های کلکسیونی و کانفیگ‌های اختصاصی با حجم نامحدود زمانی را با محاسبه شفاف و آنی تهیه کنید.',
    aboutText:
      'ولزا مارکت یک فروشگاه تخصصی در حوزه محصولات دیجیتال تلگرام است که با تمرکز بر شفافیت قیمت، تحویل سریع و پشتیبانی مستقیم طراحی شده است. تمامی سفارش‌ها پس از ثبت، به‌صورت مستقیم و بدون واسطه پردازش می‌شوند.',
    supportText:
      'برای پیگیری سفارش، مشاوره خرید یا دریافت راهنمایی می‌توانید مستقیماً با پشتیبانی تلگرام ولزا مارکت در ارتباط باشید.',
    supportTelegram: '@velza_order',
    footerCopyright: '© ۱۴۰۵ VELZA MARKET — تمامی حقوق محفوظ است.',
  },
  stars: {
    enabled: true,
    pricePerUnit: 5000,
    minOrder: 50,
    description:
      'خرید استارز رسمی تلگرام به هر تعداد دلخواه بدون محدودیت مضرب ۵ یا ۵۰. کافیست تعداد مورد نظر خود را از حداقل مقدار مجاز به بالا وارد کنید تا مبلغ نهایی به‌صورت لحظه‌ای محاسبه شود.',
  },
  config: {
    enabled: true,
    pricePerGb: 4000,
    minGb: 10,
    description:
      'قند شکن پرسرعت با انتخاب حجم دلخواه از حداقل ۱۰ گیگابایت به بالا. تمامی سرویس‌ها بدون محدودیت زمانی و بدون محدودیت تعداد کاربر متصل ارائه می‌شوند.',
  },
  premium: [
    {
      id: 'prem-3m-1b',
      name: 'پریمیوم ۳ ماهه – تک بوست',
      duration: '۳ ماهه',
      boosts: 'تک بوست (۱ بوست)',
      price: 3800000,
      enabled: true,
      image: '',
    },
    {
      id: 'prem-3m-4b',
      name: 'پریمیوم ۳ ماهه – ۴ بوست',
      duration: '۳ ماهه',
      boosts: '۴ بوست',
      price: 3900000,
      enabled: true,
      image: '',
    },
    {
      id: 'prem-6m-1b',
      name: 'پریمیوم ۶ ماهه – تک بوست',
      duration: '۶ ماهه',
      boosts: 'تک بوست (۱ بوست)',
      price: 5000000,
      enabled: true,
      image: '',
    },
    {
      id: 'prem-6m-4b',
      name: 'پریمیوم ۶ ماهه – ۴ بوست',
      duration: '۶ ماهه',
      boosts: '۴ بوست',
      price: 5100000,
      enabled: true,
      image: '',
    },
    {
      id: 'prem-12m-1b',
      name: 'پریمیوم ۱۲ ماهه – تک بوست',
      duration: '۱۲ ماهه',
      boosts: 'تک بوست (۱ بوست)',
      price: 8900000,
      enabled: true,
      image: '',
    },
    {
      id: 'prem-12m-4b',
      name: 'پریمیوم ۱۲ ماهه – ۴ بوست',
      duration: '۱۲ ماهه',
      boosts: '۴ بوست',
      price: 9000000,
      enabled: true,
      image: '',
    },
  ],
  gifts: [
    {
      id: 'gift-teddy',
      name: 'تدی (Teddy)',
      price: 75000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی تدی',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrCUtXPSib66WSnfkat4BDXAjfJez8QDCyx9PeM9T3aSfNrz2MSeLyi0FWec9YZjqyhEclO8vUOmC5NpmjwAMSgkiOBEChHrNcxytDg2-jzkK_SJbK8ZIr2c9eYjSUT9cfCa2EbZkDar7CH8s4onCtyBWRqd77P1pQZ6ErnIxeMu1-joispi0AGxvX4q1sZ4wyEQTTzHtlLo-BWWUjzVjeYdhOfT553XO5muTylB4KKpPUE1leQ6LM6fYg',
    },
    {
      id: 'gift-heart',
      name: 'قلب (Heart)',
      price: 75000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی قلب',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrBpopGvh-fWCsZMREDrw7NJBNwChZmfxSy6EBp-lIYDlNMOaCIBBqin9fWo7VIn8xW8nbsReBJl6b3liJJGdBb6AsXtdDHfh67xuvccmJ9QAkUgmUQIpDxMomP270XlR2CA6MoB8kMHOrxpC4HdA7a5nFGqHsDCeU2v-ON4AGK-5kEtB9aHIPnXFrsq0r7ai1kRB9rK0n8sxNOZhQ0QQE_KWmv_mb6_LvlPCo4NSPM2p5YB',
    },
    {
      id: 'gift-box',
      name: 'باکس هدیه (Gift Box)',
      price: 125000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی باکس هدیه',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrCNMGy9wKSmFk-wkVNAv6V4jQFINYBDXwqnvPMYjmLAa37pvsUAra3aNCE8jSiWfnenwzU803lkH6bnKeX0xy-1LJK0gZYJ6PXpqPVxQPTSOBTrzmtQLXDgTnWfrSnpKJ6cWwjdsMM-CK8qYC7ayvaZvL_kfoqw07d2OvURZIsLj2oY3DrjHxuF0PNOtdCF7GUT-qtgs8WLfc5pBZ6IyZhqs71F27K17zbN1cp45A8r',
    },
    {
      id: 'gift-rose',
      name: 'گل رز (Rose)',
      price: 125000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی گل رز',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrAjTqbuOTMEeUVs_3dPgOLbRFonk3bB3ppkgPKfVC2DnA_ykSqFc2d17IX7Kk2ABWCblfeGRD3h6GKw-6MqUnlqMDMHo8XADJ5QIltXh8WZTSJYo-sPcDG4LvK0MfViytqHWQa2mewA1MgiEgKMnuqHYTYakPdq1pAaN06bq-7BWmIDeAjtJnAJKEHisNNlHc1QUp8ouiezqM6Lg474FY5TsL2QRXMulYyse3zZqKpy598',
    },
    {
      id: 'gift-cake',
      name: 'کیک تولد (Birthday Cake)',
      price: 250000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی کیک تولد',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrAhCnhU9JZQ1W3-M86mUIRlKXLMq-AVXfvS2SY0C2gEsmRqKZgwcFDrJg9KjZVgOIbHka5BH4SmZHkxfthbX6FYHh0_pbhodF9eWhlZ7OlMHHyakGiP_nnzmODgZ9sVJWVILas-vUIASCyU-rtSDg9QC7JXHgFoSp006AlT7dcRmcrVn8naZQ0orvUvAJAWZofJhmlEluk-zB2nPmYd3Y0oaqHFqyfDqU897zQ3rG04UQ',
    },
    {
      id: 'gift-bouquet',
      name: 'دسته گل (Bouquet)',
      price: 250000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی دسته گل',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrCLz6PWKYNAjxv5PASbcvQgLQjjK6w0PBoyt_DVVWur3BUsogUK_dImt2yFFOvGEIbMydWSV6Y7t-6IerfrlxpJoxj13vkWk46edrlHzKsQ3vI_i9wj6rh2OCixBIpwh6-Ob0KLBd_hJDqoqJPY6d_mzfaY_gGHCLgtmM3fENcdQk7g4nxg7kzpHtxEIPJnquzU3KgSpPM1sLp6Tn40z-KdLb0AjK5CKaMuCakWDHvG77sI6A',
    },
    {
      id: 'gift-rocket',
      name: 'موشک (Rocket)',
      price: 250000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی موشک',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrAEz3qaJuKD3WTBs7E8lmp_1aKe_eDFqXWz3yWK5hQXGkEyiWmzN0_oVG3KkpfnkWcTqMEzCrSBtq6dhuQuIKX8Ye3bWaBFf-ToHUtyoj59SDNwYFWqQJwdIl_OYZrXYSGuGctGrJ_chD6fXXX7Gf4GRKdQMQERHWSWxnB0FkUgi4BT-wOLxx2iX3OlJ2PDu73GbgFT3pm9y6rJhehr3wNPe2QmKHmhl9S7hcj4DNwiYF6p5g',
    },
    {
      id: 'gift-champagne',
      name: 'شامپاین (Champagne)',
      price: 250000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی شامپاین',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrDfYh91dCoYXEqPY3VnIRVa15LcpCahB1gAXYZYZVcqU6kmqtZf_AkN0V9U09Obga7RScxVjl5tTdbGdz3rRIYN2qRS_3vBr7I8dBTqmxO5RcmA-AaxK61DczXePLJRpRVj_UIWzk-L4O5L-Nb7hw4EEWvmzT_Z99_kkvQur8_55_EvAZfAHJccbtjPB0Zum0NIzmCzyme7VbhwqwoOx2NqVKRuBu3Ofzekko2dkj4Avx8yS43r',
    },
    {
      id: 'gift-trophy',
      name: 'جام (Trophy)',
      price: 500000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی جام',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrCS9iRbjc3n1pSyFebIkkT7RZk42me8f4mml4tQsDgNlYlDarpfMCyLFcd7aoqQmyMynaSzj83_DxH-wW2aq1R9Xu8B_6yT9dMGDBeO_b8xd3fKr0F7iPZXve-Q6WDwDEGiLCCYx1WQlP1Qv5o0x9m-I1XbCVE0YtzSFnAq27WYqk94aEeNGUmxqmsK-9bmr0ixv8C5VeKIH_REkGqMK9why0-bMrrOgKvl9nDx2jGa-RuNuw',
    },
    {
      id: 'gift-ring',
      name: 'حلقه (Ring)',
      price: 500000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی حلقه',
      image:
        'https://lh3.googleusercontent.com/aida/ALJJyrBiJ9-TxX98XJwTGbH923NPUPyUawY_jcY2bebevxjSy5kQAMvSTVV90k-GouAGY0G3kBGfVJEvzdc4SVVAGvvgul_RCDetbjZb8G6ZY9JFsL5xEgbFXbkw1tYuy81hvkOxX8rulhJnH9fD1UDbDgu1lZlS-CG9SpLcN70HXeDAGI01zlH2uUL6E27nx56u6UuCXYkWEtCAvBur6wLviwPAjgfJ0-QL-0qpERt5m16LrWw',
    },
    {
      id: 'gift-diamond',
      name: 'الماس (Diamond)',
      price: 500000,
      inStock: true,
      enabled: true,
      description: 'گیفت استارزی الماس',
      image: DEFAULT_GIFT_IMAGE,
    },
  ],
  coupons: [{ code: 'VELZA10', type: 'percent', value: 10, enabled: true }],
  payment: {
    cardNumber: '6219 8618 2750 7244',
    cardOwner: 'پرهام بسطامی',
    gatewayEnabled: false,
    gatewayName: 'درگاه پرداخت آنلاین',
    gatewayUrl: '',
    digipayEnabled: false,
    digipayUrl: 'https://app.mydigipay.com/hub?rt=offline-payment/static?trackingCode=QTWCQy0uV9lGSgf5KPmT',
    snapppayEnabled: false,
    snapppayUrl: 'https://social.snapppay.site/dnkgg',
    installmentFeePercent: 15,
  },
  smsNotify: {
    adminEnabled: true,
    customerEnabled: true,
    senderLine: '30005088',
  },
  smsAuth: {
    adminPhone: '09334960469',
    apiUrl: '',
    apiKey: '',
  },
};

export const PREVIEW_CART: CartItem[] = [
  {
    id: 'stars-custom',
    type: 'stars',
    name: 'تلگرام استارز (Telegram Stars)',
    meta: 'تعداد دلخواه',
    unitPrice: 5000,
    quantity: 100,
    minQuantity: 50,
    unitLabel: 'استارز',
  },
  {
    id: 'prem-3m-1b',
    type: 'premium',
    name: 'پریمیوم ۳ ماهه – تک بوست',
    meta: '۳ ماهه • تک بوست',
    unitPrice: 3800000,
    quantity: 1,
    minQuantity: 1,
    unitLabel: 'عدد',
  },
];

export const SAMPLE_ORDERS: OrderRecord[] = [
  {
    id: 'VLZ-482910',
    createdAt: '۱۴۰۵/۱۰/۰۹، ۱۸:۳۰',
    customerName: 'پرهام محمدی',
    telegramId: '@parham_dev',
    phone: '09123456789',
    notes: 'ارسال فوری به آیدی مقصد',
    paymentMethod: 'کارت به کارت بانکی',
    items: [
      {
        id: 'stars-custom',
        type: 'stars',
        name: 'تلگرام استارز (Telegram Stars)',
        quantity: 100,
        minQuantity: 50,
        unitLabel: 'استارز',
        unitPrice: 5000,
        meta: 'تعداد دلخواه',
      },
      {
        id: 'prem-3m-1b',
        type: 'premium',
        name: 'پریمیوم ۳ ماهه – تک بوست',
        quantity: 1,
        minQuantity: 1,
        unitLabel: 'عدد',
        unitPrice: 3800000,
        meta: '۳ ماهه • تک بوست',
      },
    ],
    total: 4300000,
    status: 'در حال بررسی',
  },
  {
    id: 'VLZ-391042',
    createdAt: '۱۴۰۵/۱۰/۰۴',
    customerName: 'پرهام محمدی',
    telegramId: '@parham_dev',
    phone: '09123456789',
    notes: '',
    paymentMethod: 'کارت به کارت بانکی',
    items: [
      {
        id: 'gift-rocket',
        type: 'gift',
        name: 'موشک (Rocket)',
        quantity: 2,
        minQuantity: 1,
        unitLabel: 'عدد',
        unitPrice: 250000,
        meta: 'گیفت استارزی تلگرام',
      },
    ],
    total: 500000,
    status: 'تکمیل شده',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: 'پرهام محمدی',
  telegram: '@parham_dev',
  phone: '09123456789',
};
