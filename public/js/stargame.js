/**
 * Star Game — Magical Wand & Constellation Creator
 * Inspired by Magical Wands ("Creating Constellations").
 *
 * Modes:
 * 1. Free Wand (Create): Tap/click to place glowing stars or drag to weave
 *    stardust trails & luminous constellation lines.
 * 2. Challenge (Game): Trace and connect faint guide stars to complete real
 *    constellations (Orion, Ursa Major, Cassiopeia, Taurus, Leo, Scorpius, Cygnus, Aries),
 *    earning points and unlocking Arabic/Thai astronomical lore.
 *
 * Features:
 * - Synthesized Web Audio celestial chimes (zero external assets, toggleable)
 * - 4-point star sparkle particle physics
 * - Wand palette selector & PNG artwork export
 * - Full mouse + iPad touch support
 */

class StarGame {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Mode & State
    this.mode = 'create'; // 'create' | 'challenge'
    this.soundEnabled = true;
    this.audioCtx = null;

    // Wand color palettes
    this.palettes = {
      celestial: { primary: '#ffffff', glow: 'rgba(186, 230, 253, 0.9)', line: 'rgba(224, 242, 254, 0.55)' },
      gold: { primary: '#fde68a', glow: 'rgba(251, 191, 36, 0.85)', line: 'rgba(253, 224, 71, 0.55)' },
      cyan: { primary: '#67e8f9', glow: 'rgba(34, 211, 238, 0.85)', line: 'rgba(103, 232, 249, 0.55)' },
      violet: { primary: '#ddd6fe', glow: 'rgba(167, 139, 250, 0.85)', line: 'rgba(196, 181, 253, 0.55)' },
      custom: { primary: '#ffffff', glow: 'rgba(255, 255, 255, 0.85)', line: 'rgba(255, 255, 255, 0.55)' }
    };
    this.activePalette = 'celestial';

    // Background ambient stars
    this.bgStars = [];
    // Free-create user stars & edges
    this.userStars = [];
    this.userEdges = []; // pairs of indices [i, j]
    this.lastPlacedIdx = null;
    this.isDrawing = false;
    this.pointer = { x: -999, y: -999, active: false };

    // Sparkle particles & Shooting stars
    this.particles = [];
    this.shootingStars = [];

    // Hand Tracking (MediaPipe Hands in browser)
    this.handEnabled = false;
    this.showCamBg = true;
    this.videoEl = document.getElementById('sg-webcam');
    this.handsModel = null;
    this.camStream = null;
    this.handGesture = 'IDLE';
    this.prevHandGesture = 'IDLE';
    this.handSmooth = { x: null, y: null };
    this.handDwell = { anchorX: null, anchorY: null, startTime: 0, progress: 0, locked: false, placedOnce: false };
    this.handBusy = false;

    // Challenge mode data (normalized 0..1 coordinates centered in play area)
    this.challenges = [
      {
        "name": "Ursa Major (Big Dipper)",
        "nameAr": "الدب الأكبر / بنات نع",
        "nameTh": "กลุ่มดาวหมีใหญ่ (ดาวกระบวยใหญ่ / ดาวจระเข้)",
        "fact": "กลุ่มดาวที่คุ้นเคยที่สุดบนซีกฟ้าเหนือ ดาวชี้ทิศสองดวงหน้า (Dubhe & Merak) ชี้ตรงไปยังดาวเหนือเสมอ ในดาราศาสตร์อาหรับเรียกดารากระบวยทั้งสี่ว่า 'บะนาต นะอ์ช'",
        "nodes": [
          {
            "x": 0.74,
            "y": 0.358
          },
          {
            "x": 0.722,
            "y": 0.543
          },
          {
            "x": 0.574,
            "y": 0.562
          },
          {
            "x": 0.592,
            "y": 0.395
          },
          {
            "x": 0.463,
            "y": 0.432
          },
          {
            "x": 0.352,
            "y": 0.395
          },
          {
            "x": 0.26,
            "y": 0.506
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            0
          ],
          [
            3,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            6
          ]
        ]
      },
      {
        "name": "Ursa Minor (Polaris)",
        "nameAr": "الدب الأصغر / الجدي",
        "nameTh": "กลุ่มดาวหมีเล็ก (ดาวเหนือ)",
        "fact": "ศูนย์กลางแห่งการหมุนของท้องฟ้าซีกเหนือ มี 'ดาวเหนือ' (Polaris) เป็นหมุดยึดทิศเหนือแม่นยำตลอดกาล ชาวมุสลิมโบราณใช้ดาวเหนือเป็นหลักสำคัญในการหาทิศกิบลัต (ทิศสู่มักกะฮ์)",
        "nodes": [
          {
            "x": 0.71,
            "y": 0.22
          },
          {
            "x": 0.56,
            "y": 0.37
          },
          {
            "x": 0.44,
            "y": 0.49
          },
          {
            "x": 0.29,
            "y": 0.43
          },
          {
            "x": 0.32,
            "y": 0.64
          },
          {
            "x": 0.47,
            "y": 0.7
          },
          {
            "x": 0.44,
            "y": 0.49
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            2
          ]
        ]
      },
      {
        "name": "Cassiopeia",
        "nameAr": "ذات الكرسي",
        "nameTh": "กลุ่มดาวค้างคาว (แคสสิโอเปีย)",
        "fact": "กลุ่มดาวรูปตัว W อันโด่งดังบนฟ้าทิศเหนือ ดาวหลัก 5 ดวงเรียงตัวเป็นเอกลักษณ์ อาหรับโบราณเรียกว่า 'ซาต อัล-กุรซีย์' (สตรีบนบัลลังก์)",
        "nodes": [
          {
            "x": 0.26,
            "y": 0.409
          },
          {
            "x": 0.363,
            "y": 0.529
          },
          {
            "x": 0.5,
            "y": 0.409
          },
          {
            "x": 0.62,
            "y": 0.511
          },
          {
            "x": 0.74,
            "y": 0.391
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "name": "Cygnus (Northern Cross)",
        "nameAr": "الدجاجة",
        "nameTh": "กลุ่มดาวหงส์ (กางเขนเหนือ)",
        "fact": "กลุ่มดาวหงส์โบยบินกลางทางช้างเผือก มีดาวเอก เดเนบ (Deneb) ยอดแห่งสามเหลี่ยมฤดูร้อน และดาวคู่สีอัญมณี อัลบิเรโอ (Albireo)",
        "nodes": [
          {
            "x": 0.555,
            "y": 0.22
          },
          {
            "x": 0.489,
            "y": 0.438
          },
          {
            "x": 0.402,
            "y": 0.7
          },
          {
            "x": 0.685,
            "y": 0.504
          },
          {
            "x": 0.315,
            "y": 0.395
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            4,
            1
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "name": "Pegasus",
        "nameAr": "الفرس الأعظم",
        "nameTh": "กลุ่มดาวม้าบิน (สี่เหลี่ยมเปกาซัส)",
        "fact": "กลุ่มดาวสี่เหลี่ยมม้าบินอันโดดเด่นกลางเวหา อาหรับเรียกว่า 'อัล-ฟะร็อส อัล-อะอ์ซ็อม' (ม้าผู้ยิ่งใหญ่)",
        "nodes": [
          {
            "x": 0.32,
            "y": 0.25
          },
          {
            "x": 0.26,
            "y": 0.61
          },
          {
            "x": 0.71,
            "y": 0.67
          },
          {
            "x": 0.74,
            "y": 0.31
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            0
          ]
        ]
      },
      {
        "name": "Aquila",
        "nameAr": "العقاب",
        "nameTh": "กลุ่มดาวนกอินทรี",
        "fact": "กลุ่มดาวนกอินทรี มีดาวเอก อัลแทร์ (Altair) ดาวสีขาวเจิดจ้า หนึ่งในสามดาวฤดูร้อน อาหรับเรียกว่า 'อัล-นัสร์ อัล-ฏออิร' (นกอินทรีผู้โผบิน)",
        "nodes": [
          {
            "x": 0.466,
            "y": 0.289
          },
          {
            "x": 0.26,
            "y": 0.631
          },
          {
            "x": 0.74,
            "y": 0.426
          }
        ],
        "edges": [
          [
            1,
            0
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "name": "Taurus",
        "nameAr": "الثور",
        "nameTh": "กลุ่มดาววัว",
        "fact": "ราศีพฤษภ มีดาวดวงตาวัวสีส้มแดง อัลเดบารัน (Aldebaran) และ กระจุกดาวลูกไก่ (Pleiades/Thurayya) กวีอาหรับโบราณยกย่องให้เป็นกลุ่มดาวที่งดงามที่สุด",
        "nodes": [
          {
            "x": 0.429,
            "y": 0.22
          },
          {
            "x": 0.712,
            "y": 0.333
          },
          {
            "x": 0.627,
            "y": 0.587
          },
          {
            "x": 0.486,
            "y": 0.7
          },
          {
            "x": 0.288,
            "y": 0.474
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "name": "Gemini",
        "nameAr": "التوأمان",
        "nameTh": "กลุ่มดาวคนคู่",
        "fact": "ราศีเมถุน สถิต ณ จุดสูงสุดทางเหนือของสุริยวิถี มีดาวคู่แฝดสว่างเด่นคือ พอลลักซ์ (Pollux) ดาวยักษ์สีส้ม และ คาสเตอร์ (Castor) ระบบดาว 6 ดวง",
        "nodes": [
          {
            "x": 0.431,
            "y": 0.22
          },
          {
            "x": 0.591,
            "y": 0.266
          },
          {
            "x": 0.546,
            "y": 0.494
          },
          {
            "x": 0.363,
            "y": 0.449
          },
          {
            "x": 0.409,
            "y": 0.7
          },
          {
            "x": 0.637,
            "y": 0.654
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            0,
            3
          ],
          [
            1,
            2
          ],
          [
            3,
            4
          ],
          [
            2,
            5
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "name": "Orion",
        "nameAr": "الجوزاء / الجبار",
        "nameTh": "กลุ่มดาวนายพราน",
        "fact": "ราชาแห่งกลุ่มดาวบนท้องฟ้า มีดาวยักษ์แดงเบเทลจุส (Betelgeuse) ดาวยักษ์ฟ้าไรเจล (Rigel) และเข็มขัดนายพรานสามดวง (ดาวไถ) ชื่ออาหรับคือ 'อัล-เญาซาอ์'",
        "nodes": [
          {
            "x": 0.508,
            "y": 0.22
          },
          {
            "x": 0.396,
            "y": 0.3
          },
          {
            "x": 0.604,
            "y": 0.316
          },
          {
            "x": 0.476,
            "y": 0.46
          },
          {
            "x": 0.508,
            "y": 0.47
          },
          {
            "x": 0.54,
            "y": 0.476
          },
          {
            "x": 0.428,
            "y": 0.684
          },
          {
            "x": 0.594,
            "y": 0.7
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            5
          ],
          [
            3,
            6
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ]
        ]
      },
      {
        "name": "Canis Major (Sirius)",
        "nameAr": "الكلب الأكبر / الشعرى اليمانية",
        "nameTh": "กลุ่มดาวสุนัขใหญ่ (ดาวซิริอุส)",
        "fact": "มี 'ดาวซิริอุส' ดาวฤกษ์ที่สว่างที่สุดบนท้องฟ้ายามราตรี เป็นดาวดวงเดียวที่พระองค์อัลลอฮ์ทรงระบุพระนามไว้ในอัลกุรอาน (สูเราะฮ์อันนัจญม์ 53:49: 'และแท้จริง พระองค์ทรงเป็นพระเจ้าแห่งดาวซิริอุส')",
        "nodes": [
          {
            "x": 0.5,
            "y": 0.22
          },
          {
            "x": 0.36,
            "y": 0.3
          },
          {
            "x": 0.54,
            "y": 0.56
          },
          {
            "x": 0.44,
            "y": 0.66
          },
          {
            "x": 0.64,
            "y": 0.7
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "name": "Leo",
        "nameAr": "الأسد",
        "nameTh": "กลุ่มดาวสิงโต",
        "fact": "ราศีสิงห์อันสง่างาม มีดาวเอกสีน้ำเงินขาว เรกูลัส (Regulus) หรือ 'ก็อลบ์ อัล-อะซัด' (หัวใจแห่งสิงโต) และแนวเคียวโค้งแผงคอสิงโต",
        "nodes": [
          {
            "x": 0.404,
            "y": 0.352
          },
          {
            "x": 0.332,
            "y": 0.28
          },
          {
            "x": 0.26,
            "y": 0.304
          },
          {
            "x": 0.332,
            "y": 0.64
          },
          {
            "x": 0.62,
            "y": 0.4
          },
          {
            "x": 0.572,
            "y": 0.592
          },
          {
            "x": 0.74,
            "y": 0.472
          }
        ],
        "edges": [
          [
            2,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            3
          ],
          [
            5,
            6
          ]
        ]
      },
      {
        "name": "Virgo",
        "nameAr": "العذراء",
        "nameTh": "กลุ่มดาวหญิงสาว",
        "fact": "ราศีกันย์ กลุ่มดาวจักรราศีที่ใหญ่ที่สุด มีดาวเอกสีฟ้าขาวเพชร สปิกา (Spica) สื่อถึงรวงข้าวแห่งความอุดมสมบูรณ์ อาหรับเรียกว่า อัส-ซิมาก อัล-อะอ์ซัล",
        "nodes": [
          {
            "x": 0.524,
            "y": 0.22
          },
          {
            "x": 0.428,
            "y": 0.412
          },
          {
            "x": 0.332,
            "y": 0.34
          },
          {
            "x": 0.62,
            "y": 0.364
          },
          {
            "x": 0.668,
            "y": 0.556
          },
          {
            "x": 0.548,
            "y": 0.7
          }
        ],
        "edges": [
          [
            2,
            1
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "name": "Sagittarius (The Teapot)",
        "nameAr": "الرامي / القوس",
        "nameTh": "กลุ่มดาวคนยิงธนู (กาน้ำชา)",
        "fact": "ราศีธนู รูปทรงกาน้ำชาชี้ตรงสู่ใจกลางดาราจักรทางช้างเผือก (Galactic Center) ที่มีหลุมดำมวลยิ่งยวด ซาจิททาเรียส เอ*",
        "nodes": [
          {
            "x": 0.486,
            "y": 0.262
          },
          {
            "x": 0.401,
            "y": 0.432
          },
          {
            "x": 0.345,
            "y": 0.658
          },
          {
            "x": 0.26,
            "y": 0.488
          },
          {
            "x": 0.74,
            "y": 0.347
          },
          {
            "x": 0.655,
            "y": 0.629
          },
          {
            "x": 0.599,
            "y": 0.46
          }
        ],
        "edges": [
          [
            3,
            1
          ],
          [
            1,
            0
          ],
          [
            1,
            2
          ],
          [
            0,
            4
          ],
          [
            4,
            6
          ],
          [
            6,
            5
          ],
          [
            5,
            2
          ],
          [
            1,
            6
          ]
        ]
      },
      {
        "name": "Scorpius",
        "nameAr": "العقرب",
        "nameTh": "กลุ่มดาวแมงป่อง",
        "fact": "ราศีพิจิก หนึ่งในกลุ่มดาวที่ทรงพลังและเด่นชัดที่สุด มีดาวเอกสีแดงเพลิง แอนทาเรส (Antares) 'หัวใจแห่งแมงป่อง' และแนวดวงดาวโค้งเป็นหางและเหล็กใน",
        "nodes": [
          {
            "x": 0.362,
            "y": 0.22
          },
          {
            "x": 0.325,
            "y": 0.294
          },
          {
            "x": 0.417,
            "y": 0.386
          },
          {
            "x": 0.491,
            "y": 0.515
          },
          {
            "x": 0.565,
            "y": 0.626
          },
          {
            "x": 0.638,
            "y": 0.7
          },
          {
            "x": 0.675,
            "y": 0.645
          }
        ],
        "edges": [
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            6
          ],
          [
            0,
            1
          ]
        ]
      },
      {
        "name": "Aries",
        "nameAr": "الحمل",
        "nameTh": "กลุ่มดาวแกะ",
        "fact": "ปฐมบทแห่ง 12 จักรราศี มีดาวเอกคือ ฮามัล (Hamal) ในอดีตจุดวิษุวัตฤดูใบไม้ผลิเคยสถิตอยู่ในกลุ่มดาวนี้",
        "nodes": [
          {
            "x": 0.26,
            "y": 0.22
          },
          {
            "x": 0.548,
            "y": 0.46
          },
          {
            "x": 0.74,
            "y": 0.7
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ]
        ]
      },
      {
        "name": "Libra",
        "nameAr": "الميزان",
        "nameTh": "กลุ่มดาวคันชั่ง",
        "fact": "ราศีตุล สัญลักษณ์แห่งความยุติธรรมและความสมดุล ดาวเอก ซูเบเนสชามาลี มีประกายเหลือบเขียวมรกตจางๆ",
        "nodes": [
          {
            "x": 0.485,
            "y": 0.22
          },
          {
            "x": 0.335,
            "y": 0.52
          },
          {
            "x": 0.665,
            "y": 0.4
          },
          {
            "x": 0.605,
            "y": 0.7
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "name": "Cancer",
        "nameAr": "السرطان",
        "nameTh": "กลุ่มดาวปู",
        "fact": "ราศีกรกฎ ใจกลางมีกระจุกดาวรวงผึ้ง (Beehive Cluster / M44) ที่นักดาราศาสตร์อาหรับเรียกว่า อัล-มะอ์ลัฟ",
        "nodes": [
          {
            "x": 0.5,
            "y": 0.22
          },
          {
            "x": 0.5,
            "y": 0.389
          },
          {
            "x": 0.483,
            "y": 0.531
          },
          {
            "x": 0.669,
            "y": 0.672
          },
          {
            "x": 0.331,
            "y": 0.7
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "name": "Capricornus",
        "nameAr": "الجدي",
        "nameTh": "กลุ่มดาวมังกร",
        "fact": "ราศีมกร รูปร่างคล้ายสามเหลี่ยมหัวกลับหรือแพะทะเล โดดเด่นในท้องฟ้าซีกใต้ช่วงปลายปี",
        "nodes": [
          {
            "x": 0.26,
            "y": 0.279
          },
          {
            "x": 0.337,
            "y": 0.383
          },
          {
            "x": 0.492,
            "y": 0.641
          },
          {
            "x": 0.647,
            "y": 0.434
          },
          {
            "x": 0.74,
            "y": 0.279
          }
        ],
        "edges": [
          [
            0,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "name": "Aquarius",
        "nameAr": "الدلو",
        "nameTh": "กลุ่มดาวคนแบกหม้อน้ำ",
        "fact": "ราศีกุมภ์ หนึ่งในกลุ่มดาวจักรราศีที่เก่าแก่ที่สุด แทนสายน้ำและฤดูฝนแห่งอารยธรรมโบราณ",
        "nodes": [
          {
            "x": 0.458,
            "y": 0.262
          },
          {
            "x": 0.26,
            "y": 0.404
          },
          {
            "x": 0.627,
            "y": 0.347
          },
          {
            "x": 0.74,
            "y": 0.629
          },
          {
            "x": 0.373,
            "y": 0.658
          }
        ],
        "edges": [
          [
            1,
            0
          ],
          [
            0,
            2
          ],
          [
            2,
            3
          ],
          [
            1,
            4
          ]
        ]
      },
      {
        "name": "Pisces",
        "nameAr": "الحوت",
        "nameTh": "กลุ่มดาวปลา",
        "fact": "ราศีมีน รูปตัว V ของปลาสองตัวที่ผูกติดกันด้วยสายเชือก ณ ดาวอัลรีชา (Alrescha)",
        "nodes": [
          {
            "x": 0.524,
            "y": 0.64
          },
          {
            "x": 0.74,
            "y": 0.28
          },
          {
            "x": 0.654,
            "y": 0.462
          },
          {
            "x": 0.308,
            "y": 0.328
          },
          {
            "x": 0.26,
            "y": 0.448
          },
          {
            "x": 0.38,
            "y": 0.482
          }
        ],
        "edges": [
          [
            1,
            2
          ],
          [
            2,
            0
          ],
          [
            0,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            5
          ]
        ]
      }
    ];

    this.challengeIdx = Math.floor(Math.random() * this.challenges.length);
    this._challengesShuffled = false;
    this.completedEdges = new Set();
    this.activeChallengeNode = null;
    this.score = 0;
    this.challengeSolved = false;

    this.resize();
    this.initBgStars();
    this.bindEvents();
    this.bindUI();
    this.updateHUD();
    this.syncChallengesFromDB();
    this.animate();
  }

  convertConstellationsToChallenges(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.forEach((c) => {
      const stars = Array.isArray(c.stars) ? c.stars : [];
      const lines = Array.isArray(c.lines) ? c.lines : [];
      if (stars.length < 2 || lines.length < 1) return;

      const idToIdx = new Map();
      stars.forEach((s, idx) => idToIdx.set(s.id, idx));

      const edges = [];
      lines.forEach(([id1, id2]) => {
        const a = idToIdx.get(id1);
        const b = idToIdx.get(id2);
        if (a !== undefined && b !== undefined && a !== b) {
          edges.push([a, b]);
        }
      });
      if (!edges.length) return;

      const xs = stars.map((s) => Number(s.x) || 0);
      const ys = stars.map((s) => Number(s.y) || 0);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const span = Math.max(2, maxX - minX, maxY - minY);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      const nodes = stars.map((s) => ({
        x: +(0.5 + ((Number(s.x) - cx) / span) * 0.52).toFixed(4),
        y: +(0.5 + ((Number(s.y) - cy) / span) * 0.52).toFixed(4),
        label: s.label || s.nameTh || s.nameAr || ''
      }));

      out.push({
        name: c.name || 'Constellation',
        nameAr: c.nameAr || '',
        nameTh: c.nameTh || '',
        fact: c.fact || '',
        nodes,
        edges
      });
    });
    return out;
  }

  async syncChallengesFromDB() {
    const apply = (list) => {
      const converted = this.convertConstellationsToChallenges(list);
      if (!converted.length) return;
      // Fisher-Yates shuffle so Challenge order is randomized on entry
      for (let i = converted.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [converted[i], converted[j]] = [converted[j], converted[i]];
      }
      if (!this._challengesShuffled || this.completedEdges.size === 0) {
        this.challenges = converted;
        this.challengeIdx = Math.floor(Math.random() * this.challenges.length);
        this._challengesShuffled = true;
      }
      if (this.mode === 'challenge' && this.completedEdges.size === 0) {
        this.updateHUD();
      }
    };

    try {
      const raw = localStorage.getItem('iac_cache_9f2a');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.constellations) && parsed.constellations.length) {
          apply(parsed.constellations);
        }
      }
    } catch (_) {}

    try {
      if (window.IACSupabase && typeof window.IACSupabase.fetchAllData === 'function') {
        const cloud = await window.IACSupabase.fetchAllData();
        if (cloud && Array.isArray(cloud.constellations) && cloud.constellations.length) {
          apply(cloud.constellations);
        }
      }
    } catch (_) {}
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  initBgStars() {
    this.bgStars = [];
    const count = Math.min(220, Math.floor((this.width * this.height) / 6500));
    for (let i = 0; i < count; i++) {
      this.bgStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.5 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.03
      });
    }
  }

  playChime(freq = 587.33, duration = 0.45) {
    if (!this.soundEnabled) return;
    try {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.audioCtx = new AudioContext();
      }
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) { }
  }

  spawnSparkles(x, y, count = 6, burst = false) {
    const pal = this.palettes[this.activePalette];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 0.8 + Math.random() * 3.2 : 0.2 + Math.random() * 1.1;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0 : 0.25),
        size: burst ? 2.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.8,
        alpha: 1,
        decay: burst ? 0.018 + Math.random() * 0.015 : 0.025 + Math.random() * 0.02,
        color: pal.primary,
        glow: pal.glow,
        isCross: Math.random() > 0.45
      });
    }
  }

  getChallengeScreenNodes() {
    const ch = this.challenges[this.challengeIdx];
    const padX = Math.min(120, this.width * 0.1);
    const padTop = 100;
    const padBottom = 150;
    const usableW = Math.max(240, this.width - padX * 2);
    const usableH = Math.max(240, this.height - padTop - padBottom);
    const size = Math.min(usableW, usableH * 1.25);
    const ox = (this.width - size) / 2;
    const oy = padTop + (usableH - size * 0.85) / 2;

    return ch.nodes.map(n => ({
      x: ox + n.x * size,
      y: oy + n.y * size * 0.85
    }));
  }

  edgeKey(a, b) {
    return a < b ? `${a}-${b}` : `${b}-${a}`;
  }

  placeUserStar(x, y) {
    // Snap to existing star if close
    for (let i = 0; i < this.userStars.length; i++) {
      const s = this.userStars[i];
      if (Math.hypot(s.x - x, s.y - y) < 34) {
        if (this.lastPlacedIdx === i) {
          // Second mark on the same star ends the current group so next star starts fresh
          this.lastPlacedIdx = null;
          this.spawnSparkles(s.x, s.y, 10, true);
          this.playChime(440.0, 0.3);
          this.updateHUD();
          return;
        }
        if (this.lastPlacedIdx !== null) {
          this.addUserEdge(this.lastPlacedIdx, i);
        }
        this.lastPlacedIdx = i;
        this.spawnSparkles(s.x, s.y, 12, true);
        this.playChime(659.25, 0.4);
        this.updateHUD();
        return;
      }
    }

    const newIdx = this.userStars.length;
    this.userStars.push({
      x,
      y,
      r: 3 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      color: this.palettes[this.activePalette].primary,
      glow: this.palettes[this.activePalette].glow
    });

    if (this.lastPlacedIdx !== null) {
      this.addUserEdge(this.lastPlacedIdx, newIdx);
    }
    this.lastPlacedIdx = newIdx;
    this.spawnSparkles(x, y, 16, true);

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = pentatonic[newIdx % pentatonic.length];
    this.playChime(freq, 0.5);
    this.updateHUD();
  }

  addUserEdge(a, b) {
    const exists = this.userEdges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
    if (!exists && a !== b) {
      const pal = this.palettes[this.activePalette];
      this.userEdges.push([a, b, pal.line, pal.glow]);
    }
  }

  handleChallengePointer(x, y, isDown) {
    if (this.challengeSolved) return;
    const ch = this.challenges[this.challengeIdx];
    const nodes = this.getChallengeScreenNodes();

    let hitIdx = null;
    for (let i = 0; i < nodes.length; i++) {
      if (Math.hypot(nodes[i].x - x, nodes[i].y - y) < 28) {
        hitIdx = i;
        break;
      }
    }

    if (hitIdx === null) return;

    if (isDown) {
      this.activeChallengeNode = hitIdx;
      this.spawnSparkles(nodes[hitIdx].x, nodes[hitIdx].y, 8, true);
      this.playChime(523.25, 0.25);
      return;
    }

    if (this.activeChallengeNode !== null && this.activeChallengeNode !== hitIdx) {
      const a = this.activeChallengeNode;
      const b = hitIdx;
      const isValidEdge = ch.edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
      const key = this.edgeKey(a, b);

      if (isValidEdge && !this.completedEdges.has(key)) {
        this.completedEdges.add(key);
        this.activeChallengeNode = hitIdx;
        this.spawnSparkles(nodes[hitIdx].x, nodes[hitIdx].y, 16, true);
        const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];
        this.playChime(notes[this.completedEdges.size % notes.length], 0.5);
        this.updateHUD();

        if (this.completedEdges.size === ch.edges.length) {
          this.onChallengeComplete();
        }
      } else if (isValidEdge) {
        // Move along already-completed node smoothly
        this.activeChallengeNode = hitIdx;
      }
    }
  }

  onChallengeComplete() {
    this.challengeSolved = true;
    this.activeChallengeNode = null;
    this.score += 100;

    const nodes = this.getChallengeScreenNodes();
    nodes.forEach((n, idx) => {
      setTimeout(() => {
        this.spawnSparkles(n.x, n.y, 18, true);
      }, idx * 55);
    });

    // Chord arpeggio
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playChime(f, 0.7), i * 85);
    });

    this.updateHUD();
  }

  nextChallenge() {
    this.challengeIdx = (this.challengeIdx + 1) % this.challenges.length;
    this.completedEdges.clear();
    this.activeChallengeNode = null;
    this.challengeSolved = false;
    this.updateHUD();
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.initBgStars();
    });

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      const pos = getPos(e);
      this.pointer = { x: pos.x, y: pos.y, active: true };
      this.isDrawing = true;

      if (this.mode === 'create') {
        this.placeUserStar(pos.x, pos.y);
      } else {
        this.handleChallengePointer(pos.x, pos.y, true);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      this.pointer = { x: pos.x, y: pos.y, active: true };
      this.spawnSparkles(pos.x, pos.y, this.isDrawing ? 4 : 1, false);

      if (this.isDrawing && this.mode === 'challenge') {
        this.handleChallengePointer(pos.x, pos.y, false);
      }
    });

    const endPointer = () => {
      this.isDrawing = false;
      this.activeChallengeNode = null;
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('pointerleave', () => {
      this.pointer.active = false;
      endPointer();
    });

    // Double click in Create mode breaks the chain so you can start a new constellation nearby
    this.canvas.addEventListener('dblclick', () => {
      if (this.mode === 'create') {
        this.lastPlacedIdx = null;
      }
    });
  }

  bindUI() {
    const modeBtns = document.querySelectorAll('.sg-mode-btn');
    const paletteBtns = document.querySelectorAll('.sg-swatch-btn');
    const undoBtn = document.getElementById('sg-undo-btn');
    const newChainBtn = document.getElementById('sg-break-btn');
    const clearBtn = document.getElementById('sg-clear-btn');
    const nextBtn = document.getElementById('sg-next-btn');
    const soundBtn = document.getElementById('sg-sound-btn');
    const saveBtn = document.getElementById('sg-save-btn');

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-mode');
        if (m === this.mode) return;
        this.mode = m;
        modeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === m));
        this.activeChallengeNode = null;
        this.lastPlacedIdx = null;
        if (m === 'challenge' && this.challenges.length > 1) {
          let nextIdx = Math.floor(Math.random() * this.challenges.length);
          if (nextIdx === this.challengeIdx) {
            nextIdx = (nextIdx + 1) % this.challenges.length;
          }
          this.challengeIdx = nextIdx;
          this.completedEdges.clear();
          this.challengeSolved = false;
        }
        this.updateHUD();
      });
    });

    const colorPicker = document.getElementById('sg-color-picker');
    const customColorWrap = document.getElementById('sg-custom-color-wrap');

    paletteBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.activePalette = btn.getAttribute('data-palette');
        paletteBtns.forEach(b => b.classList.toggle('active', b === btn));
        if (customColorWrap) customColorWrap.classList.remove('active');
      });
    });

    if (colorPicker) {
      const applyCustomHex = (hex) => {
        const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#ffffff';
        const r = parseInt(clean.slice(1, 3), 16);
        const g = parseInt(clean.slice(3, 5), 16);
        const b = parseInt(clean.slice(5, 7), 16);
        this.palettes.custom = {
          primary: clean,
          glow: `rgba(${r}, ${g}, ${b}, 0.88)`,
          line: `rgba(${r}, ${g}, ${b}, 0.58)`
        };
        this.activePalette = 'custom';
        paletteBtns.forEach(btn => btn.classList.remove('active'));
        if (customColorWrap) {
          customColorWrap.classList.add('active');
          customColorWrap.style.background = clean;
        }
      };
      colorPicker.addEventListener('input', (e) => applyCustomHex(e.target.value));
      colorPicker.addEventListener('change', (e) => applyCustomHex(e.target.value));
    }

    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        if (this.mode !== 'create' || this.userStars.length === 0) return;
        const removedIdx = this.userStars.length - 1;
        this.userStars.pop();
        this.userEdges = this.userEdges.filter(([a, b]) => a !== removedIdx && b !== removedIdx);
        this.lastPlacedIdx = this.userStars.length > 0 ? this.userStars.length - 1 : null;
        this.updateHUD();
      });
    }

    if (newChainBtn) {
      newChainBtn.addEventListener('click', () => {
        this.lastPlacedIdx = null;
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (this.mode === 'create') {
          this.releaseShootingStars();
        } else {
          this.completedEdges.clear();
          this.activeChallengeNode = null;
          this.challengeSolved = false;
          this.updateHUD();
        }
      });
    }

    const handBtn = document.getElementById('sg-hand-btn');
    const camBgBtn = document.getElementById('sg-cam-bg-btn');
    const guideModal = document.getElementById('sg-guide-modal');
    const helpBtn = document.getElementById('sg-help-btn');
    const guideClose = document.getElementById('sg-guide-close');
    const guideStart = document.getElementById('sg-guide-start');
    const openGuide = () => {
      if (guideModal) guideModal.classList.add('open');
    };
    const closeGuide = () => {
      if (guideModal) guideModal.classList.remove('open');
    };
    if (handBtn) {
      handBtn.addEventListener('click', () => {
        const turningOn = !this.handEnabled;
        this.toggleHandWand();
        if (turningOn) openGuide();
      });
    }
    if (camBgBtn) {
      camBgBtn.addEventListener('click', () => {
        this.showCamBg = !this.showCamBg;
        camBgBtn.classList.toggle('active', this.showCamBg);
      });
    }

    if (helpBtn) helpBtn.addEventListener('click', openGuide);
    if (guideClose) guideClose.addEventListener('click', closeGuide);
    if (guideStart) guideStart.addEventListener('click', closeGuide);
    if (guideModal) {
      guideModal.addEventListener('click', (e) => {
        if (e.target === guideModal) closeGuide();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeGuide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.nextChallenge());
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        this.soundEnabled = !this.soundEnabled;
        soundBtn.classList.toggle('muted', !this.soundEnabled);
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'constellation-wand.png';
        link.href = this.canvas.toDataURL('image/png');
        link.click();
      });
    }
  }

  updateHUD() {
    const createTools = document.getElementById('sg-create-tools');
    const challengeCard = document.getElementById('sg-challenge-card');
    const statusText = document.getElementById('sg-status-text');
    const chTitle = document.getElementById('sg-ch-title');
    const chSub = document.getElementById('sg-ch-sub');
    const chFact = document.getElementById('sg-ch-fact');
    const chProgress = document.getElementById('sg-ch-progress');
    const scoreEl = document.getElementById('sg-score');
    const nextBtn = document.getElementById('sg-next-btn');

    if (createTools) createTools.style.display = this.mode === 'create' ? 'inline-flex' : 'none';
    if (challengeCard) challengeCard.classList.toggle('visible', this.mode === 'challenge');
    if (scoreEl) scoreEl.textContent = String(this.score);

    if (this.mode === 'create') {
      if (statusText) {
        if (this.handEnabled) {
          const gestureText = {
            POINT: 'ชี้นิ้ว: เล็งตำแหน่ง (ค้างนิ่ง 0.6 วิ เพื่อวางดาว)',
            OPEN: 'แบมือ: ปล่อยดาวตก',
            IDLE: 'กำมือ: พักการตามนิ้ว • ชูนิ้วชี้เพื่อเริ่มเล็งใหม่'
          }[this.handGesture] || 'Hand Wand กำลังทำงาน';
          statusText.textContent = `${gestureText} (${this.userStars.length} ดวง)`;
        } else {
          statusText.textContent = `แตะบนท้องฟ้าเพื่อวางดาว (${this.userStars.length} ดวง) • ลากเพื่อโปรยละอองดาว • ดับเบิลคลิกเพื่อเริ่มกลุ่มใหม่`;
        }
      }
    } else {
      const ch = this.challenges[this.challengeIdx];
      if (chTitle) {
        chTitle.textContent = this.challengeSolved
          ? `${ch.name} (${ch.nameTh})`
          : 'Mystery Constellation (ทายชื่อกลุ่มดาว)';
      }
      if (chSub) chSub.textContent = this.challengeSolved ? ch.nameAr : '؟';
      if (chProgress) chProgress.textContent = `${this.completedEdges.size} / ${ch.edges.length} lines`;
      if (chFact) {
        chFact.textContent = this.challengeSolved
          ? ch.fact
          : 'ลากเส้นเชื่อมจุดดาวให้ครบก่อน เพื่อเปิดเฉลยชื่อและข้อมูลกลุ่มดาว';
      }
      if (nextBtn) nextBtn.classList.toggle('highlight', this.challengeSolved);
      if (statusText) {
        statusText.textContent = this.challengeSolved
          ? `ต่อกลุ่มดาวสำเร็จ: ${ch.nameTh || ch.name}`
          : 'ลากเชื่อมจุดดาวจางๆ ตามลำดับเพื่อเปิดภาพกลุ่มดาว';
      }
    }
  }

  async toggleHandWand() {
    const handBtn = document.getElementById('sg-hand-btn');
    const camBgBtn = document.getElementById('sg-cam-bg-btn');
    const statusText = document.getElementById('sg-status-text');

    if (this.handEnabled) {
      this.handEnabled = false;
      this.handGesture = 'IDLE';
      this.prevHandGesture = 'IDLE';
      this.pointer.active = false;
      if (this.camStream) {
        this.camStream.getTracks().forEach(t => t.stop());
        this.camStream = null;
      }
      if (handBtn) handBtn.classList.remove('active');
      if (camBgBtn) camBgBtn.style.display = 'none';
      this.updateHUD();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (statusText) statusText.textContent = 'Camera requires HTTPS or localhost';
      return;
    }

    if (typeof window.Hands === 'undefined') {
      if (statusText) statusText.textContent = 'Hand tracking library failed to load';
      return;
    }

    try {
      if (statusText) statusText.textContent = 'Starting camera & hand tracking...';
      this.camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      this.videoEl.srcObject = this.camStream;
      await this.videoEl.play();

      if (!this.handsModel) {
        const isTouchDevice = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;
        this.handsModel = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });
        this.handsModel.setOptions({
          maxNumHands: 1,
          modelComplexity: isTouchDevice ? 0 : 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6
        });
        this.handsModel.onResults((res) => this.onHandResults(res));
      }

      this.handEnabled = true;
      this.handSmooth = { x: null, y: null };
      if (handBtn) handBtn.classList.add('active');
      if (camBgBtn) camBgBtn.style.display = 'inline-flex';
      this.updateHUD();
      this.processHandFrame();
    } catch (_) {
      if (statusText) statusText.textContent = 'Camera permission denied or unavailable';
    }
  }

  async processHandFrame() {
    if (!this.handEnabled) return;
    if (this.videoEl && this.videoEl.readyState >= 2 && !this.handBusy && this.handsModel) {
      this.handBusy = true;
      try {
        await this.handsModel.send({ image: this.videoEl });
      } catch (_) { }
      this.handBusy = false;
    }
    requestAnimationFrame(() => this.processHandFrame());
  }

  detectHandGesture(lm) {
    const wrist = lm[0];
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const indexUp = d(wrist, lm[8]) > d(wrist, lm[6]) * 1.08;
    const middleUp = d(wrist, lm[12]) > d(wrist, lm[10]) * 1.12;
    const ringUp = d(wrist, lm[16]) > d(wrist, lm[14]) * 1.12;
    const pinkyUp = d(wrist, lm[20]) > d(wrist, lm[18]) * 1.12;

    const count = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;
    if (count >= 4) return 'OPEN';
    if (indexUp && !middleUp && !ringUp) return 'POINT';
    return 'IDLE';
  }

  onHandResults(results) {
    if (!this.handEnabled) return;
    const lms = results.multiHandLandmarks;
    if (!lms || !lms.length) {
      this.handGesture = 'IDLE';
      this.prevHandGesture = 'IDLE';
      this.pointer.active = false;
      this.handSmooth = { x: null, y: null };
      this.handDwell = { anchorX: null, anchorY: null, startTime: 0, progress: 0, locked: false, placedOnce: false };
      this.updateHUD();
      return;
    }

    const lm = lms[0];
    this.handGesture = this.detectHandGesture(lm);

    if (this.handGesture === 'IDLE') {
      // Fist / closed hand: stop following finger and hide wand pointer until index finger is raised again
      this.pointer.active = false;
      this.handSmooth = { x: null, y: null };
      this.handDwell = { anchorX: null, anchorY: null, startTime: 0, progress: 0, locked: false, placedOnce: false };
      if (this.prevHandGesture !== this.handGesture) {
        this.updateHUD();
      }
      this.prevHandGesture = this.handGesture;
      return;
    }

    // Mirror X coordinate so moving hand right moves wand right
    const rawX = (1 - lm[8].x) * this.width;
    const rawY = lm[8].y * this.height;
    if (this.handSmooth.x === null) {
      this.handSmooth.x = rawX;
      this.handSmooth.y = rawY;
    } else {
      this.handSmooth.x = this.handSmooth.x * 0.65 + rawX * 0.35;
      this.handSmooth.y = this.handSmooth.y * 0.65 + rawY * 0.35;
    }

    const tx = this.handSmooth.x;
    const ty = this.handSmooth.y;
    this.pointer = { x: tx, y: ty, active: true };

    if (this.handGesture === 'POINT') {
      this.spawnSparkles(tx, ty, 2, false);
      if (this.mode === 'challenge') {
        this.handleChallengePointer(tx, ty, this.prevHandGesture !== 'POINT');
      }

      // Index-finger dwell-to-place (hold still 600ms to place star; keep holding 850ms more to end group)
      const now = performance.now();
      const movedFar = this.handDwell.anchorX === null ||
        Math.hypot(tx - this.handDwell.anchorX, ty - this.handDwell.anchorY) > 26;

      if (movedFar) {
        this.handDwell = { anchorX: tx, anchorY: ty, startTime: now, progress: 0, locked: false, placedOnce: false };
      } else if (!this.handDwell.locked) {
        const duration = this.handDwell.placedOnce ? 850 : 600;
        this.handDwell.progress = Math.min(1, (now - this.handDwell.startTime) / duration);
        if (this.handDwell.progress >= 1) {
          if (this.mode === 'create') {
            this.placeUserStar(this.handDwell.anchorX, this.handDwell.anchorY);
            if (!this.handDwell.placedOnce && this.lastPlacedIdx !== null) {
              // Allow holding a second time at the same spot to end the current group
              this.handDwell.placedOnce = true;
              this.handDwell.startTime = now;
              this.handDwell.progress = 0;
            } else {
              this.handDwell.locked = true;
              this.handDwell.progress = 0;
            }
          } else {
            this.handleChallengePointer(this.handDwell.anchorX, this.handDwell.anchorY, true);
            this.handDwell.locked = true;
            this.handDwell.progress = 0;
          }
        }
      }
    } else if (this.handGesture === 'OPEN') {
      this.handDwell = { anchorX: null, anchorY: null, startTime: 0, progress: 0, locked: false, placedOnce: false };
      if (this.userStars.length > 0) {
        this.releaseShootingStars();
      }
    } else {
      this.handDwell = { anchorX: null, anchorY: null, startTime: 0, progress: 0, locked: false, placedOnce: false };
    }

    if (this.prevHandGesture !== this.handGesture) {
      this.updateHUD();
    }
    this.prevHandGesture = this.handGesture;
  }

  releaseShootingStars() {
    if (!this.userStars.length) return;
    for (const s of this.userStars) {
      const angle = -(0.18 + Math.random() * 0.45) * Math.PI;
      const speed = 13 + Math.random() * 11;
      const dirX = Math.random() > 0.5 ? 1 : -1;
      this.shootingStars.push({
        x: s.x,
        y: s.y,
        vx: Math.cos(angle) * speed * dirX,
        vy: -Math.abs(Math.sin(angle)) * speed * 0.6 + 2.5,
        trail: [{ x: s.x, y: s.y }],
        alpha: 1,
        color: s.color,
        glow: s.glow,
        r: s.r
      });
    }
    this.userStars = [];
    this.userEdges = [];
    this.lastPlacedIdx = null;

    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playChime(f, 0.65), i * 75);
    });
    this.updateHUD();
  }

  drawStarNode(x, y, r, color, glow, alpha = 1) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;

    const grad = ctx.createRadialGradient(x, y, 0, x, y, r * 4.2);
    grad.addColorStop(0, color);
    grad.addColorStop(0.35, glow);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp core + subtle 4-point flare
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - r * 2.2, y);
    ctx.lineTo(x + r * 2.2, y);
    ctx.moveTo(x, y - r * 2.2);
    ctx.lineTo(x, y + r * 2.2);
    ctx.stroke();

    ctx.restore();
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const ctx = this.ctx;
    ctx.fillStyle = '#030508';
    ctx.fillRect(0, 0, this.width, this.height);

    // Optional faint mirrored webcam silhouette when Hand Wand is active
    if (this.handEnabled && this.showCamBg && this.videoEl && this.videoEl.readyState >= 2) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.translate(this.width, 0);
      ctx.scale(-1, 1);
      const vw = this.videoEl.videoWidth || 1280;
      const vh = this.videoEl.videoHeight || 720;
      const scale = Math.max(this.width / vw, this.height / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.drawImage(this.videoEl, (this.width - dw) / 2, (this.height - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Subtle cosmic radial glow
    const bgGlow = ctx.createRadialGradient(
      this.width * 0.5, this.height * 0.45, 20,
      this.width * 0.5, this.height * 0.45, Math.max(this.width, this.height) * 0.65
    );
    bgGlow.addColorStop(0, 'rgba(18, 28, 52, 0.35)');
    bgGlow.addColorStop(1, 'rgba(3, 5, 8, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, this.width, this.height);

    // Background twinkling stars
    for (const s of this.bgStars) {
      s.phase += s.speed;
      const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const pal = this.palettes[this.activePalette];

    if (this.mode === 'create') {
      // Draw user constellation edges (each edge keeps the color active when drawn)
      ctx.lineWidth = 1.6;
      ctx.shadowBlur = 8;
      for (const [a, b, lineColor, glowColor] of this.userEdges) {
        const s1 = this.userStars[a];
        const s2 = this.userStars[b];
        if (s1 && s2) {
          ctx.strokeStyle = lineColor || pal.line;
          ctx.shadowColor = glowColor || pal.glow;
          ctx.beginPath();
          ctx.moveTo(s1.x, s1.y);
          ctx.lineTo(s2.x, s2.y);
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;

      // Preview elastic wand line to cursor
      if (this.lastPlacedIdx !== null && this.pointer.active) {
        const last = this.userStars[this.lastPlacedIdx];
        if (last) {
          ctx.save();
          ctx.setLineDash([4, 6]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(last.x, last.y);
          ctx.lineTo(this.pointer.x, this.pointer.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw user stars
      for (const s of this.userStars) {
        s.phase += 0.04;
        const pulse = 0.85 + 0.15 * Math.sin(s.phase);
        this.drawStarNode(s.x, s.y, s.r * pulse, s.color, s.glow, 1);
      }
    } else {
      // CHALLENGE MODE
      const ch = this.challenges[this.challengeIdx];
      const nodes = this.getChallengeScreenNodes();

      // Faint guide lines
      ctx.save();
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const [a, b] of ch.edges) {
        ctx.moveTo(nodes[a].x, nodes[a].y);
        ctx.lineTo(nodes[b].x, nodes[b].y);
      }
      ctx.stroke();
      ctx.restore();

      // Completed bright edges
      ctx.save();
      ctx.strokeStyle = this.challengeSolved ? '#7dd3fc' : pal.line;
      ctx.lineWidth = this.challengeSolved ? 2.4 : 2.0;
      ctx.shadowColor = this.challengeSolved ? 'rgba(125, 211, 252, 0.9)' : pal.glow;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (const [a, b] of ch.edges) {
        if (this.completedEdges.has(this.edgeKey(a, b))) {
          ctx.moveTo(nodes[a].x, nodes[a].y);
          ctx.lineTo(nodes[b].x, nodes[b].y);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Active elastic drag line
      if (this.activeChallengeNode !== null && this.pointer.active && !this.challengeSolved) {
        const origin = nodes[this.activeChallengeNode];
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(this.pointer.x, this.pointer.y);
        ctx.stroke();
        ctx.restore();
      }

      // Guide & lit nodes
      nodes.forEach((n, idx) => {
        const isLit = ch.edges.some(([a, b]) =>
          (a === idx || b === idx) && this.completedEdges.has(this.edgeKey(a, b))
        );
        if (isLit || this.challengeSolved) {
          this.drawStarNode(n.x, n.y, 4.2, pal.primary, pal.glow, 1);
        } else {
          this.drawStarNode(n.x, n.y, 3.0, '#cbd5e1', 'rgba(148, 163, 184, 0.5)', 0.65);
        }
      });
    }

    // Update & render shooting stars (launched by Open Palm)
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.trail.push({ x: st.x, y: st.y });
      if (st.trail.length > 18) st.trail.shift();
      st.alpha -= 0.022;

      if (
        st.alpha <= 0 ||
        st.x < -150 || st.x > this.width + 150 ||
        st.y < -150 || st.y > this.height + 150
      ) {
        this.shootingStars.splice(i, 1);
        continue;
      }

      for (let j = 1; j < st.trail.length; j++) {
        const frac = (j / st.trail.length) * st.alpha;
        ctx.save();
        ctx.globalAlpha = frac * 0.85;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = Math.max(1, 3 * frac);
        ctx.beginPath();
        ctx.moveTo(st.trail[j - 1].x, st.trail[j - 1].y);
        ctx.lineTo(st.trail[j].x, st.trail[j].y);
        ctx.stroke();
        ctx.restore();
      }
      this.drawStarNode(st.x, st.y, st.r * 1.1, st.color, st.glow, Math.max(0, st.alpha));
    }

    // Update & render sparkle particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 6;
      if (p.isCross) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x - p.size, p.y);
        ctx.lineTo(p.x + p.size, p.y);
        ctx.moveTo(p.x, p.y - p.size);
        ctx.lineTo(p.x, p.y + p.size);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Glowing Wand Tip at cursor + dwell-to-place progress ring
    if (this.pointer.active) {
      this.drawStarNode(this.pointer.x, this.pointer.y, 2.2, '#ffffff', pal.glow, 0.9);
      if (this.handEnabled && this.handDwell.progress > 0.04) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(this.pointer.x, this.pointer.y, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = pal.primary;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(
          this.pointer.x,
          this.pointer.y,
          16,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * this.handDwell.progress
        );
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new StarGame('stargame-canvas');
});
