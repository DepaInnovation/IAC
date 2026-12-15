/**
 * Full-Bleed Celestial Constellations Sky Map
 * Renders iconic, globally renowned constellations across the unified open night sky:
 * - Ursa Major (Big Dipper / ดาวกระบวยใหญ่ / ดาวจระเข้) & Ursa Minor (Polaris / ดาวเหนือ)
 * - Orion (กลุ่มดาวนายพราน • เบเทลจุส & ไรเจล)
 * - Canis Major (ดาวซิริอุส • ระบุในอัลกุรอาน สูเราะฮ์อันนัจญม์ 53:49)
 * - Cassiopeia (กลุ่มดาวค้างคาว), Cygnus (หงส์), Aquila (นกอินทรี), Pegasus (ม้าบิน)
 * - Key Zodiacs: Taurus (ลูกไก่), Gemini, Leo, Scorpius, Sagittarius, Virgo, Aries, Libra
 *
 * Seamless, borderless night sky with zero overlaps and rich Arabic/Thai Fact HUD.
 */
class ConstellationSkyMap {
  constructor(canvasId) {
    this.canvas = canvasId ? document.getElementById(canvasId) : null;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.mouse = { x: -1000, y: -1000, clientX: -1000, clientY: -1000 };
    this.hoveredConstellation = null;
    this.hoveredStar = null;
    this.focusedConstellation = null;
    this.activeFocusConstellation = null;
    this.focusBlend = 0;
    this.artEditMode = false;
    this.artDrag = null;

    // HUD Elements
    this.hud = document.getElementById('celestial-hud');
    this.hudCategory = document.getElementById('hud-category');
    this.hudArabic = document.getElementById('hud-arabic');
    this.hudTitle = document.getElementById('hud-title');
    this.hudThai = document.getElementById('hud-thai');
    this.hudFact = document.getElementById('hud-fact');

    // Smooth interactive parallax & drift states
    this.parallax = { x: 0, y: 0 };
    this.targetParallax = { x: 0, y: 0 };

    // Cosmic shooting stars (occasional meteors)
    this.shootingStars = [];
    this.lastMeteorTime = Date.now();

    // Iconic constellations distributed across the full open cosmos
    this.constellations = [
  {
    "name": "Ursa Major (Big Dipper)",
    "nameAr": "الدب الأكبر / بنات نعش",
    "nameTh": "กลุ่มดาวหมีใหญ่ (ดาวกระบวยใหญ่ / ดาวจระเข้)",
    "isZodiac": false,
    "labelPos": {
      "x": 13.0,
      "y": 4.91
    },
    "fact": "กลุ่มดาวที่คุ้นเคยที่สุดบนซีกฟ้าเหนือ ดาวชี้ทิศสองดวงหน้า (Dubhe & Merak) ชี้ตรงไปยังดาวเหนือเสมอ ในดาราศาสตร์อาหรับเรียกดารากระบวยทั้งสี่ว่า 'บะนาต นะอ์ช'",
    "stars": [
      {
        "id": "alkaid",
        "x": 6.5,
        "y": 7.51,
        "mag": 1.4,
        "color": "#b8dcff",
        "label": "Alkaid",
        "nameAr": "القائد",
        "nameTh": "ดาวอัลคาอิด",
        "starFact": "ปลายหางกระบวย ภาษาอาหรับแปลว่า 'ผู้นำขบวน'"
      },
      {
        "id": "mizar",
        "x": 8.77,
        "y": 8.1,
        "mag": 1.4,
        "color": "#d8eaff",
        "label": "Mizar & Alcor",
        "nameAr": "المئزر",
        "nameTh": "ดาวมิซาร์",
        "starFact": "ดาวคู่ทดสอบสายตาของนักรบอาหรับโบราณ ผู้ที่มองเห็นดาวอัลคอร์เคียงข้างดาวมิซาร์ถือว่าสายตาเฉียบคม"
      },
      {
        "id": "alioth",
        "x": 9.83,
        "y": 9.4,
        "mag": 1.5,
        "color": "#ffffff",
        "label": "Alioth",
        "nameAr": "الجون"
      },
      {
        "id": "megrez",
        "x": 11.17,
        "y": 10.82,
        "mag": 1.1,
        "color": "#ffffff",
        "label": "Megrez"
      },
      {
        "id": "dubhe",
        "x": 14.15,
        "y": 11.87,
        "mag": 1.5,
        "color": "#ffd8a0",
        "label": "Dubhe",
        "nameAr": "ظهر الدب الأكبر",
        "nameTh": "ดาวดูเบ",
        "starFact": "ดาวชี้ทิศสู่ดาวเหนือ ภาษาอาหรับแปลว่า 'หลังของหมีใหญ่'"
      },
      {
        "id": "merak",
        "x": 13.41,
        "y": 13.44,
        "mag": 1.4,
        "color": "#e0eeff",
        "label": "Merak",
        "nameAr": "المراق",
        "nameTh": "ดาวเมรัค",
        "starFact": "ดาวคู่ชี้ทิศ ภาษาอาหรับแปลว่า 'เอวหรือโคนขา' ของหมีใหญ่"
      },
      {
        "id": "phecda",
        "x": 11.17,
        "y": 12.42,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Phecda"
      },
      {
        "id": "hip_57399",
        "x": 10.34,
        "y": 14.18,
        "mag": 1.32,
        "color": "#e2efff",
        "label": "Taiyangshou"
      },
      {
        "id": "hip_54539",
        "x": 11.3,
        "y": 16.47,
        "mag": 1.51,
        "color": "#e2efff"
      },
      {
        "id": "hip_50372",
        "x": 13.58,
        "y": 18.71,
        "mag": 1.38,
        "color": "#e2efff",
        "label": "Tania Borealis"
      },
      {
        "id": "hip_50801",
        "x": 13.16,
        "y": 18.99,
        "mag": 1.49,
        "color": "#e2efff",
        "label": "Tania Australis"
      },
      {
        "id": "hip_48402",
        "x": 15.81,
        "y": 15.81,
        "mag": 1.08,
        "color": "#e2efff"
      },
      {
        "id": "hip_46853",
        "x": 16.47,
        "y": 16.95,
        "mag": 1.46,
        "color": "#e2efff"
      },
      {
        "id": "hip_44471",
        "x": 17.69,
        "y": 18.99,
        "mag": 1.35,
        "color": "#e2efff",
        "label": "Alkaphrah"
      },
      {
        "id": "hip_44127",
        "x": 17.95,
        "y": 18.74,
        "mag": 1.48,
        "color": "#e2efff",
        "label": "Talitha"
      },
      {
        "id": "hip_48319",
        "x": 16.27,
        "y": 14.22,
        "mag": 1.29,
        "color": "#e2efff"
      },
      {
        "id": "hip_41704",
        "x": 19.5,
        "y": 14.43,
        "mag": 1.41,
        "color": "#e2efff",
        "label": "Muscida"
      },
      {
        "id": "hip_46733",
        "x": 17.28,
        "y": 13.13,
        "mag": 1.33,
        "color": "#e2efff"
      }
    ],
    "lines": [
      [
        "alkaid",
        "mizar"
      ],
      [
        "mizar",
        "alioth"
      ],
      [
        "alioth",
        "megrez"
      ],
      [
        "megrez",
        "dubhe"
      ],
      [
        "dubhe",
        "merak"
      ],
      [
        "merak",
        "phecda"
      ],
      [
        "phecda",
        "megrez"
      ],
      [
        "phecda",
        "hip_57399"
      ],
      [
        "hip_57399",
        "hip_54539"
      ],
      [
        "hip_54539",
        "hip_50372"
      ],
      [
        "hip_54539",
        "hip_50801"
      ],
      [
        "merak",
        "hip_48402"
      ],
      [
        "hip_48402",
        "hip_46853"
      ],
      [
        "hip_46853",
        "hip_44471"
      ],
      [
        "hip_46853",
        "hip_44127"
      ],
      [
        "hip_48402",
        "hip_48319"
      ],
      [
        "hip_48319",
        "hip_41704"
      ],
      [
        "hip_41704",
        "hip_46733"
      ],
      [
        "hip_46733",
        "dubhe"
      ]
    ]
  },
  {
    "name": "Ursa Minor (Polaris)",
    "nameAr": "الدب الأصغر / الجدي",
    "nameTh": "กลุ่มดาวหมีเล็ก (ดาวเหนือ)",
    "isZodiac": false,
    "labelPos": {
      "x": 34.5,
      "y": 6.3
    },
    "fact": "ศูนย์กลางแห่งการหมุนของท้องฟ้าซีกเหนือ มี 'ดาวเหนือ' (Polaris) เป็นหมุดยึดทิศเหนือแม่นยำตลอดกาล ชาวมุสลิมโบราณใช้ดาวเหนือเป็นหลักสำคัญในการหาทิศกิบลัต (ทิศสู่มักกะฮ์)",
    "stars": [
      {
        "id": "polaris",
        "x": 31.54,
        "y": 8.9,
        "mag": 1.9,
        "color": "#ffffff",
        "label": "Polaris (ดาวเหนือ)",
        "nameAr": "نجم الشمال / الجدي",
        "nameTh": "ดาวเหนือ (โพลาริส)",
        "starFact": "ดาวเหนือ หมุดนำร่องที่ไม่มีวันเคลื่อนคล้อย ใช้กำหนดทิศเหนือและพิกัดละติจูดของโลกมานับพันปี"
      },
      {
        "id": "hip_85822",
        "x": 31.89,
        "y": 11.25,
        "mag": 1.13,
        "color": "#e2efff",
        "label": "Yildun"
      },
      {
        "id": "hip_82080",
        "x": 32.82,
        "y": 13.83,
        "mag": 1.17,
        "color": "#e2efff",
        "label": "Circitores"
      },
      {
        "id": "hip_77055",
        "x": 34.96,
        "y": 15.56,
        "mag": 1.15,
        "color": "#e2efff",
        "label": "Akfa Farkadain"
      },
      {
        "id": "hip_79822",
        "x": 34.5,
        "y": 17.16,
        "mag": 0.96,
        "color": "#e2efff",
        "label": "Anwa Farkadain"
      },
      {
        "id": "pherkad",
        "x": 37.33,
        "y": 18.1,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Pherkad",
        "nameAr": "الفرقد"
      },
      {
        "id": "kochab",
        "x": 37.46,
        "y": 16.17,
        "mag": 1.5,
        "color": "#ffd899",
        "label": "Kochab",
        "nameAr": "الكوكب",
        "nameTh": "ดาวโคแชบ",
        "starFact": "ดาวยักษ์สีส้ม ภาษาอาหรับแปลว่า 'ดวงดาว' อดีตเคยเป็นดาวใกล้ขั้วฟ้าเหนือในยุคอียิปต์โบราณ"
      }
    ],
    "lines": [
      [
        "polaris",
        "hip_85822"
      ],
      [
        "hip_85822",
        "hip_82080"
      ],
      [
        "hip_82080",
        "hip_77055"
      ],
      [
        "hip_77055",
        "hip_79822"
      ],
      [
        "hip_79822",
        "pherkad"
      ],
      [
        "pherkad",
        "kochab"
      ],
      [
        "kochab",
        "hip_77055"
      ]
    ]
  },
  {
    "name": "Cassiopeia",
    "nameAr": "ذات الكرسي",
    "nameTh": "กลุ่มดาวค้างคาว (แคสสิโอเปีย)",
    "isZodiac": false,
    "labelPos": {
      "x": 62.5,
      "y": 3.83
    },
    "fact": "กลุ่มดาวรูปตัว W อันโด่งดังบนฟ้าทิศเหนือ ดาวหลัก 5 ดวงเรียงตัวเป็นเอกลักษณ์ อาหรับโบราณเรียกว่า 'ซาต อัล-กุรซีย์' (สตรีบนบัลลังก์)",
    "stars": [
      {
        "id": "segin",
        "x": 69.5,
        "y": 15.57,
        "mag": 1.2,
        "color": "#d8eaff",
        "label": "Segin"
      },
      {
        "id": "ruchbah",
        "x": 66.16,
        "y": 10.74,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Ruchbah",
        "nameAr": "الركبة"
      },
      {
        "id": "gamma_cas",
        "x": 62.23,
        "y": 11.5,
        "mag": 1.5,
        "color": "#b8dcff",
        "label": "Navi"
      },
      {
        "id": "hip_3179",
        "x": 59.47,
        "y": 6.43,
        "mag": 1.72,
        "color": "#e2efff",
        "label": "Shedar"
      },
      {
        "id": "caph",
        "x": 55.5,
        "y": 10.85,
        "mag": 1.4,
        "color": "#f8faff",
        "label": "Caph",
        "nameAr": "الكف الخضيب",
        "nameTh": "ดาวคาฟ",
        "starFact": "ภาษาอาหรับแปลว่า 'ฝ่ามือที่ย้อมสี' สว่างสีขาวแกมเหลือง"
      }
    ],
    "lines": [
      [
        "segin",
        "ruchbah"
      ],
      [
        "ruchbah",
        "gamma_cas"
      ],
      [
        "gamma_cas",
        "hip_3179"
      ],
      [
        "hip_3179",
        "caph"
      ]
    ]
  },
  {
    "name": "Cygnus (Northern Cross)",
    "nameAr": "الدجاجة",
    "nameTh": "กลุ่มดาวหงส์ (กางเขนเหนือ)",
    "isZodiac": false,
    "labelPos": {
      "x": 84.75,
      "y": 7.39
    },
    "fact": "กลุ่มดาวหงส์โบยบินกลางทางช้างเผือก มีดาวเอก เดเนบ (Deneb) ยอดแห่งสามเหลี่ยมฤดูร้อน และดาวคู่สีอัญมณี อัลบิเรโอ (Albireo)",
    "stars": [
      {
        "id": "hip_94779",
        "x": 90.25,
        "y": 9.99,
        "mag": 1.29,
        "color": "#e2efff",
        "label": "Fawaris"
      },
      {
        "id": "hip_95853",
        "x": 89.58,
        "y": 10.82,
        "mag": 1.3,
        "color": "#e2efff"
      },
      {
        "id": "hip_97165",
        "x": 88.76,
        "y": 13.76,
        "mag": 1.55,
        "color": "#e2efff",
        "label": "Fawaris"
      },
      {
        "id": "sadr",
        "x": 86.25,
        "y": 15.68,
        "mag": 1.4,
        "color": "#fff0c0",
        "label": "Sadr",
        "nameAr": "الصدر"
      },
      {
        "id": "deneb",
        "x": 85.16,
        "y": 13.37,
        "mag": 1.8,
        "color": "#ffffff",
        "label": "Deneb",
        "nameAr": "ذنب الدجاجة",
        "nameTh": "ดาวเดเนบ",
        "starFact": "ดาวยักษ์ใหญ่สีขาว สว่างกว่าดวงอาทิตย์เกือบ 200,000 เท่า แปลว่า 'หางของหงส์/ไก่ฟ้า'"
      },
      {
        "id": "hip_102488",
        "x": 84.3,
        "y": 18.04,
        "mag": 1.66,
        "color": "#e2efff",
        "label": "Aljanah"
      },
      {
        "id": "hip_104732",
        "x": 82.0,
        "y": 19.17,
        "mag": 1.45,
        "color": "#e2efff"
      },
      {
        "id": "hip_107310",
        "x": 79.25,
        "y": 19.09,
        "mag": 1.09,
        "color": "#e2efff"
      },
      {
        "id": "hip_98110",
        "x": 88.02,
        "y": 17.98,
        "mag": 1.26,
        "color": "#e2efff"
      },
      {
        "id": "albireo",
        "x": 90.09,
        "y": 21.01,
        "mag": 1.4,
        "color": "#ffa444",
        "label": "Albireo",
        "nameAr": "منقار الدجاجة",
        "nameTh": "ดาวอัลบิเรโอ",
        "starFact": "ดาวคู่ที่สวยงามที่สุดในกล้องโทรทรรศน์ สีทองบุษราคัมเคียงคู่สีฟ้าไพลิน"
      }
    ],
    "lines": [
      [
        "hip_94779",
        "hip_95853"
      ],
      [
        "hip_95853",
        "hip_97165"
      ],
      [
        "hip_97165",
        "sadr"
      ],
      [
        "sadr",
        "deneb"
      ],
      [
        "sadr",
        "hip_102488"
      ],
      [
        "hip_102488",
        "hip_104732"
      ],
      [
        "hip_104732",
        "hip_107310"
      ],
      [
        "sadr",
        "hip_98110"
      ],
      [
        "hip_98110",
        "albireo"
      ]
    ]
  },
  {
    "name": "Pegasus",
    "nameAr": "الفرس الأعظم",
    "nameTh": "กลุ่มดาวม้าบิน (สี่เหลี่ยมเปกาซัส)",
    "isZodiac": false,
    "labelPos": {
      "x": 48.0,
      "y": 19.8
    },
    "fact": "กลุ่มดาวสี่เหลี่ยมม้าบินอันโดดเด่นกลางเวหา อาหรับเรียกว่า 'อัล-ฟะร็อส อัล-อะอ์ซ็อม' (ม้าผู้ยิ่งใหญ่)",
    "stars": [
      {
        "id": "algenib",
        "x": 51.61,
        "y": 29.43,
        "mag": 1.3,
        "color": "#d8eaff",
        "label": "Algenib",
        "nameAr": "الجنب"
      },
      {
        "id": "markab",
        "x": 49.08,
        "y": 26.49,
        "mag": 1.5,
        "color": "#ffffff",
        "label": "Markab",
        "nameAr": "مركب",
        "nameTh": "ดาวมาร์คับ",
        "starFact": "ดาวเอกสีขาวสว่างตรงมุมล่างสี่เหลี่ยมเปกาซัส แปลว่า 'อานม้า'"
      },
      {
        "id": "scheat",
        "x": 47.04,
        "y": 28.76,
        "mag": 1.4,
        "color": "#ffa870",
        "label": "Scheat",
        "nameAr": "الساعد"
      },
      {
        "id": "hip_112158",
        "x": 46.02,
        "y": 28.42,
        "mag": 1.53,
        "color": "#e2efff",
        "label": "Matar"
      },
      {
        "id": "hip_109352",
        "x": 44.39,
        "y": 27.9,
        "mag": 0.85,
        "color": "#e2efff"
      },
      {
        "id": "hip_112748",
        "x": 47.12,
        "y": 27.62,
        "mag": 1.37,
        "color": "#e2efff",
        "label": "Sadalbari"
      },
      {
        "id": "hip_112440",
        "x": 47.15,
        "y": 27.31,
        "mag": 1.24,
        "color": "#e2efff",
        "label": "Sadalnazi"
      },
      {
        "id": "hip_109176",
        "x": 45.46,
        "y": 26.28,
        "mag": 1.29,
        "color": "#e2efff"
      },
      {
        "id": "hip_107354",
        "x": 44.55,
        "y": 25.61,
        "mag": 1.19,
        "color": "#e2efff"
      },
      {
        "id": "hip_112447",
        "x": 48.87,
        "y": 25.24,
        "mag": 1.17,
        "color": "#e2efff",
        "label": "Suudalnujum"
      },
      {
        "id": "hip_112029",
        "x": 48.88,
        "y": 24.79,
        "mag": 1.4,
        "color": "#e2efff",
        "label": "Homam"
      },
      {
        "id": "hip_109427",
        "x": 48.36,
        "y": 22.67,
        "mag": 1.36,
        "color": "#e2efff",
        "label": "Biham"
      },
      {
        "id": "hip_107315",
        "x": 46.74,
        "y": 22.4,
        "mag": 1.68,
        "color": "#e2efff",
        "label": "Enif"
      },
      {
        "id": "alpheratz",
        "x": 48.92,
        "y": 31.6,
        "mag": 1.5,
        "color": "#b8dcff",
        "label": "Alpheratz",
        "nameAr": "سرة الفرس"
      }
    ],
    "lines": [
      [
        "algenib",
        "markab"
      ],
      [
        "scheat",
        "hip_112158"
      ],
      [
        "hip_112158",
        "hip_109352"
      ],
      [
        "scheat",
        "hip_112748"
      ],
      [
        "hip_112748",
        "hip_112440"
      ],
      [
        "hip_112440",
        "hip_109176"
      ],
      [
        "hip_109176",
        "hip_107354"
      ],
      [
        "markab",
        "hip_112447"
      ],
      [
        "hip_112447",
        "hip_112029"
      ],
      [
        "hip_112029",
        "hip_109427"
      ],
      [
        "hip_109427",
        "hip_107315"
      ],
      [
        "alpheratz",
        "scheat"
      ],
      [
        "alpheratz",
        "algenib"
      ],
      [
        "scheat",
        "markab"
      ]
    ]
  },
  {
    "name": "Aquila",
    "nameAr": "العقاب",
    "nameTh": "กลุ่มดาวนกอินทรี",
    "isZodiac": false,
    "labelPos": {
      "x": 86.25,
      "y": 24.79
    },
    "fact": "กลุ่มดาวนกอินทรี มีดาวเอก อัลแทร์ (Altair) ดาวสีขาวเจิดจ้า หนึ่งในสามดาวฤดูร้อน อาหรับเรียกว่า 'อัล-นัสร์ อัล-ฏออิร' (นกอินทรีผู้โผบิน)",
    "stars": [
      {
        "id": "alshain",
        "x": 83.9,
        "y": 31.31,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Alshain"
      },
      {
        "id": "altair",
        "x": 84.34,
        "y": 30.32,
        "mag": 1.8,
        "color": "#e8f4ff",
        "label": "Altair",
        "nameAr": "النسر الطائر",
        "nameTh": "ดาวอัลแทร์",
        "starFact": "ดาวฤกษ์สว่างสีขาว อยู่ห่างจากโลกเพียง 16.7 ปีแสง หมุนรอบตัวเองเร็วมาก"
      },
      {
        "id": "hip_97278",
        "x": 84.79,
        "y": 29.61,
        "mag": 1.59,
        "color": "#e2efff",
        "label": "Tarazed"
      },
      {
        "id": "hip_95501",
        "x": 87.57,
        "y": 32.25,
        "mag": 1.41,
        "color": "#e2efff",
        "label": "Almizan"
      },
      {
        "id": "tarazed",
        "x": 84.47,
        "y": 33.36,
        "mag": 1.3,
        "color": "#ffe8b0",
        "label": "Tarazed",
        "nameAr": "شاهين"
      },
      {
        "id": "hip_99473",
        "x": 82.25,
        "y": 34.3,
        "mag": 1.44,
        "color": "#e2efff"
      },
      {
        "id": "hip_93747",
        "x": 89.35,
        "y": 27.93,
        "mag": 1.51,
        "color": "#e2efff",
        "label": "Okab"
      },
      {
        "id": "hip_93244",
        "x": 89.95,
        "y": 27.39,
        "mag": 1.22,
        "color": "#e2efff",
        "label": "Deneb al Okab Borealis"
      },
      {
        "id": "hip_93805",
        "x": 90.25,
        "y": 35.11,
        "mag": 1.39,
        "color": "#e2efff",
        "label": "Al Thalimain Prior"
      }
    ],
    "lines": [
      [
        "alshain",
        "altair"
      ],
      [
        "altair",
        "hip_97278"
      ],
      [
        "altair",
        "hip_95501"
      ],
      [
        "hip_95501",
        "tarazed"
      ],
      [
        "hip_99473",
        "tarazed"
      ],
      [
        "hip_95501",
        "hip_93747"
      ],
      [
        "hip_93747",
        "hip_93244"
      ],
      [
        "hip_95501",
        "hip_93805"
      ]
    ]
  },
  {
    "name": "Taurus",
    "nameAr": "الثور",
    "nameTh": "กลุ่มดาววัว",
    "isZodiac": true,
    "labelPos": {
      "x": 21.25,
      "y": 24.26
    },
    "fact": "ราศีพฤษภ มีดาวดวงตาวัวสีส้มแดง อัลเดบารัน (Aldebaran) และ กระจุกดาวลูกไก่ (Pleiades/Thurayya) กวีอาหรับโบราณยกย่องให้เป็นกลุ่มดาวที่งดงามที่สุด",
    "stars": [
      {
        "id": "elnath",
        "x": 19.23,
        "y": 26.86,
        "mag": 1.4,
        "color": "#d8eaff",
        "label": "Elnath",
        "nameAr": "النطح",
        "nameTh": "ดาวเอลแนธ",
        "starFact": "ปลายเขาเหนือของวัว ภาษาอาหรับแปลว่า 'การขวิด'"
      },
      {
        "id": "hip_21881",
        "x": 21.25,
        "y": 30.12,
        "mag": 1.15,
        "color": "#e2efff"
      },
      {
        "id": "hip_20889",
        "x": 21.7,
        "y": 31.7,
        "mag": 1.36,
        "color": "#e2efff",
        "label": "Ain"
      },
      {
        "id": "aldebaran",
        "x": 20.94,
        "y": 32.35,
        "mag": 1.9,
        "color": "#ffa455",
        "label": "Aldebaran",
        "nameAr": "الدبران",
        "nameTh": "ดาวอัลเดบารัน",
        "starFact": "ดวงตาสีส้มแดงของวัว ภาษาอาหรับแปลว่า 'ผู้ติดตาม' เพราะมันขึ้นตามหลังกระจุกดาวลูกไก่เสมอ"
      },
      {
        "id": "tianguan",
        "x": 17.47,
        "y": 28.85,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Tianguan"
      },
      {
        "id": "hip_20205",
        "x": 21.9,
        "y": 33.07,
        "mag": 1.33,
        "color": "#e2efff",
        "label": "Prima Hyadum"
      },
      {
        "id": "hip_20455",
        "x": 21.89,
        "y": 32.37,
        "mag": 1.29,
        "color": "#e2efff",
        "label": "Secunda Hyadum"
      },
      {
        "id": "hip_18724",
        "x": 22.85,
        "y": 34.57,
        "mag": 1.4,
        "color": "#e2efff"
      },
      {
        "id": "hip_15900",
        "x": 25.03,
        "y": 36.64,
        "mag": 1.34,
        "color": "#e2efff"
      },
      {
        "id": "hip_20894",
        "x": 21.35,
        "y": 32.75,
        "mag": 1.4,
        "color": "#e2efff",
        "label": "Chamukuy"
      },
      {
        "id": "hip_20648",
        "x": 21.77,
        "y": 32.18,
        "mag": 1.15,
        "color": "#e2efff"
      },
      {
        "id": "hip_17847",
        "x": 24.69,
        "y": 31.1,
        "mag": 1.34,
        "color": "#e2efff",
        "label": "Atlas"
      }
    ],
    "lines": [
      [
        "elnath",
        "hip_21881"
      ],
      [
        "hip_21881",
        "hip_20889"
      ],
      [
        "aldebaran",
        "tianguan"
      ],
      [
        "hip_20205",
        "hip_20455"
      ],
      [
        "hip_20205",
        "hip_18724"
      ],
      [
        "hip_18724",
        "hip_15900"
      ],
      [
        "aldebaran",
        "hip_20889"
      ],
      [
        "aldebaran",
        "hip_20894"
      ],
      [
        "hip_20894",
        "hip_20205"
      ],
      [
        "hip_20889",
        "hip_20648"
      ],
      [
        "hip_20648",
        "hip_20455"
      ],
      [
        "hip_20455",
        "hip_17847"
      ]
    ]
  },
  {
    "name": "Gemini",
    "nameAr": "التوأمان",
    "nameTh": "กลุ่มดาวคนคู่",
    "isZodiac": true,
    "labelPos": {
      "x": 68.0,
      "y": 24.11
    },
    "fact": "ราศีเมถุน สถิต ณ จุดสูงสุดทางเหนือของสุริยวิถี มีดาวคู่แฝดสว่างเด่นคือ พอลลักซ์ (Pollux) ดาวยักษ์สีส้ม และ คาสเตอร์ (Castor) ระบบดาว 6 ดวง",
    "stars": [
      {
        "id": "alhena",
        "x": 68.66,
        "y": 37.17,
        "mag": 1.4,
        "color": "#d8e8ff",
        "label": "Alhena",
        "nameAr": "الهنعة",
        "nameTh": "ดาวอัลเฮนา",
        "starFact": "ดาวเอกสีขาวสว่างที่เท้าของคนคู่ ชื่ออาหรับแปลว่า 'รอยประทับตรา'"
      },
      {
        "id": "hip_34088",
        "x": 66.45,
        "y": 34.01,
        "mag": 1.23,
        "color": "#e2efff",
        "label": "Mekbuda"
      },
      {
        "id": "wasat",
        "x": 65.01,
        "y": 32.64,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Wasat"
      },
      {
        "id": "hip_35350",
        "x": 64.37,
        "y": 35.59,
        "mag": 1.35,
        "color": "#e2efff"
      },
      {
        "id": "alzirr",
        "x": 67.37,
        "y": 38.79,
        "mag": 1.1,
        "color": "#e2efff",
        "label": "Alzirr"
      },
      {
        "id": "hip_36962",
        "x": 64.22,
        "y": 29.35,
        "mag": 1.21,
        "color": "#e2efff"
      },
      {
        "id": "hip_37740",
        "x": 62.92,
        "y": 30.28,
        "mag": 1.35,
        "color": "#e2efff"
      },
      {
        "id": "pollux",
        "x": 63.48,
        "y": 28.3,
        "mag": 1.8,
        "color": "#ffe2a0",
        "label": "Pollux",
        "nameAr": "رأس التوأم المؤخر",
        "nameTh": "ดาวพอลลักซ์",
        "starFact": "ดาวยักษ์สีส้มที่สว่างที่สุดในราศีเมถุน มีดาวเคราะห์นอกระบบสุริยะโคจรรอบ"
      },
      {
        "id": "hip_36046",
        "x": 65.38,
        "y": 29.32,
        "mag": 1.29,
        "color": "#e2efff",
        "label": "Propus"
      },
      {
        "id": "hip_34693",
        "x": 67.2,
        "y": 28.59,
        "mag": 1.12,
        "color": "#e2efff"
      },
      {
        "id": "castor",
        "x": 65.21,
        "y": 26.71,
        "mag": 1.6,
        "color": "#e0efff",
        "label": "Castor",
        "nameAr": "رأس التوأم المقدم",
        "nameTh": "ดาวคาสเตอร์",
        "starFact": "ระบบดาว 6 ดวงอันน่าทึ่งในกล้องโทรทรรศน์ ศีรษะคนคู่ฝั่งหน้า"
      },
      {
        "id": "hip_33018",
        "x": 69.51,
        "y": 27.19,
        "mag": 1.34,
        "color": "#e2efff"
      },
      {
        "id": "mebsuta",
        "x": 69.15,
        "y": 32.3,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Mebsuta"
      },
      {
        "id": "hip_30883",
        "x": 70.07,
        "y": 35.41,
        "mag": 1.19,
        "color": "#e2efff",
        "label": "Nucatai"
      },
      {
        "id": "hip_30343",
        "x": 70.99,
        "y": 34.35,
        "mag": 1.55,
        "color": "#e2efff",
        "label": "Tejat"
      },
      {
        "id": "hip_29655",
        "x": 71.84,
        "y": 34.59,
        "mag": 1.42,
        "color": "#e2efff",
        "label": "Propus"
      },
      {
        "id": "hip_28734",
        "x": 73.08,
        "y": 34.46,
        "mag": 1.19,
        "color": "#e2efff",
        "label": "Propus"
      }
    ],
    "lines": [
      [
        "alhena",
        "hip_34088"
      ],
      [
        "hip_34088",
        "wasat"
      ],
      [
        "wasat",
        "hip_35350"
      ],
      [
        "hip_35350",
        "alzirr"
      ],
      [
        "wasat",
        "hip_36962"
      ],
      [
        "hip_36962",
        "hip_37740"
      ],
      [
        "hip_36962",
        "pollux"
      ],
      [
        "hip_36962",
        "hip_36046"
      ],
      [
        "hip_36046",
        "hip_34693"
      ],
      [
        "hip_34693",
        "castor"
      ],
      [
        "hip_34693",
        "hip_33018"
      ],
      [
        "hip_34693",
        "mebsuta"
      ],
      [
        "mebsuta",
        "hip_30883"
      ],
      [
        "mebsuta",
        "hip_30343"
      ],
      [
        "hip_30343",
        "hip_29655"
      ],
      [
        "hip_29655",
        "hip_28734"
      ]
    ]
  },
  {
    "name": "Orion",
    "nameAr": "الجوزاء / الجبار",
    "nameTh": "กลุ่มดาวนายพราน",
    "isZodiac": false,
    "labelPos": {
      "x": 9.25,
      "y": 40.28
    },
    "fact": "ราชาแห่งกลุ่มดาวบนท้องฟ้า มีดาวยักษ์แดงเบเทลจุส (Betelgeuse) ดาวยักษ์ฟ้าไรเจล (Rigel) และเข็มขัดนายพรานสามดวง (ดาวไถ) ชื่ออาหรับคือ 'อัล-เญาซาอ์'",
    "stars": [
      {
        "id": "alnitak",
        "x": 10.97,
        "y": 54.92,
        "mag": 1.2,
        "color": "#e0efff",
        "label": "Alnitak"
      },
      {
        "id": "alnilam",
        "x": 11.36,
        "y": 54.14,
        "mag": 1.2,
        "color": "#e0efff",
        "label": "Alnilam"
      },
      {
        "id": "mintaka",
        "x": 11.66,
        "y": 53.29,
        "mag": 1.2,
        "color": "#e0efff",
        "label": "Mintaka"
      },
      {
        "id": "hip_28691",
        "x": 3.0,
        "y": 43.86,
        "mag": 0.91,
        "color": "#e2efff"
      },
      {
        "id": "hip_29426",
        "x": 3.0,
        "y": 47.78,
        "mag": 1.1,
        "color": "#e2efff"
      },
      {
        "id": "hip_29038",
        "x": 3.23,
        "y": 47.14,
        "mag": 1.11,
        "color": "#e2efff"
      },
      {
        "id": "hip_27913",
        "x": 3.45,
        "y": 42.88,
        "mag": 1.12,
        "color": "#e2efff"
      },
      {
        "id": "hip_28614",
        "x": 5.22,
        "y": 49.8,
        "mag": 1.2,
        "color": "#e2efff"
      },
      {
        "id": "betelgeuse",
        "x": 6.72,
        "y": 50.58,
        "mag": 1.7,
        "color": "#ffaa70",
        "label": "Betelgeuse",
        "nameAr": "إبط الجوزاء",
        "nameTh": "ดาวเบเทลจุส",
        "starFact": "ดาวยักษ์ใหญ่สีแดง (Red Supergiant) ขนาดใหญ่กว่าดวงอาทิตย์ 700 เท่า อยู่ในช่วงท้ายของวิวัฒนาการ"
      },
      {
        "id": "saiph",
        "x": 12.14,
        "y": 60.12,
        "mag": 1.2,
        "color": "#d8e8ff",
        "label": "Saiph"
      },
      {
        "id": "rigel",
        "x": 16.05,
        "y": 56.64,
        "mag": 1.7,
        "color": "#c4e0ff",
        "label": "Rigel",
        "nameAr": "رجل الجبار",
        "nameTh": "ดาวไรเจล",
        "starFact": "ดาวยักษ์ใหญ่สีฟ้า สว่างกว่าดวงอาทิตย์ 120,000 เท่า ชื่อภาษาอาหรับแปลว่า 'เท้าซ้ายของผู้กล้า'"
      },
      {
        "id": "bellatrix",
        "x": 10.8,
        "y": 48.94,
        "mag": 1.3,
        "color": "#d0e4ff",
        "label": "Bellatrix",
        "nameAr": "الناجد",
        "nameTh": "ดาวเบลลาทริกซ์",
        "starFact": "ดาวยักษ์สีฟ้าบริเวณไหล่ขวาของนายพราน อาหรับเรียกว่า 'อัล-นาญิด' (ผู้พิชิต)"
      },
      {
        "id": "meissa",
        "x": 8.61,
        "y": 47.63,
        "mag": 1.1,
        "color": "#ffffff",
        "label": "Meissa"
      },
      {
        "id": "hip_22449",
        "x": 15.1,
        "y": 45.84,
        "mag": 1.46,
        "color": "#e2efff",
        "label": "Tabit"
      },
      {
        "id": "hip_22549",
        "x": 15.3,
        "y": 46.73,
        "mag": 1.32,
        "color": "#e2efff"
      },
      {
        "id": "hip_22730",
        "x": 15.86,
        "y": 48.69,
        "mag": 0.86,
        "color": "#e2efff"
      },
      {
        "id": "hip_23123",
        "x": 15.41,
        "y": 49.56,
        "mag": 1.1,
        "color": "#e2efff"
      },
      {
        "id": "hip_22509",
        "x": 14.48,
        "y": 44.78,
        "mag": 1.13,
        "color": "#e2efff",
        "label": "Al Taj"
      },
      {
        "id": "hip_22845",
        "x": 13.59,
        "y": 44.4,
        "mag": 1.05,
        "color": "#e2efff"
      }
    ],
    "lines": [
      [
        "alnitak",
        "alnilam"
      ],
      [
        "alnilam",
        "mintaka"
      ],
      [
        "hip_28691",
        "hip_29426"
      ],
      [
        "hip_29426",
        "hip_29038"
      ],
      [
        "hip_29038",
        "hip_27913"
      ],
      [
        "hip_29426",
        "hip_28614"
      ],
      [
        "hip_28614",
        "betelgeuse"
      ],
      [
        "betelgeuse",
        "alnitak"
      ],
      [
        "alnitak",
        "saiph"
      ],
      [
        "saiph",
        "rigel"
      ],
      [
        "rigel",
        "mintaka"
      ],
      [
        "mintaka",
        "bellatrix"
      ],
      [
        "bellatrix",
        "meissa"
      ],
      [
        "meissa",
        "betelgeuse"
      ],
      [
        "bellatrix",
        "hip_22449"
      ],
      [
        "hip_22449",
        "hip_22549"
      ],
      [
        "hip_22549",
        "hip_22730"
      ],
      [
        "hip_22730",
        "hip_23123"
      ],
      [
        "hip_22449",
        "hip_22509"
      ],
      [
        "hip_22509",
        "hip_22845"
      ],
      [
        "hip_29038",
        "hip_28614"
      ]
    ]
  },
  {
    "name": "Canis Major (Sirius)",
    "nameAr": "الكلب الأكبر / الشعرى اليمانية",
    "nameTh": "กลุ่มดาวสุนัขใหญ่ (ดาวซิริอุส)",
    "isZodiac": false,
    "labelPos": {
      "x": 23.5,
      "y": 48.0
    },
    "fact": "มี 'ดาวซิริอุส' ดาวฤกษ์ที่สว่างที่สุดบนท้องฟ้ายามราตรี เป็นดาวดวงเดียวที่พระองค์อัลลอฮ์ทรงระบุพระนามไว้ในอัลกุรอาน (สูเราะฮ์อันนัจญม์ 53:49: 'และแท้จริง พระองค์ทรงเป็นพระเจ้าแห่งดาวซิริอุส')",
    "stars": [
      {
        "id": "hip_33160",
        "x": 25.95,
        "y": 50.6,
        "mag": 1.21,
        "color": "#e2efff"
      },
      {
        "id": "hip_34045",
        "x": 23.8,
        "y": 52.35,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Muliphein"
      },
      {
        "id": "hip_33347",
        "x": 24.51,
        "y": 53.77,
        "mag": 1.13,
        "color": "#e2efff"
      },
      {
        "id": "sirius",
        "x": 26.07,
        "y": 54.27,
        "mag": 2.2,
        "color": "#d4f0ff",
        "label": "Sirius (ดาวซิริอุส)",
        "nameAr": "الشعرى اليمانية",
        "nameTh": "ดาวซิริอุส (โจร / ประกายพรึกกลางคืน)",
        "starFact": "ดาวฤกษ์ที่สว่างที่สุดบนฟากฟ้า ห่างจากโลก 8.6 ปีแสง ถูกระบุในอัลกุรอาน สูเราะฮ์อันนัจญม์ อายะฮ์ที่ 49"
      },
      {
        "id": "hip_33977",
        "x": 22.09,
        "y": 57.71,
        "mag": 1.5,
        "color": "#e2efff",
        "label": "Al Zara"
      },
      {
        "id": "wezen",
        "x": 20.85,
        "y": 59.06,
        "mag": 1.4,
        "color": "#ffe8b0",
        "label": "Wezen",
        "nameAr": "الوزن"
      },
      {
        "id": "hip_35037",
        "x": 19.95,
        "y": 58.95,
        "mag": 1.23,
        "color": "#e2efff"
      },
      {
        "id": "aludra",
        "x": 18.25,
        "y": 60.12,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Aludra"
      },
      {
        "id": "adhara",
        "x": 21.5,
        "y": 61.28,
        "mag": 1.5,
        "color": "#c8e4ff",
        "label": "Adhara",
        "nameAr": "العذارى"
      },
      {
        "id": "hip_33856",
        "x": 21.35,
        "y": 60.43,
        "mag": 1.37,
        "color": "#e2efff",
        "label": "Unurgunite"
      },
      {
        "id": "hip_33152",
        "x": 23.15,
        "y": 58.47,
        "mag": 1.26,
        "color": "#e2efff",
        "label": "Udra"
      },
      {
        "id": "hip_31592",
        "x": 26.57,
        "y": 56.46,
        "mag": 1.24,
        "color": "#e2efff"
      },
      {
        "id": "hip_31416",
        "x": 25.86,
        "y": 58.92,
        "mag": 1.08,
        "color": "#e2efff"
      },
      {
        "id": "mirzam",
        "x": 28.75,
        "y": 56.61,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Mirzam",
        "nameAr": "المرزم"
      },
      {
        "id": "hip_30122",
        "x": 25.87,
        "y": 64.4,
        "mag": 1.5,
        "color": "#e2efff",
        "label": "Furud"
      }
    ],
    "lines": [
      [
        "hip_33160",
        "hip_34045"
      ],
      [
        "hip_34045",
        "hip_33347"
      ],
      [
        "hip_33347",
        "sirius"
      ],
      [
        "sirius",
        "hip_33977"
      ],
      [
        "hip_33977",
        "wezen"
      ],
      [
        "wezen",
        "hip_35037"
      ],
      [
        "hip_35037",
        "aludra"
      ],
      [
        "adhara",
        "hip_33856"
      ],
      [
        "hip_33856",
        "wezen"
      ],
      [
        "hip_33856",
        "hip_33152"
      ],
      [
        "hip_33152",
        "hip_31592"
      ],
      [
        "hip_31592",
        "hip_31416"
      ],
      [
        "sirius",
        "mirzam"
      ],
      [
        "hip_31592",
        "sirius"
      ],
      [
        "hip_30122",
        "adhara"
      ],
      [
        "hip_33347",
        "hip_33160"
      ]
    ]
  },
  {
    "name": "Leo",
    "nameAr": "الأسد",
    "nameTh": "กลุ่มดาวสิงโต",
    "isZodiac": true,
    "labelPos": {
      "x": 48.5,
      "y": 40.9
    },
    "fact": "ราศีสิงห์อันสง่างาม มีดาวเอกสีน้ำเงินขาว เรกูลัส (Regulus) หรือ 'ก็อลบ์ อัล-อะซัด' (หัวใจแห่งสิงโต) และแนวเคียวโค้งแผงคอสิงโต",
    "stars": [
      {
        "id": "denebola",
        "x": 44.37,
        "y": 55.0,
        "mag": 1.5,
        "color": "#e2eeff",
        "label": "Denebola",
        "nameAr": "ذنب الأسد",
        "nameTh": "ดาวเดเนโบลา",
        "starFact": "ดาวหางสิงห์ ภาษาอาหรับแปลว่า 'หางของสิงโต'"
      },
      {
        "id": "chertan",
        "x": 46.95,
        "y": 52.17,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Chertan"
      },
      {
        "id": "regulus",
        "x": 52.63,
        "y": 48.19,
        "mag": 1.9,
        "color": "#b8dcff",
        "label": "Regulus",
        "nameAr": "قلب الأسد",
        "nameTh": "ดาวเรกูลัส (หัวใจสิงห์)",
        "starFact": "ดาวฤกษ์ที่สว่างที่สุดในราศีสิงห์ ชื่ออาหรับคือ ก็อลบ์ อัล-อะซัด หมุนรอบตัวเองเร็วมากจนแบนออกด้านข้าง"
      },
      {
        "id": "hip_49583",
        "x": 51.44,
        "y": 46.91,
        "mag": 1.38,
        "color": "#e2efff",
        "label": "Al Jabhah"
      },
      {
        "id": "algieba",
        "x": 49.77,
        "y": 47.08,
        "mag": 1.4,
        "color": "#ffd080",
        "label": "Algieba",
        "nameAr": "الجبهة",
        "nameTh": "ดาวอัลจีบา",
        "starFact": "ดาวคู่สีทองอร่ามตรงแผงคอสิงโต ชื่ออาหรับแปลว่า 'หน้าผาก'"
      },
      {
        "id": "zosma",
        "x": 45.74,
        "y": 50.75,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Zosma",
        "nameAr": "الزورة"
      },
      {
        "id": "hip_50335",
        "x": 49.06,
        "y": 45.93,
        "mag": 1.39,
        "color": "#e2efff",
        "label": "Adhafera"
      },
      {
        "id": "rasalas",
        "x": 49.93,
        "y": 43.5,
        "mag": 1.1,
        "color": "#e2efff",
        "label": "Rasalas"
      },
      {
        "id": "hip_47908",
        "x": 51.0,
        "y": 43.52,
        "mag": 1.52,
        "color": "#e2efff",
        "label": "Algenubi"
      }
    ],
    "lines": [
      [
        "denebola",
        "chertan"
      ],
      [
        "chertan",
        "regulus"
      ],
      [
        "regulus",
        "hip_49583"
      ],
      [
        "hip_49583",
        "algieba"
      ],
      [
        "algieba",
        "zosma"
      ],
      [
        "zosma",
        "denebola"
      ],
      [
        "algieba",
        "hip_50335"
      ],
      [
        "hip_50335",
        "rasalas"
      ],
      [
        "rasalas",
        "hip_47908"
      ],
      [
        "zosma",
        "chertan"
      ]
    ]
  },
  {
    "name": "Virgo",
    "nameAr": "العذراء",
    "nameTh": "กลุ่มดาวหญิงสาว",
    "isZodiac": true,
    "labelPos": {
      "x": 46.5,
      "y": 61.65
    },
    "fact": "ราศีกันย์ กลุ่มดาวจักรราศีที่ใหญ่ที่สุด มีดาวเอกสีฟ้าขาวเพชร สปิกา (Spica) สื่อถึงรวงข้าวแห่งความอุดมสมบูรณ์ อาหรับเรียกว่า อัส-ซิมาก อัล-อะอ์ซัล",
    "stars": [
      {
        "id": "hip_57380",
        "x": 51.36,
        "y": 64.25,
        "mag": 1.22,
        "color": "#e2efff"
      },
      {
        "id": "hip_60030",
        "x": 50.57,
        "y": 67.93,
        "mag": 0.85,
        "color": "#e2efff"
      },
      {
        "id": "porrima",
        "x": 49.34,
        "y": 69.14,
        "mag": 1.4,
        "color": "#fff8e7",
        "label": "Porrima",
        "nameAr": "بوريما",
        "nameTh": "ดาวพอร์ริมา",
        "starFact": "ดาวคู่แฝดสีขาวนวล หมุนรอบกันรอบละ 169 ปี"
      },
      {
        "id": "spica",
        "x": 48.46,
        "y": 73.59,
        "mag": 2,
        "color": "#a8d4ff",
        "label": "Spica",
        "nameAr": "السماك الأعزل",
        "nameTh": "ดาวรวงข้าว (สปิกา)",
        "starFact": "ดาวฤกษ์สีฟ้าขาวเจิดจ้าที่สุดในราศีกันย์ ส่องสว่างกว่าดวงอาทิตย์ 12,000 เท่า"
      },
      {
        "id": "hip_69427",
        "x": 45.68,
        "y": 75.52,
        "mag": 1.18,
        "color": "#e2efff",
        "label": "Kang"
      },
      {
        "id": "hip_69701",
        "x": 44.79,
        "y": 74.5,
        "mag": 1.21,
        "color": "#e2efff",
        "label": "Syrma"
      },
      {
        "id": "hip_71957",
        "x": 43.13,
        "y": 75.75,
        "mag": 1.27,
        "color": "#e2efff",
        "label": "Rijl al Awwa"
      },
      {
        "id": "heze",
        "x": 46.25,
        "y": 71.21,
        "mag": 1.2,
        "color": "#e2efff",
        "label": "Heze"
      },
      {
        "id": "hip_68520",
        "x": 44.39,
        "y": 71.83,
        "mag": 1.17,
        "color": "#e2efff"
      },
      {
        "id": "hip_72220",
        "x": 41.64,
        "y": 73.8,
        "mag": 1.31,
        "color": "#e2efff"
      },
      {
        "id": "hip_63090",
        "x": 47.79,
        "y": 68.47,
        "mag": 1.4,
        "color": "#e2efff",
        "label": "Minelauva"
      },
      {
        "id": "vindemiatrix",
        "x": 46.2,
        "y": 66.73,
        "mag": 1.3,
        "color": "#ffe8b0",
        "label": "Vindemiatrix"
      }
    ],
    "lines": [
      [
        "hip_57380",
        "hip_60030"
      ],
      [
        "hip_60030",
        "porrima"
      ],
      [
        "porrima",
        "spica"
      ],
      [
        "spica",
        "hip_69427"
      ],
      [
        "hip_69427",
        "hip_69701"
      ],
      [
        "hip_69701",
        "hip_71957"
      ],
      [
        "spica",
        "heze"
      ],
      [
        "heze",
        "hip_68520"
      ],
      [
        "hip_68520",
        "hip_72220"
      ],
      [
        "heze",
        "hip_63090"
      ],
      [
        "hip_63090",
        "vindemiatrix"
      ],
      [
        "hip_63090",
        "porrima"
      ]
    ]
  },
  {
    "name": "Sagittarius (The Teapot)",
    "nameAr": "الرامي / القوس",
    "nameTh": "กลุ่มดาวคนยิงธนู (กาน้ำชา)",
    "isZodiac": true,
    "labelPos": {
      "x": 69.75,
      "y": 47.01
    },
    "fact": "ราศีธนู รูปทรงกาน้ำชาชี้ตรงสู่ใจกลางดาราจักรทางช้างเผือก (Galactic Center) ที่มีหลุมดำมวลยิ่งยวด ซาจิททาเรียส เอ*",
    "stars": [
      {
        "id": "kaus_med",
        "x": 71.95,
        "y": 52.67,
        "mag": 1.3,
        "color": "#ffd8a0",
        "label": "Kaus Media",
        "nameAr": "قوس وسط"
      },
      {
        "id": "kaus_bor",
        "x": 71.05,
        "y": 51.45,
        "mag": 1.3,
        "color": "#ffe8b0",
        "label": "Kaus Borealis",
        "nameAr": "قوس شمالي"
      },
      {
        "id": "hip_89642",
        "x": 72.85,
        "y": 54.82,
        "mag": 1.48,
        "color": "#e2efff",
        "label": "Hamalwarid"
      },
      {
        "id": "kaus_aust",
        "x": 72.22,
        "y": 54.21,
        "mag": 1.6,
        "color": "#b8dcff",
        "label": "Kaus Australis",
        "nameAr": "قوس جنوبي",
        "nameTh": "ดาวเกาส์ ออสเตรลิส",
        "starFact": "ดาวที่สว่างที่สุดในกลุ่มดาวธนู สถิตส่วนคันธนูด้านล่าง สว่างสีฟ้าขาว"
      },
      {
        "id": "alnasl",
        "x": 72.95,
        "y": 52.48,
        "mag": 1.2,
        "color": "#ffa870",
        "label": "Alnasl",
        "nameAr": "النصل"
      },
      {
        "id": "hip_87072",
        "x": 73.91,
        "y": 51.19,
        "mag": 1.08,
        "color": "#e2efff"
      },
      {
        "id": "ascella",
        "x": 69.46,
        "y": 53.88,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Ascella"
      },
      {
        "id": "hip_92041",
        "x": 70.12,
        "y": 52.46,
        "mag": 1.46,
        "color": "#e2efff",
        "label": "Namalsadirah"
      },
      {
        "id": "hip_89341",
        "x": 71.53,
        "y": 49.61,
        "mag": 1.27,
        "color": "#e2efff",
        "label": "Polis"
      },
      {
        "id": "hip_93864",
        "x": 68.92,
        "y": 53.35,
        "mag": 1.42,
        "color": "#e2efff"
      },
      {
        "id": "nunki",
        "x": 69.45,
        "y": 52.55,
        "mag": 1.5,
        "color": "#c8e4ff",
        "label": "Nunki",
        "nameAr": "نونكي",
        "nameTh": "ดาวนุนกิ",
        "starFact": "หนึ่งในดาวฤกษ์ที่มีชื่อโบราณที่สุดในโลกยุคเมโสโปเตเมีย สว่างสีน้ำเงินตรงหูกาน้ำชา"
      },
      {
        "id": "hip_93085",
        "x": 68.65,
        "y": 51.0,
        "mag": 1.36,
        "color": "#e2efff"
      },
      {
        "id": "hip_93683",
        "x": 68.29,
        "y": 51.44,
        "mag": 1.3,
        "color": "#e2efff",
        "label": "Manubrij"
      },
      {
        "id": "hip_94820",
        "x": 67.07,
        "y": 51.02,
        "mag": 0.98,
        "color": "#e2efff"
      },
      {
        "id": "hip_95168",
        "x": 66.65,
        "y": 50.82,
        "mag": 1.25,
        "color": "#e2efff"
      },
      {
        "id": "hip_96406",
        "x": 66.74,
        "y": 53.49,
        "mag": 0.85,
        "color": "#e2efff"
      },
      {
        "id": "hip_98688",
        "x": 65.59,
        "y": 55.48,
        "mag": 1.11,
        "color": "#e2efff",
        "label": "Terebellum"
      },
      {
        "id": "hip_98412",
        "x": 67.02,
        "y": 57.59,
        "mag": 1.13,
        "color": "#e2efff"
      },
      {
        "id": "hip_98032",
        "x": 68.36,
        "y": 59.39,
        "mag": 1.2,
        "color": "#e2efff"
      },
      {
        "id": "hip_95347",
        "x": 69.74,
        "y": 57.87,
        "mag": 1.24,
        "color": "#e2efff",
        "label": "Rukbat"
      },
      {
        "id": "hip_95294",
        "x": 70.38,
        "y": 59.17,
        "mag": 1.15,
        "color": "#e2efff",
        "label": "Arkab Posterior"
      }
    ],
    "lines": [
      [
        "kaus_med",
        "kaus_bor"
      ],
      [
        "hip_89642",
        "kaus_aust"
      ],
      [
        "kaus_aust",
        "alnasl"
      ],
      [
        "alnasl",
        "hip_87072"
      ],
      [
        "alnasl",
        "kaus_med"
      ],
      [
        "kaus_med",
        "kaus_aust"
      ],
      [
        "kaus_aust",
        "ascella"
      ],
      [
        "ascella",
        "hip_92041"
      ],
      [
        "hip_92041",
        "kaus_med"
      ],
      [
        "hip_92041",
        "kaus_bor"
      ],
      [
        "kaus_bor",
        "hip_89341"
      ],
      [
        "ascella",
        "hip_93864"
      ],
      [
        "hip_93864",
        "nunki"
      ],
      [
        "nunki",
        "hip_92041"
      ],
      [
        "nunki",
        "hip_93085"
      ],
      [
        "hip_93085",
        "hip_93683"
      ],
      [
        "hip_93683",
        "hip_94820"
      ],
      [
        "hip_94820",
        "hip_95168"
      ],
      [
        "hip_93864",
        "hip_96406"
      ],
      [
        "hip_96406",
        "hip_98688"
      ],
      [
        "hip_98688",
        "hip_98412"
      ],
      [
        "hip_98412",
        "hip_98032"
      ],
      [
        "hip_98032",
        "hip_95347"
      ],
      [
        "hip_98032",
        "hip_95294"
      ]
    ]
  },
  {
    "name": "Scorpius",
    "nameAr": "العقرب",
    "nameTh": "กลุ่มดาวแมงป่อง",
    "isZodiac": true,
    "labelPos": {
      "x": 88.75,
      "y": 46.92
    },
    "fact": "ราศีพิจิก หนึ่งในกลุ่มดาวที่ทรงพลังและเด่นชัดที่สุด มีดาวเอกสีแดงเพลิง แอนทาเรส (Antares) 'หัวใจแห่งแมงป่อง' และแนวดวงดาวโค้งเป็นหางและเหล็กใน",
    "stars": [
      {
        "id": "shaula",
        "x": 83.67,
        "y": 60.57,
        "mag": 1.6,
        "color": "#b0d8ff",
        "label": "Shaula",
        "nameAr": "الشولة",
        "nameTh": "ดาวเชาลา (เหล็กใน)",
        "starFact": "ปลายเหล็กในแมงป่อง ภาษาอาหรับแปลว่า 'การยกชูหาง'"
      },
      {
        "id": "hip_86670",
        "x": 82.79,
        "y": 61.95,
        "mag": 1.68,
        "color": "#e2efff",
        "label": "Mula"
      },
      {
        "id": "hip_87073",
        "x": 82.31,
        "y": 62.75,
        "mag": 1.51,
        "color": "#e2efff",
        "label": "Girtab"
      },
      {
        "id": "sargas",
        "x": 83.63,
        "y": 64.47,
        "mag": 1.4,
        "color": "#ffd8a0",
        "label": "Sargas",
        "nameAr": "سرجس"
      },
      {
        "id": "hip_84143",
        "x": 86.28,
        "y": 64.38,
        "mag": 1.42,
        "color": "#e2efff"
      },
      {
        "id": "hip_82671",
        "x": 88.16,
        "y": 63.76,
        "mag": 1.03,
        "color": "#e2efff"
      },
      {
        "id": "hip_82514",
        "x": 88.38,
        "y": 60.97,
        "mag": 1.51,
        "color": "#e2efff",
        "label": "Xamidimura"
      },
      {
        "id": "hip_82396",
        "x": 88.56,
        "y": 58.56,
        "mag": 1.71,
        "color": "#e2efff",
        "label": "Larawag"
      },
      {
        "id": "hip_81266",
        "x": 90.33,
        "y": 54.74,
        "mag": 1.56,
        "color": "#e2efff",
        "label": "Paikauhale"
      },
      {
        "id": "antares",
        "x": 91.19,
        "y": 53.64,
        "mag": 2,
        "color": "#ff6644",
        "label": "Antares",
        "nameAr": "قلب العقرب",
        "nameTh": "ดาวแอนทาเรส (หัวใจแมงป่อง)",
        "starFact": "ดาวยักษ์ใหญ่สีแดง (Red Supergiant) สว่างสีแดงก่ำ อาหรับเรียกว่า ก็อลบ์ อัล-อักร็อบ"
      },
      {
        "id": "dschubba",
        "x": 95.19,
        "y": 51.5,
        "mag": 1.3,
        "color": "#d0e4ff",
        "label": "Dschubba",
        "nameAr": "جبهة العقرب"
      },
      {
        "id": "hip_78265",
        "x": 95.14,
        "y": 53.84,
        "mag": 1.54,
        "color": "#e2efff",
        "label": "Fang"
      },
      {
        "id": "hip_78820",
        "x": 94.68,
        "y": 49.52,
        "mag": 1.63,
        "color": "#e2efff",
        "label": "Acrab"
      }
    ],
    "lines": [
      [
        "shaula",
        "hip_86670"
      ],
      [
        "hip_86670",
        "hip_87073"
      ],
      [
        "hip_87073",
        "sargas"
      ],
      [
        "sargas",
        "hip_84143"
      ],
      [
        "hip_84143",
        "hip_82671"
      ],
      [
        "hip_82671",
        "hip_82514"
      ],
      [
        "hip_82514",
        "hip_82396"
      ],
      [
        "hip_82396",
        "hip_81266"
      ],
      [
        "hip_81266",
        "antares"
      ],
      [
        "antares",
        "dschubba"
      ],
      [
        "antares",
        "hip_78265"
      ],
      [
        "antares",
        "hip_78820"
      ]
    ]
  },
  {
    "name": "Aries",
    "nameAr": "الحمل",
    "nameTh": "กลุ่มดาวแกะ",
    "isZodiac": true,
    "labelPos": {
      "x": 15.5,
      "y": 72.77
    },
    "fact": "ปฐมบทแห่ง 12 จักรราศี มีดาวเอกคือ ฮามัล (Hamal) ในอดีตจุดวิษุวัตฤดูใบไม้ผลิเคยสถิตอยู่ในกลุ่มดาวนี้",
    "stars": [
      {
        "id": "hip_13209",
        "x": 11.5,
        "y": 79.63,
        "mag": 1.34,
        "color": "#e2efff",
        "label": "Bharani"
      },
      {
        "id": "hamal",
        "x": 16.5,
        "y": 76.0,
        "mag": 1.5,
        "color": "#ffd299",
        "label": "Hamal",
        "nameAr": "رأس الحمل",
        "nameTh": "ดาวฮามัล",
        "starFact": "ดาวฤกษ์ยักษ์สีส้มที่สว่างที่สุดในกลุ่มดาวแกะ ภาษาอาหรับแปลว่า 'หัวของลูกแกะ'"
      },
      {
        "id": "sheratan",
        "x": 18.69,
        "y": 75.37,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Sheratan",
        "nameAr": "الشرطان"
      },
      {
        "id": "mesarthim",
        "x": 19.5,
        "y": 75.77,
        "mag": 1.1,
        "color": "#e2efff",
        "label": "Mesarthim"
      }
    ],
    "lines": [
      [
        "hip_13209",
        "hamal"
      ],
      [
        "hamal",
        "sheratan"
      ],
      [
        "sheratan",
        "mesarthim"
      ]
    ]
  },
  {
    "name": "Libra",
    "nameAr": "الميزان",
    "nameTh": "กลุ่มดาวคันชั่ง",
    "isZodiac": true,
    "labelPos": {
      "x": 75.25,
      "y": 69.85
    },
    "fact": "ราศีตุล สัญลักษณ์แห่งความยุติธรรมและความสมดุล ดาวเอก ซูเบเนสชามาลี มีประกายเหลือบเขียวมรกตจางๆ",
    "stars": [
      {
        "id": "hip_77853",
        "x": 71.99,
        "y": 80.55,
        "mag": 1.19,
        "color": "#e2efff"
      },
      {
        "id": "hip_76333",
        "x": 72.36,
        "y": 77.58,
        "mag": 1.26,
        "color": "#e2efff",
        "label": "Zubenelhakrabi"
      },
      {
        "id": "zubeneschamali",
        "x": 71.25,
        "y": 73.36,
        "mag": 1.5,
        "color": "#99ffcc",
        "label": "Zubeneschamali",
        "nameAr": "الزبانى الشمالي",
        "nameTh": "ดาวซูเบเนสชามาลี",
        "starFact": "ดาวคันชั่งเหนือ ภาษาอาหรับแปลว่า 'ก้ามเหนือ' มีประกายสีฟ้าอมเขียวแปลกตา"
      },
      {
        "id": "zubenelgenubi",
        "x": 76.15,
        "y": 72.45,
        "mag": 1.4,
        "color": "#f0f8ff",
        "label": "Zubenelgenubi",
        "nameAr": "الزبانى الجنوبي",
        "nameTh": "ดาวซูเบเนลเกนูบี",
        "starFact": "ดาวคันชั่งใต้ ภาษาอาหรับแปลว่า 'ก้ามใต้'"
      },
      {
        "id": "brachium",
        "x": 79.25,
        "y": 77.38,
        "mag": 1.2,
        "color": "#ffa070",
        "label": "Brachium"
      }
    ],
    "lines": [
      [
        "hip_77853",
        "hip_76333"
      ],
      [
        "hip_76333",
        "zubeneschamali"
      ],
      [
        "zubeneschamali",
        "zubenelgenubi"
      ],
      [
        "zubenelgenubi",
        "brachium"
      ],
      [
        "brachium",
        "hip_76333"
      ]
    ]
  },
  {
    "name": "Cancer",
    "nameAr": "السرطان",
    "nameTh": "กลุ่มดาวปู",
    "isZodiac": true,
    "labelPos": {
      "x": 29.5,
      "y": 70.76
    },
    "fact": "ราศีกรกฎ ใจกลางมีกระจุกดาวรวงผึ้ง (Beehive Cluster / M44) ที่นักดาราศาสตร์อาหรับเรียกว่า อัล-มะอ์ลัฟ",
    "stars": [
      {
        "id": "hip_43103",
        "x": 31.35,
        "y": 73.36,
        "mag": 1.22,
        "color": "#e2efff",
        "label": "Zubanah"
      },
      {
        "id": "asellus_borealis",
        "x": 29.71,
        "y": 76.48,
        "mag": 1.3,
        "color": "#ffffff",
        "label": "Asellus Borealis",
        "nameAr": "الحمار الشمالي",
        "nameTh": "ดาวอะเซลลัส บอเรียลิส",
        "starFact": "ขนาบข้างกระจุกดาวรวงผึ้ง (M44) ทางทิศเหนือ"
      },
      {
        "id": "hip_40843",
        "x": 32.98,
        "y": 75.71,
        "mag": 0.91,
        "color": "#e2efff"
      },
      {
        "id": "asellus_australis",
        "x": 28.76,
        "y": 77.67,
        "mag": 1.4,
        "color": "#ffcc88",
        "label": "Asellus Australis",
        "nameAr": "الحمار الجنوبي",
        "nameTh": "ดาวอะเซลลัส ออสตราลิส",
        "starFact": "จุดแยกสำคัญของตัวกลุ่มดาวปู ขนาบกระจุกดาวรวงผึ้งทางทิศใต้"
      },
      {
        "id": "hip_40526",
        "x": 28.85,
        "y": 83.14,
        "mag": 1.36,
        "color": "#e2efff",
        "label": "Tarf"
      },
      {
        "id": "acubens",
        "x": 26.02,
        "y": 79.11,
        "mag": 1.3,
        "color": "#e6f2ff",
        "label": "Acubens",
        "nameAr": "الزبانى",
        "nameTh": "ดาวอะคูเบนส์",
        "starFact": "ชื่อมาจากภาษาอาหรับ อัล-ซุบานา แปลว่า ก้ามปู"
      }
    ],
    "lines": [
      [
        "hip_43103",
        "asellus_borealis"
      ],
      [
        "asellus_borealis",
        "hip_40843"
      ],
      [
        "asellus_borealis",
        "asellus_australis"
      ],
      [
        "asellus_australis",
        "hip_40526"
      ],
      [
        "asellus_australis",
        "acubens"
      ]
    ]
  },
  {
    "name": "Capricornus",
    "nameAr": "الجدي",
    "nameTh": "กลุ่มดาวมังกร",
    "isZodiac": true,
    "labelPos": {
      "x": 48.15,
      "y": 79.05
    },
    "fact": "ราศีมกร รูปร่างคล้ายสามเหลี่ยมหัวกลับหรือแพะทะเล โดดเด่นในท้องฟ้าซีกใต้ช่วงปลายปี",
    "stars": [
      {
        "id": "algedi",
        "x": 51.42,
        "y": 81.65,
        "mag": 1.4,
        "color": "#ffd9a0",
        "label": "Algedi",
        "nameAr": "الجدي",
        "nameTh": "ดาวอัลเจดี",
        "starFact": "ดาวคู่ที่มองเห็นแยกด้วยตาเปล่าได้ ภาษาอาหรับแปลว่า แพะ"
      },
      {
        "id": "dabih",
        "x": 51.8,
        "y": 83.03,
        "mag": 1.5,
        "color": "#fff2cc",
        "label": "Dabih",
        "nameAr": "سعد الذابح",
        "nameTh": "ดาวดาบีห์",
        "starFact": "ดาวฤกษ์หลายดวงซ้อนกัน อยู่ตรงส่วนหัวของแพะทะเล"
      },
      {
        "id": "hip_104139",
        "x": 48.08,
        "y": 88.1,
        "mag": 1.21,
        "color": "#e2efff"
      },
      {
        "id": "hip_105515",
        "x": 46.38,
        "y": 89.39,
        "mag": 1.15,
        "color": "#e2efff"
      },
      {
        "id": "nashira",
        "x": 44.6,
        "y": 90.99,
        "mag": 1.3,
        "color": "#e6f2ff",
        "label": "Nashira",
        "nameAr": "سعد ناشرة",
        "nameTh": "ดาวนาชิรา",
        "starFact": "แปลว่า ผู้ส่งข่าวดี เป็นดาวบริเวณหางของกลุ่มดาวมังกร"
      },
      {
        "id": "deneb_algedi",
        "x": 43.74,
        "y": 91.42,
        "mag": 1.6,
        "color": "#ffffff",
        "label": "Deneb Algedi",
        "nameAr": "ذنب الجدي",
        "nameTh": "ดาวเดเนบอัลเจดี",
        "starFact": "ดาวที่สว่างที่สุดในกลุ่มดาวมังกร แปลว่า หางแพะ"
      },
      {
        "id": "hip_105881",
        "x": 47.85,
        "y": 92.35,
        "mag": 1.29,
        "color": "#e2efff",
        "label": "Yen"
      },
      {
        "id": "hip_102485",
        "x": 52.56,
        "y": 90.21,
        "mag": 1.19,
        "color": "#e2efff",
        "label": "Wei"
      },
      {
        "id": "hip_102978",
        "x": 52.55,
        "y": 91.47,
        "mag": 1.2,
        "color": "#e2efff"
      }
    ],
    "lines": [
      [
        "algedi",
        "dabih"
      ],
      [
        "dabih",
        "hip_104139"
      ],
      [
        "hip_104139",
        "hip_105515"
      ],
      [
        "hip_105515",
        "nashira"
      ],
      [
        "nashira",
        "deneb_algedi"
      ],
      [
        "hip_105515",
        "hip_105881"
      ],
      [
        "hip_105881",
        "hip_104139"
      ],
      [
        "dabih",
        "hip_102485"
      ],
      [
        "hip_104139",
        "hip_102978"
      ]
    ]
  },
  {
    "name": "Aquarius",
    "nameAr": "الدلو",
    "nameTh": "กลุ่มดาวคนแบกหม้อน้ำ",
    "isZodiac": true,
    "labelPos": {
      "x": 17.25,
      "y": 81.01
    },
    "fact": "ราศีกุมภ์ หนึ่งในกลุ่มดาวจักรราศีที่เก่าแก่ที่สุด แทนสายน้ำและฤดูฝนแห่งอารยธรรมโบราณ",
    "stars": [
      {
        "id": "sadalsuud",
        "x": 18.2,
        "y": 84.56,
        "mag": 1.6,
        "color": "#ffe4b5",
        "label": "Sadalsuud",
        "nameAr": "سعد السعود",
        "nameTh": "ดาวซาดัลซูอูด",
        "starFact": "ดาวที่สว่างที่สุดในกลุ่มดาวคนแบกหม้อน้ำ แปลว่า โชคแห่งโชคทั้งปวง"
      },
      {
        "id": "sadalmelik",
        "x": 15.49,
        "y": 84.77,
        "mag": 1.6,
        "color": "#ffe2aa",
        "label": "Sadalmelik",
        "nameAr": "سعد الملك",
        "nameTh": "ดาวซาดัลเมลิก",
        "starFact": "ดาวยักษ์สีเหลือง ชื่ออาหรับแปลว่า ดาวแห่งโชคของกษัตริย์"
      },
      {
        "id": "sadachbia",
        "x": 14.81,
        "y": 85.76,
        "mag": 1.4,
        "color": "#eef7ff",
        "label": "Sadachbia",
        "nameAr": "سعد الأخبية",
        "nameTh": "ดาวซาดักเบีย",
        "starFact": "กลุ่มดาวรูปตัว Y ที่คนโบราณเรียกว่า โถน้ำของคนแบกหม้อน้ำ"
      },
      {
        "id": "hip_110960",
        "x": 14.18,
        "y": 85.74,
        "mag": 1.33,
        "color": "#e2efff",
        "label": "Sadaltager"
      },
      {
        "id": "hip_111497",
        "x": 13.84,
        "y": 86.07,
        "mag": 1.22,
        "color": "#e2efff"
      },
      {
        "id": "hip_112961",
        "x": 14.17,
        "y": 88.73,
        "mag": 1.31,
        "color": "#e2efff",
        "label": "Hydor"
      },
      {
        "id": "hip_114855",
        "x": 13.15,
        "y": 90.25,
        "mag": 1.16,
        "color": "#e2efff"
      },
      {
        "id": "hip_115438",
        "x": 14.78,
        "y": 93.39,
        "mag": 1.24,
        "color": "#e2efff"
      },
      {
        "id": "hip_110003",
        "x": 16.11,
        "y": 87.12,
        "mag": 1.18,
        "color": "#e2efff",
        "label": "Ancha"
      },
      {
        "id": "hip_109139",
        "x": 17.64,
        "y": 88.16,
        "mag": 1.15,
        "color": "#e2efff"
      },
      {
        "id": "hip_111123",
        "x": 15.86,
        "y": 88.46,
        "mag": 1.0,
        "color": "#e2efff"
      },
      {
        "id": "hip_112716",
        "x": 15.35,
        "y": 90.06,
        "mag": 1.22,
        "color": "#e2efff"
      },
      {
        "id": "skat",
        "x": 15.47,
        "y": 90.85,
        "mag": 1.4,
        "color": "#ffffff",
        "label": "Skat",
        "nameAr": "الساق",
        "nameTh": "ดาวสกัต",
        "starFact": "อยู่ตรงสายน้ำที่เทลงสู่ทิศใต้ แปลว่า ขาหรือความปรารถนา"
      },
      {
        "id": "hip_114341",
        "x": 15.67,
        "y": 92.94,
        "mag": 1.32,
        "color": "#e2efff"
      },
      {
        "id": "albali",
        "x": 21.35,
        "y": 83.61,
        "mag": 1.2,
        "color": "#cfe8ff",
        "label": "Albali"
      }
    ],
    "lines": [
      [
        "sadalsuud",
        "sadalmelik"
      ],
      [
        "sadalmelik",
        "sadachbia"
      ],
      [
        "sadachbia",
        "hip_110960"
      ],
      [
        "hip_110960",
        "hip_111497"
      ],
      [
        "hip_111497",
        "hip_112961"
      ],
      [
        "hip_112961",
        "hip_114855"
      ],
      [
        "hip_114855",
        "hip_115438"
      ],
      [
        "sadalmelik",
        "hip_110003"
      ],
      [
        "hip_110003",
        "hip_109139"
      ],
      [
        "hip_110003",
        "hip_111123"
      ],
      [
        "hip_111123",
        "hip_112716"
      ],
      [
        "hip_112716",
        "skat"
      ],
      [
        "skat",
        "hip_114341"
      ],
      [
        "albali",
        "sadalsuud"
      ]
    ]
  },
  {
    "name": "Pisces",
    "nameAr": "الحوت",
    "nameTh": "กลุ่มดาวปลา",
    "isZodiac": true,
    "labelPos": {
      "x": 83.0,
      "y": 80.31
    },
    "fact": "ราศีมีน รูปตัว V ของปลาสองตัวที่ผูกติดกันด้วยสายเชือก ณ ดาวอัลรีชา (Alrescha)",
    "stars": [
      {
        "id": "hip_4889",
        "x": 78.0,
        "y": 82.91,
        "mag": 0.85,
        "color": "#e2efff"
      },
      {
        "id": "hip_5742",
        "x": 78.77,
        "y": 85.13,
        "mag": 1.04,
        "color": "#e2efff"
      },
      {
        "id": "hip_6193",
        "x": 78.05,
        "y": 84.72,
        "mag": 1.02,
        "color": "#e2efff"
      },
      {
        "id": "alpherg",
        "x": 79.45,
        "y": 88.07,
        "mag": 1.5,
        "color": "#ffe2aa",
        "label": "Alpherg",
        "nameAr": "الفرغ",
        "nameTh": "ดาวอัลเฟิร์ก",
        "starFact": "ดาวฤกษ์นำทางสู่ปลาตัวเหนือของกลุ่มดาวมีน"
      },
      {
        "id": "hip_8198",
        "x": 79.74,
        "y": 90.18,
        "mag": 1.16,
        "color": "#e2efff",
        "label": "Torcular"
      },
      {
        "id": "alrescha",
        "x": 79.9,
        "y": 92.59,
        "mag": 1.5,
        "color": "#e6f2ff",
        "label": "Alrescha",
        "nameAr": "الرشاء",
        "nameTh": "ดาวอัลรีชา",
        "starFact": "จุดยอดตัว V ที่เชื่อมสายเชือกของปลาทั้งสองตัว แปลว่า เชือก"
      },
      {
        "id": "hip_8833",
        "x": 80.28,
        "y": 92.05,
        "mag": 1.06,
        "color": "#e2efff"
      },
      {
        "id": "hip_7884",
        "x": 80.53,
        "y": 90.88,
        "mag": 1.1,
        "color": "#e2efff"
      },
      {
        "id": "hip_7007",
        "x": 80.99,
        "y": 90.18,
        "mag": 0.99,
        "color": "#e2efff"
      },
      {
        "id": "hip_4906",
        "x": 82.02,
        "y": 88.49,
        "mag": 1.15,
        "color": "#e2efff"
      },
      {
        "id": "hip_3786",
        "x": 82.74,
        "y": 87.89,
        "mag": 1.11,
        "color": "#e2efff",
        "label": "Kuton"
      },
      {
        "id": "hip_1645",
        "x": 83.94,
        "y": 86.42,
        "mag": 0.85,
        "color": "#e2efff"
      },
      {
        "id": "hip_118268",
        "x": 85.18,
        "y": 85.65,
        "mag": 1.22,
        "color": "#e2efff"
      },
      {
        "id": "hip_116771",
        "x": 86.36,
        "y": 84.92,
        "mag": 1.19,
        "color": "#e2efff"
      },
      {
        "id": "hip_116928",
        "x": 86.98,
        "y": 85.9,
        "mag": 1.09,
        "color": "#e2efff"
      },
      {
        "id": "hip_115738",
        "x": 87.88,
        "y": 85.2,
        "mag": 0.96,
        "color": "#e2efff"
      },
      {
        "id": "hip_114971",
        "x": 88.0,
        "y": 84.19,
        "mag": 1.31,
        "color": "#e2efff"
      },
      {
        "id": "hip_115830",
        "x": 86.82,
        "y": 84.1,
        "mag": 1.15,
        "color": "#e2efff"
      }
    ],
    "lines": [
      [
        "hip_4889",
        "hip_5742"
      ],
      [
        "hip_4889",
        "hip_6193"
      ],
      [
        "hip_6193",
        "hip_5742"
      ],
      [
        "hip_5742",
        "alpherg"
      ],
      [
        "alpherg",
        "hip_8198"
      ],
      [
        "hip_8198",
        "alrescha"
      ],
      [
        "alrescha",
        "hip_8833"
      ],
      [
        "hip_8833",
        "hip_7884"
      ],
      [
        "hip_7884",
        "hip_7007"
      ],
      [
        "hip_7007",
        "hip_4906"
      ],
      [
        "hip_4906",
        "hip_3786"
      ],
      [
        "hip_3786",
        "hip_1645"
      ],
      [
        "hip_1645",
        "hip_118268"
      ],
      [
        "hip_118268",
        "hip_116771"
      ],
      [
        "hip_116771",
        "hip_116928"
      ],
      [
        "hip_116928",
        "hip_115738"
      ],
      [
        "hip_115738",
        "hip_114971"
      ],
      [
        "hip_114971",
        "hip_115830"
      ],
      [
        "hip_115830",
        "hip_116771"
      ]
    ]
  }
];

    window.DEFAULT_CONSTELLATIONS = this.constellations;
    if (this.canvas) {
      this.init();
    }
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('click', (e) => {
      if (!this.focusedConstellation) {
        this.onMouseMove(e);
        if (this.hoveredConstellation) {
          this.enterFocus(this.hoveredConstellation);
        }
      }
    });

    const backBtn = document.getElementById('constellation-focus-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => this.exitFocus());
    }
    this.syncConstellationsFromDB();
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.focusedConstellation) {
        this.exitFocus();
      }
    });

    this.animate();
  }

  enterFocus(c) {
    this.focusedConstellation = c;
    this.activeFocusConstellation = c;
    this.hoveredConstellation = null;
    this.hoveredStar = null;
    this.selectedFocusStar = null;
    if (this.hud) this.hud.classList.remove('active');
    this.canvas.style.cursor = 'default';

    // Populate right-side info panel
    const panel = document.getElementById('constellation-info-panel');
    const catEl = document.getElementById('cf-category');
    const titleEl = document.getElementById('cf-title');
    const arEl = document.getElementById('cf-arabic');
    const thEl = document.getElementById('cf-thai');
    const metaTypeEl = document.getElementById('cf-meta-type');
    const metaCountEl = document.getElementById('cf-meta-count');
    const metaBrightEl = document.getElementById('cf-meta-brightest');
    const factEl = document.getElementById('cf-fact');
    const starsListEl = document.getElementById('cf-stars-list');

    if (catEl) catEl.textContent = c.isZodiac ? 'ZODIAC CONSTELLATION' : 'CONSTELLATION';
    if (titleEl) titleEl.textContent = c.name;
    if (arEl) arEl.textContent = c.nameAr || '';
    if (thEl) thEl.textContent = c.nameTh || '';
    if (metaTypeEl) metaTypeEl.textContent = c.isZodiac ? 'กลุ่มดาวจักรราศี' : 'กลุ่มดาวทั่วไป';
    if (metaCountEl) metaCountEl.textContent = `${c.stars.length} ดวงหลัก`;
    if (metaBrightEl) {
      const brightest = [...c.stars].sort((a, b) => (b.mag || 0) - (a.mag || 0))[0];
      metaBrightEl.textContent = brightest ? (brightest.label ? brightest.label.split('(')[0].trim() : brightest.id) : '--';
    }
    if (factEl) factEl.textContent = c.fact || '';

    if (starsListEl) {
      const notable = c.stars.filter(s => s.label || s.starFact);
      const detailed = notable.filter(s => s.starFact);
      const compact = notable.filter(s => !s.starFact);
      starsListEl.innerHTML = '';

      if (notable.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'cf-star-desc';
        empty.textContent = `ประกอบด้วยดาวฤกษ์หลัก ${c.stars.length} ดวงในแผนที่ฟ้า`;
        starsListEl.appendChild(empty);
      } else {
        detailed.forEach(s => {
          const item = document.createElement('div');
          item.className = 'cf-star-item has-desc';
          const head = document.createElement('div');
          head.className = 'cf-star-head';

          const nameWrap = document.createElement('span');
          nameWrap.className = 'cf-star-name-wrap';
          const dot = document.createElement('span');
          dot.className = 'cf-star-dot';
          dot.style.background = s.color || '#ffffff';
          dot.style.color = s.color || '#ffffff';
          const nameSpan = document.createElement('span');
          nameSpan.className = 'cf-star-name';
          const baseLabel = s.label || s.id;
          const thSuffix = (s.nameTh && !baseLabel.includes('(')) ? ` (${s.nameTh})` : '';
          nameSpan.textContent = baseLabel + thSuffix;
          nameWrap.appendChild(dot);
          nameWrap.appendChild(nameSpan);

          const arSpan = document.createElement('span');
          arSpan.className = 'cf-star-ar';
          arSpan.setAttribute('dir', 'rtl');
          arSpan.setAttribute('lang', 'ar');
          arSpan.textContent = s.nameAr || '';
          head.appendChild(nameWrap);
          head.appendChild(arSpan);
          item.appendChild(head);

          const desc = document.createElement('p');
          desc.className = 'cf-star-desc';
          desc.textContent = s.starFact;
          item.appendChild(desc);
          starsListEl.appendChild(item);
        });

        if (compact.length > 0) {
          const pillsWrap = document.createElement('div');
          pillsWrap.className = 'cf-star-pills';
          compact.forEach(s => {
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = 'cf-star-pill';
            const dot = document.createElement('span');
            dot.className = 'cf-star-dot';
            dot.style.background = s.color || '#ffffff';
            dot.style.color = s.color || '#ffffff';
            const label = document.createElement('span');
            label.className = 'cf-star-pill-name';
            label.textContent = s.label || s.id;
            pill.appendChild(dot);
            pill.appendChild(label);

            pill.addEventListener('click', () => {
              const isSame = this.selectedFocusStar === s;
              this.selectedFocusStar = isSame ? null : s;
              pillsWrap.querySelectorAll('.cf-star-pill').forEach(p => p.classList.remove('active'));
              if (!isSame) pill.classList.add('active');
            });

            pillsWrap.appendChild(pill);
          });
          starsListEl.appendChild(pillsWrap);
        }
      }
    }

    document.body.classList.add('constellation-focus-mode');
    if (panel) panel.setAttribute('aria-hidden', 'false');
    if (this.syncArtCalibratorUI) this.syncArtCalibratorUI();
    this.resize();
  }

  async syncConstellationsFromDB() {
    window.DEFAULT_CONSTELLATIONS = this.constellations.map((c) => JSON.parse(JSON.stringify(c)));

    const applyList = (list) => {
      if (!Array.isArray(list) || !list.length) return;
      this.constellations = list.map((c) => ({
        ...c,
        _bounds: null
      }));
      this.resize();
    };

    try {
      const raw = localStorage.getItem('iac_cache_9f2a');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.constellations) && parsed.constellations.length) {
          applyList(parsed.constellations);
        }
      }
    } catch (_) {}

    try {
      if (window.IACSupabase && typeof window.IACSupabase.fetchAllData === 'function') {
        const cloud = await window.IACSupabase.fetchAllData();
        if (cloud && Array.isArray(cloud.constellations) && cloud.constellations.length) {
          applyList(cloud.constellations);
        }
      }
    } catch (_) {}
  }

  initArtCalibrator() {
    // Art editing is restricted to the Admin Dashboard (/admin)
    this.artEditMode = false;
  }

  _unusedOldCalibratorPlaceholder() {
    const editBtn = document.getElementById('cf-art-edit-btn');
    const calBox = document.getElementById('cf-art-calibrator');
    const valDx = document.getElementById('cf-val-dx');
    const valDy = document.getElementById('cf-val-dy');
    const valSx = document.getElementById('cf-val-sx');
    const valSy = document.getElementById('cf-val-sy');
    const valRot = document.getElementById('cf-val-rot');
    const resetBtn = document.getElementById('cf-cal-reset');
    const copyBtn = document.getElementById('cf-cal-copy');
    const outputEl = document.getElementById('cf-cal-output');

    this.syncArtCalibratorUI = () => {
      if (!this.focusedConstellation || typeof window.getArtTransformOverride !== 'function') return;
      const ov = window.getArtTransformOverride(this.focusedConstellation.name);
      if (valDx) valDx.textContent = String(Math.round(ov.dx));
      if (valDy) valDy.textContent = String(Math.round(ov.dy));
      if (valSx) valSx.textContent = Number(ov.scaleX).toFixed(2);
      if (valSy) valSy.textContent = Number(ov.scaleY).toFixed(2);
      if (valRot) valRot.textContent = `${Math.round(ov.rot)}°`;
    };

    if (calBox) {
      ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => {
        calBox.addEventListener(ev, (e) => e.stopPropagation());
      });
    }

    if (editBtn && calBox) {
      editBtn.addEventListener('click', () => {
        this.artEditMode = !this.artEditMode;
        editBtn.classList.toggle('active', this.artEditMode);
        calBox.classList.toggle('visible', this.artEditMode);
        calBox.setAttribute('aria-hidden', String(!this.artEditMode));
        if (this.artEditMode) this.syncArtCalibratorUI();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (!this.focusedConstellation || typeof window.resetArtTransformOverride !== 'function') return;
        window.resetArtTransformOverride(this.focusedConstellation.name);
        this.syncArtCalibratorUI();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (typeof window.getAllArtTransformOverrides !== 'function') return;
        const json = JSON.stringify(window.getAllArtTransformOverrides(), null, 2);
        if (outputEl) {
          outputEl.value = json;
          outputEl.classList.add('visible');
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(json);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy พิกัดทั้งหมด'; }, 1600);
          }
        } catch (_) {}
      });
    }

    // Direct On-Image Transform: drag center to move, drag corner handles to resize, drag top handle to rotate
    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.focusedConstellation || !this.artEditMode || e.target !== this.canvas) return;
      if (typeof window.getArtTransformOverride !== 'function') return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const ov = window.getArtTransformOverride(this.focusedConstellation.name);
      const box = window._activeArtScreenBox;

      let mode = 'move';
      if (box) {
        if (Math.hypot(mx - box.rotHandle.x, my - box.rotHandle.y) <= 22) {
          mode = 'rotate';
        } else {
          let hitCorner = false;
          for (const cPt of box.corners) {
            if (Math.hypot(mx - cPt.x, my - cPt.y) <= 22) {
              mode = 'scale';
              hitCorner = true;
              break;
            }
          }
          if (!hitCorner && box.edges) {
            // edges: [topMid, rightMid, bottomMid, leftMid]
            for (let ei = 0; ei < box.edges.length; ei++) {
              const ePt = box.edges[ei];
              if (Math.hypot(mx - ePt.x, my - ePt.y) <= 22) {
                mode = (ei === 1 || ei === 3) ? 'scaleX' : 'scaleY';
                break;
              }
            }
          }
        }
      }

      const cx = box ? box.center.x : mx;
      const cy = box ? box.center.y : my;
      const startAxisDistX = box && box.edges
        ? Math.max(15, Math.hypot(mx - cx, my - cy))
        : Math.max(20, Math.abs(mx - cx));
      this.artDrag = {
        mode,
        startX: mx,
        startY: my,
        cx,
        cy,
        startDist: Math.max(20, Math.hypot(mx - cx, my - cy)),
        startEdgeDist: startAxisDistX,
        startAngle: Math.atan2(my - cy, mx - cx),
        orig: { ...ov }
      };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.artDrag || !this.focusedConstellation) return;
      if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
        this.artDrag = null;
        return;
      }
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const d = this.artDrag;
      const next = { ...d.orig };

      if (d.mode === 'move') {
        const sc = this.focusScale || 1.5;
        next.dx = Math.round(d.orig.dx + (mx - d.startX) / sc);
        next.dy = Math.round(d.orig.dy + (my - d.startY) / sc);
      } else if (d.mode === 'scale') {
        const curDist = Math.max(10, Math.hypot(mx - d.cx, my - d.cy));
        const factor = curDist / d.startDist;
        next.scaleX = Number(Math.max(0.2, Math.min(3.5, d.orig.scaleX * factor)).toFixed(2));
        next.scaleY = Number(Math.max(0.2, Math.min(3.5, d.orig.scaleY * factor)).toFixed(2));
      } else if (d.mode === 'scaleX') {
        const curDist = Math.max(10, Math.hypot(mx - d.cx, my - d.cy));
        next.scaleX = Number(Math.max(0.2, Math.min(3.5, d.orig.scaleX * (curDist / d.startEdgeDist))).toFixed(2));
      } else if (d.mode === 'scaleY') {
        const curDist = Math.max(10, Math.hypot(mx - d.cx, my - d.cy));
        next.scaleY = Number(Math.max(0.2, Math.min(3.5, d.orig.scaleY * (curDist / d.startEdgeDist))).toFixed(2));
      } else if (d.mode === 'rotate') {
        const curAngle = Math.atan2(my - d.cy, mx - d.cx);
        let deltaDeg = ((curAngle - d.startAngle) * 180) / Math.PI;
        next.rot = Math.round(d.orig.rot + deltaDeg);
      }

      window.setArtTransformOverride(this.focusedConstellation.name, next);
      this.syncArtCalibratorUI();
    });

    window.addEventListener('pointerup', () => { this.artDrag = null; });
    window.addEventListener('pointercancel', () => { this.artDrag = null; });
  }

  exitFocus() {
    if (!this.focusedConstellation) return;
    this.focusedConstellation = null;
    document.body.classList.remove('constellation-focus-mode');
    const panel = document.getElementById('constellation-info-panel');
    if (panel) panel.setAttribute('aria-hidden', 'true');
    this.resize();
    const sec = document.getElementById('constellations');
    if (sec) sec.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const maxConY = Math.max(
      100,
      ...(this.constellations || []).map((c) => Number(c.labelPos?.y ?? 50) + 12)
    );
    this.skyYMax = maxConY;
    const sec = document.getElementById('constellations');
    const isTabletPortrait = window.innerWidth > 768 && window.innerWidth <= 1366 && window.innerHeight > window.innerWidth;
    if (sec && isTabletPortrait) {
      const rows = Math.max(1, Math.ceil((this.constellations?.length || 20) / 3));
      const hPx = Math.max(Math.round(window.innerHeight * 1.4), rows * 270);
      sec.style.minHeight = `${hPx}px`;
      sec.style.height = `${hPx}px`;
    } else if (sec && window.innerWidth > 768 && maxConY > 100) {
      sec.style.minHeight = `${Math.round(170 * (maxConY / 100))}vh`;
      sec.style.height = '';
    } else if (sec) {
      sec.style.minHeight = '';
      sec.style.height = '';
    }
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || window.innerHeight * 1.5;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
  }

  // Responsive screen coordinates: desktop keeps exact sky-map %, mobile (<=768px) uses 2-col grid, iPad portrait uses 3-col grid
  getConstellationCellTransform(c, idx) {
    const isMobileGrid = this.width <= 768;
    const isTabletPortraitGrid = !isMobileGrid && this.width <= 1366 && window.innerHeight > window.innerWidth;
    if (!isMobileGrid && !isTabletPortraitGrid) return null;
    if (!c._bounds) {
      const xs = c.stars.map(s => s.x);
      const ys = c.stars.map(s => s.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      c._bounds = {
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        minY,
        span: Math.max(4, maxX - minX, maxY - minY)
      };
    }
    const b = c._bounds;
    if (isTabletPortraitGrid) {
      const cols = 3;
      const rows = Math.max(1, Math.ceil((this.constellations?.length || 20) / cols));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellH = this.height / (rows + 0.25);
      const colCenters = [0.20, 0.50, 0.80];
      const centerX = this.width * colCenters[col];
      const centerY = (row + 0.56) * cellH;
      const targetSpan = Math.min(this.width * 0.23, cellH * 0.56);
      const scale = targetSpan / b.span;
      return { b, centerX, centerY, scale };
    }
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cellH = this.height / 10.2;
    const centerX = col === 0 ? this.width * 0.27 : this.width * 0.73;
    const centerY = (row + 0.56) * cellH;
    const targetSpan = Math.min(this.width * 0.34, cellH * 0.58);
    const scale = targetSpan / b.span;
    return { b, centerX, centerY, scale };
  }

  getStarBaseXY(c, idx, s) {
    const m = this.getConstellationCellTransform(c, idx);
    if (!m) {
      return { x: (s.x / 100) * this.width, y: (s.y / (this.skyYMax || 100)) * this.height };
    }
    return {
      x: m.centerX + (s.x - m.b.cx) * m.scale,
      y: m.centerY + (s.y - m.b.cy) * m.scale
    };
  }

  getLabelBaseXY(c, idx) {
    const m = this.getConstellationCellTransform(c, idx);
    if (!m) {
      return { x: (c.labelPos.x / 100) * this.width, y: (c.labelPos.y / (this.skyYMax || 100)) * this.height };
    }
    return {
      x: m.centerX,
      y: m.centerY + (m.b.minY - m.b.cy) * m.scale - 14
    };
  }

  onMouseMove(e) {
    if (this.focusedConstellation) {
      this.canvas.style.cursor = 'default';
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.clientX = e.clientX;
    this.mouse.clientY = e.clientY;
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;

    // Smooth interactive 3D parallax target
    this.targetParallax.x = ((this.mouse.x / this.width) - 0.5) * 16;
    this.targetParallax.y = ((this.mouse.y / this.height) - 0.5) * 16;

    let closestConstellation = null;
    let closestStar = null;
    let minStarDist = 26; // Snapping radius for prominent stars
    let minConstellationDist = 80; // Snapping radius for constellations

    // 1. Check if hovering closely on any star with specific info
    this.constellations.forEach((c, idx) => {
      for (const s of c.stars) {
        const { x: sx, y: sy } = this.getStarBaseXY(c, idx, s);
        const d = Math.hypot(this.mouse.x - sx, this.mouse.y - sy);
        if (d < minStarDist && s.starFact) {
          minStarDist = d;
          closestStar = s;
          closestConstellation = c;
        }
      }
    });

    // 2. If not hovering directly on a labeled star, check nearest constellation
    if (!closestStar) {
      this.constellations.forEach((c, idx) => {
        c.stars.forEach(s => {
          const { x: sx, y: sy } = this.getStarBaseXY(c, idx, s);
          const d = Math.hypot(this.mouse.x - sx, this.mouse.y - sy);
          if (d < minConstellationDist) {
            minConstellationDist = d;
            closestConstellation = c;
          }
        });
      });
    }

    this.hoveredConstellation = closestConstellation;
    this.hoveredStar = closestStar;
    this.canvas.style.cursor = closestConstellation ? 'pointer' : 'default';

    this.updateHUD();
  }

  updateHUD() {
    if (!this.hud) return;

    if (!this.hoveredConstellation && !this.hoveredStar) {
      this.hud.classList.remove('active');
      return;
    }

    // Populate HUD content
    if (this.hoveredStar) {
      if (this.hudCategory) this.hudCategory.textContent = 'STAR';
      if (this.hudArabic) this.hudArabic.textContent = this.hoveredStar.nameAr || '';
      if (this.hudTitle) this.hudTitle.textContent = this.hoveredStar.label || this.hoveredStar.id;
      if (this.hudThai) this.hudThai.textContent = this.hoveredStar.nameTh ? '• ' + this.hoveredStar.nameTh : '';
      if (this.hudFact) this.hudFact.textContent = this.hoveredStar.starFact || this.hoveredConstellation.fact;
    } else if (this.hoveredConstellation) {
      if (this.hudCategory) {
        this.hudCategory.textContent = this.hoveredConstellation.isZodiac ? 'ZODIAC' : 'CONSTELLATION';
      }
      if (this.hudArabic) this.hudArabic.textContent = this.hoveredConstellation.nameAr || '';
      if (this.hudTitle) this.hudTitle.textContent = this.hoveredConstellation.name;
      if (this.hudThai) this.hudThai.textContent = this.hoveredConstellation.nameTh ? '• ' + this.hoveredConstellation.nameTh : '';
      if (this.hudFact) this.hudFact.textContent = this.hoveredConstellation.fact;
    }

    // Position HUD with boundary clamping
    const hudW = 320;
    const hudH = 170;
    let posX = this.mouse.clientX + 18;
    let posY = this.mouse.clientY + 18;

    if (posX + hudW > window.innerWidth) {
      posX = this.mouse.clientX - hudW - 12;
    }
    if (posY + hudH > window.innerHeight) {
      posY = this.mouse.clientY - hudH - 12;
    }

    this.hud.style.left = Math.max(10, posX) + 'px';
    this.hud.style.top = Math.max(10, posY) + 'px';
    this.hud.classList.add('active');
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.ctx.clearRect(0, 0, this.width, this.height);
    const time = Date.now() * 0.0018;

    // Smooth interactive parallax lerp
    this.parallax.x += (this.targetParallax.x - this.parallax.x) * 0.06;
    this.parallax.y += (this.targetParallax.y - this.parallax.y) * 0.06;

    // Smooth camera zoom/pan blend for Constellation Focus Mode
    const targetBlend = this.focusedConstellation ? 1 : 0;
    this.focusBlend += (targetBlend - this.focusBlend) * 0.1;
    if (this.focusBlend < 0.005 && !this.focusedConstellation) {
      this.focusBlend = 0;
      this.activeFocusConstellation = null;
    }

    // Occasional subtle shooting star streak across background cosmos
    const now = Date.now();
    if (now - this.lastMeteorTime > 5000 && Math.random() < 0.035) {
      this.lastMeteorTime = now;
      this.shootingStars.push({
        x: Math.random() * this.width * 0.8 + this.width * 0.1,
        y: Math.random() * this.height * 0.4,
        length: 70 + Math.random() * 60,
        speed: 8 + Math.random() * 6,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        alpha: 1.0,
        decay: 0.02 + Math.random() * 0.015
      });
    }

    // Render & update shooting stars
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const m = this.shootingStars[i];
      const tailX = m.x - Math.cos(m.angle) * m.length;
      const tailY = m.y - Math.sin(m.angle) * m.length;

      const grad = this.ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, `rgba(200, 235, 255, ${m.alpha * 0.75})`);

      this.ctx.beginPath();
      this.ctx.moveTo(tailX, tailY);
      this.ctx.lineTo(m.x, m.y);
      this.ctx.strokeStyle = grad;
      this.ctx.lineWidth = 1.2;
      this.ctx.stroke();

      m.x += Math.cos(m.angle) * m.speed;
      m.y += Math.sin(m.angle) * m.speed;
      m.alpha -= m.decay;

      if (m.alpha <= 0) {
        this.shootingStars.splice(i, 1);
      }
    }

    // Render Constellations with gentle organic cosmic drift & shimmering lines
    const fc = this.activeFocusConstellation;
    const fb = this.focusBlend;
    let camScale = 1;
    let camTx = 0;
    let camTy = 0;

    if (fc && fb > 0) {
      const fcIdx = this.constellations.indexOf(fc);
      const pts = fc.stars.map(s => this.getStarBaseXY(fc, fcIdx, s));
      const xs = pts.map(p => p.x);
      const ys = pts.map(p => p.y);
      if (fc.labelPos) {
        const lp = this.getLabelBaseXY(fc, fcIdx);
        xs.push(lp.x);
        ys.push(lp.y);
      }
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const spanX = Math.max(80, maxX - minX + 90);
      const rawW = Math.max(40, maxX - minX);
      const rawH = Math.max(40, maxY - minY);
      const artRatio = typeof window.getConstellationArtSpanRatio === 'function'
        ? window.getConstellationArtSpanRatio(fc.name, fc.artAnchors)
        : 0.65;
      const effW = Math.max(rawW + 80, (rawW / artRatio) * 0.72);
      const effH = Math.max(rawH + 80, (rawH / artRatio) * 0.72);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const isMobile = this.width <= 900 || (this.width <= 1366 && window.innerHeight > window.innerWidth);
      const desiredW = isMobile ? this.width * 0.68 : this.width * 0.36;
      const desiredH = isMobile ? this.height * 0.32 : this.height * 0.54;
      const targetScale = Math.max(1.05, Math.min(3.1, Math.min(desiredW / effW, desiredH / effH)));
      this.focusScale = targetScale;
      const targetX = isMobile ? this.width * 0.5 : this.width * 0.27;
      const targetY = isMobile ? this.height * 0.24 : this.height * 0.50;
      camScale = 1 + (targetScale - 1) * fb;
      camTx = (targetX - cx * camScale) * fb;
      camTy = (targetY - cy * camScale) * fb;
    }

    this.ctx.save();
    if (fb > 0) {
      this.ctx.translate(camTx, camTy);
      this.ctx.scale(camScale, camScale);
    }

    this.constellations.forEach((c, idx) => {
      const isFocused = fc === c;
      const constellationAlpha = fc ? (isFocused ? 1 : Math.max(0, 1 - fb * 1.35)) : 1;
      if (constellationAlpha <= 0.01) return;

      this.ctx.save();
      this.ctx.globalAlpha = constellationAlpha;
      const isHovered = this.hoveredConstellation === c || (isFocused && fb > 0.2);

      // Smooth hover alpha transition for star labels fade-in/fade-out
      c.hoverAlpha = c.hoverAlpha || 0;
      c.hoverAlpha += (((isHovered || (isFocused && fb > 0.2)) ? 1 : 0) - c.hoverAlpha) * 0.14;

      // Unique harmonic floating motion for each constellation
      const cSeed = (c.labelPos.x * 13.7 + c.labelPos.y * 29.1);
      const floatX = Math.sin(time * 0.7 + cSeed) * 5.0 + this.parallax.x;
      const floatY = Math.cos(time * 0.6 + cSeed * 1.3) * 5.0 + this.parallax.y;

      // Helper to compute exact screen coordinates of any star in this constellation
      const getStarPos = (s) => {
        const base = this.getStarBaseXY(c, idx, s);
        const sSeed = s.x * 19.3 + s.y * 31.7;
        const microX = Math.sin(time * 1.1 + sSeed) * 1.4;
        const microY = Math.cos(time * 0.9 + sSeed) * 1.4;
        return {
          x: base.x + floatX + microX,
          y: base.y + floatY + microY
        };
      };

      // 0. Constellation Art (shown ONLY when clicked into Focus Mode)
      const artAlpha = isFocused ? fb : 0;
      if (artAlpha > 0.01 && typeof window.drawConstellationArt === 'function') {
        const camInfo = (isFocused && this.artEditMode)
          ? { showHandles: true, scale: camScale, tx: camTx, ty: camTy }
          : null;
        window.drawConstellationArt(this.ctx, c, getStarPos, artAlpha, camInfo);
      }

      // 1. Draw connecting lines with dynamic shimmer & activation pulses
      const inFocus = isFocused && fb > 0.2;
      c.lines.forEach(([startId, endId]) => {
        const s1 = c.stars.find(s => s.id === startId);
        const s2 = c.stars.find(s => s.id === endId);
        if (!s1 || !s2) return;

        const p1 = getStarPos(s1);
        const p2 = getStarPos(s2);

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);

        if (inFocus) {
          // Subtle delicate lines in Focus Mode so Constellation Art stays clearly visible
          this.ctx.strokeStyle = 'rgba(150, 215, 255, 0.34)';
          this.ctx.lineWidth = 0.85;
          this.ctx.shadowBlur = 0;
          this.ctx.stroke();
        } else if (isHovered) {
          // Energetic electric pulse along active lines
          this.ctx.strokeStyle = 'rgba(140, 225, 255, 0.95)';
          this.ctx.lineWidth = 1.6;
          this.ctx.shadowColor = 'rgba(100, 200, 255, 0.9)';
          this.ctx.shadowBlur = 10;
          this.ctx.stroke();

          // Animated energy pulse trace
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          this.ctx.lineWidth = 1.0;
          this.ctx.setLineDash([6, 14]);
          this.ctx.lineDashOffset = -time * 30;
          this.ctx.stroke();
          this.ctx.setLineDash([]);
        } else {
          // Gentle breathing starlight alpha
          const lineAlpha = 0.28 + Math.sin(time * 1.3 + (s1.x + s2.x) * 2.0) * 0.08;
          this.ctx.strokeStyle = `rgba(180, 215, 255, ${lineAlpha})`;
          this.ctx.lineWidth = 0.95;
          this.ctx.shadowBlur = 0;
          this.ctx.stroke();
        }
      });

      this.ctx.shadowBlur = 0;

      // 2. Draw star vertices with optical twinkling & diffraction spikes
      c.stars.forEach(s => {
        const pos = getStarPos(s);
        const isStarHovered = !inFocus && this.hoveredStar === s;
        const isSelectedStar = inFocus && this.selectedFocusStar === s;

        const isFeatured = s.featured !== undefined ? Boolean(s.featured) : (Number(s.mag || 1) >= 1.55);

        // Multi-frequency organic twinkle
        const twinkle = 1.0 + Math.sin(time * 2.4 + s.x * 7) * 0.16 + Math.cos(time * 1.6 + s.y * 5) * 0.09;
        const focusScale = isSelectedStar ? 1.15 : (inFocus ? 0.56 : 1.0);
        const radius = (s.mag * 1.8 + (isStarHovered || isSelectedStar ? 1.8 : (isHovered && !inFocus ? 0.9 : 0))) * twinkle * focusScale;

        // Only featured stars (or hovered/selected) get a prominent multi-layer aura; normal stars stay crisp
        if (isFeatured || isStarHovered || isSelectedStar || (isHovered && !inFocus)) {
          const glowMult = (isStarHovered || isSelectedStar) ? 5.0 : (isFeatured ? (inFocus ? 2.4 : 4.2) : 2.2);
          const glowRadius = radius * glowMult;
          const grad = this.ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, glowRadius);
          const starCol = s.color || '#d2ebff';
          grad.addColorStop(
            0,
            isSelectedStar
              ? 'rgba(253, 224, 71, 0.98)'
              : isStarHovered
              ? 'rgba(255, 225, 160, 0.95)'
              : (inFocus ? 'rgba(200, 232, 255, 0.34)' : starCol)
          );
          grad.addColorStop(0.35, isFeatured && !inFocus ? 'rgba(210, 235, 255, 0.22)' : 'rgba(180, 225, 255, 0.08)');
          grad.addColorStop(1, 'rgba(180, 225, 255, 0)');

          this.ctx.beginPath();
          this.ctx.arc(pos.x, pos.y, glowRadius, 0, Math.PI * 2);
          this.ctx.fillStyle = grad;
          this.ctx.fill();
        }

        // Pinpoint sharp core
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, Math.max(inFocus ? 0.9 : 1.15, radius * 0.72), 0, Math.PI * 2);
        this.ctx.fillStyle = isStarHovered ? '#ffffff' : (s.color || '#ffffff');
        this.ctx.fill();

        // Featured stars get diffraction spikes (normal stars remain clean dots)
        if (isFeatured || isStarHovered || isSelectedStar) {
          const spikeLen = (radius * (isFeatured ? 2.8 : 2.1)) * (1.0 + Math.sin(time * 3.0 + s.x) * 0.15);
          const spikeAlpha = isStarHovered ? 0.88 : (inFocus ? 0.22 : 0.52);
          const spikeAngle = time * 0.08 + s.x;

          this.ctx.strokeStyle = `rgba(230, 245, 255, ${spikeAlpha})`;
          this.ctx.lineWidth = 0.85;

          // Horizontal & Vertical spike axes with gentle rotation
          for (let a = 0; a < 2; a++) {
            const rot = spikeAngle + (a * Math.PI / 2);
            const dx = Math.cos(rot) * spikeLen;
            const dy = Math.sin(rot) * spikeLen;

            this.ctx.beginPath();
            this.ctx.moveTo(pos.x - dx, pos.y - dy);
            this.ctx.lineTo(pos.x + dx, pos.y + dy);
            this.ctx.stroke();
          }
        }

        // Selected star highlight ring & label in Focus Mode
        if (isSelectedStar) {
          this.ctx.save();
          const pulseR = 11 + Math.sin(time * 4.2) * 2.2;
          this.ctx.strokeStyle = 'rgba(253, 224, 71, 0.92)';
          this.ctx.lineWidth = 1.6;
          this.ctx.beginPath();
          this.ctx.arc(pos.x, pos.y, pulseR, 0, Math.PI * 2);
          this.ctx.stroke();

          this.ctx.font = '600 12px "Space Grotesk", "Noto Sans Thai", sans-serif';
          this.ctx.fillStyle = '#fde68a';
          this.ctx.textAlign = 'left';
          this.ctx.fillText(s.label || s.id, pos.x + 15, pos.y - 4);
          this.ctx.restore();
        }

        // Star Labels: On constellation hover, show only prominent stars (with starFact) or the directly hovered star
        if (s.label && c.hoverAlpha > 0.03 && (Boolean(s.starFact) || isStarHovered)) {
          this.ctx.font = isStarHovered
            ? '600 11.5px "Space Grotesk", "Noto Sans Thai", sans-serif'
            : '500 10px "Space Grotesk", "Noto Sans Thai", sans-serif';
          this.ctx.fillStyle = isStarHovered
            ? `rgba(255, 255, 255, ${Math.min(1.0, c.hoverAlpha * 1.2)})`
            : `rgba(215, 240, 255, ${c.hoverAlpha * 0.9})`;
          this.ctx.textAlign = 'left';
          this.ctx.fillText(s.label, pos.x + 7, pos.y - 4);
        }
      });

      // 3. Constellation Name Label (smoothly drifts with the constellation)
      if (c.labelPos) {
        const lp = this.getLabelBaseXY(c, idx);
        const lx = lp.x + floatX;
        const ly = lp.y + floatY;

        this.ctx.font = isHovered
          ? '600 12.5px "Space Grotesk", "Noto Sans Thai", sans-serif'
          : '500 11px "Space Grotesk", "Noto Sans Thai", sans-serif';
        this.ctx.fillStyle = isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.72)';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(c.name, lx, ly);
      }
      this.ctx.restore();
    });
    this.ctx.restore();

    // Draw direct on-image transform handles when artEditMode is ON
    if (this.focusedConstellation && this.artEditMode && window._activeArtScreenBox) {
      const box = window._activeArtScreenBox;
      const [tl, tr, br, bl] = box.corners;
      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      this.ctx.lineWidth = 1.4;
      this.ctx.setLineDash([6, 5]);
      this.ctx.beginPath();
      this.ctx.moveTo(tl.x, tl.y);
      this.ctx.lineTo(tr.x, tr.y);
      this.ctx.lineTo(br.x, br.y);
      this.ctx.lineTo(bl.x, bl.y);
      this.ctx.closePath();
      this.ctx.stroke();

      // Top rotate stem
      this.ctx.setLineDash([]);
      this.ctx.beginPath();
      this.ctx.moveTo(box.topMid.x, box.topMid.y);
      this.ctx.lineTo(box.rotHandle.x, box.rotHandle.y);
      this.ctx.stroke();

      // Edge stretch handles (cyan squares for X/Y stretch)
      if (box.edges) {
        box.edges.forEach(pt => {
          this.ctx.beginPath();
          this.ctx.rect(pt.x - 5, pt.y - 5, 10, 10);
          this.ctx.fillStyle = '#7dd3fc';
          this.ctx.fill();
          this.ctx.strokeStyle = '#0f172a';
          this.ctx.lineWidth = 1.5;
          this.ctx.stroke();
        });
      }

      // Corner resize handles
      box.corners.forEach(pt => {
        this.ctx.beginPath();
        this.ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#38bdf8';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      });

      // Top rotate handle (gold)
      this.ctx.beginPath();
      this.ctx.arc(box.rotHandle.x, box.rotHandle.y, 7, 0, Math.PI * 2);
      this.ctx.fillStyle = '#fde68a';
      this.ctx.fill();
      this.ctx.strokeStyle = '#0f172a';
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
      this.ctx.restore();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ConstellationSkyMap('constellations-canvas');
});
