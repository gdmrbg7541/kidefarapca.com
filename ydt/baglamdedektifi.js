// Soruları her açılışta farklı sıraya koyan fonksiyon
function shuffleQuestions(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
       let questions = [
    {
        fullTr: "Arapça dersi az önce bitti.",
        words: [
            { ar: "انتهى", tr: "Bitti", hk: "اِنْتَهَى" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "اللغة", tr: "Dili", hk: "اَللُّغَةِ" },
            { ar: "العربية", tr: "Arap", hk: "اَلعَرَبِيَّةِ" },
            { ar: "قبل", tr: "Önce", hk: "قَبْلَ" },
            { ar: "قليل", tr: "Az", hk: "قَلِيلٍ" }
        ],
        targetIndex: 1,
        options: [
            { ar: "دَرَسَ", correct: false, features: ["Zaman kavramı barındırır", "İçinde gizli bir özne vardır", "Fiil formundadır"], type: "Fiil (Mazi)" },
            { ar: "دَرْسُ", correct: true, features: ["Cümlenin öznesidir (Fail)", "İsim tamlamasının ilk öğesidir"], type: "İsim (Mastar)" }
        ]
    },
    {
        fullTr: "Sosyal medya siteleri dünyada yaygınlaştı.",
        words: [
            { ar: "انتشرت", tr: "Yaygınlaştı", hk: "اِنْتَشَرَتْ" },
            { ar: "مواقع", tr: "Siteleri", hk: "مَوَاقِعُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الاجتماعي", tr: "Sosyal", hk: "اَلاجْتِمَاعِيِّ" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "العالم", tr: "Dünya", hk: "اَلعَالَمِ" }
        ],
        targetIndex: 2,
        options: [
            { ar: "التواصل", correct: true, features: ["İsim tamlamasının parçasıdır", "Mastar formundadır"], type: "İsim" },
            { ar: "تواصل", correct: false, features: ["Geçmiş zaman bildirir", "Eylem odaklıdır"], type: "Fiil" }
        ]
    },
    {
        fullTr: "Türkiye en büyük bağışçı devlet olmaya devam ediyor.",
        words: [
            { ar: "تستمر", tr: "Devam ediyor", hk: "تَسْتَمِرُّ" },
            { ar: "تركيا", tr: "Türkiye", hk: "تُرْكِيَا" },
            { ar: "في", tr: "olmakta", hk: "فِي" },
            { ar: "كونها", tr: "olması", hk: "كَوْنِهَا" },
            { ar: "أكبر", tr: "En büyük", hk: "أَكْبَرَ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 5,
        options: [
            { ar: "دولةٍ", correct: true, features: ["Dişildir (Müennes)", "Sıfat tamlaması kurar"], type: "İsim" },
            { ar: "دول", correct: false, features: ["Çoğul formdadır", "Cümle tekil bir özne beklemektedir"], type: "Çoğul İsim" }
        ]
    },
    {
        fullTr: "Teknoloji insana büyük bir yardım sundu.",
        words: [
            { ar: "قدمت", tr: "Sundu", hk: "قَدَّمَتِ" },
            { ar: "التكنولوجيا", tr: "Teknoloji", hk: "اَلتِّكْنُولُوجِيَا" },
            { ar: "_______", hk: "_______", tr: "???" },
            { ar: "كبيرا", tr: "Büyük", hk: "كَبِيرًا" },
            { ar: "للإنسان", tr: "İnsana", hk: "لِلْإِنْسَانِ" }
        ],
        targetIndex: 2,
        options: [
            { ar: "عونا", correct: true, features: ["Yardım/Destek anlamındadır", "Nesne (Meful) konumundadır"], type: "İsim" },
            { ar: "عاون", correct: false, features: ["Yardım etti anlamındadır", "Zaman kavramı taşır"], type: "Fiil" }
        ]
    },
    {
        fullTr: "Bireyler bazı açılardan birbirlerinden farklıdır.",
        words: [
            { ar: "يختلف", tr: "Farklıdır/Ayrışır", hk: "يَخْتَلِفُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "عن", tr: "-den", hk: "عَنْ" },
            { ar: "بعضهم", tr: "Birbirlerinden", hk: "بَعْضِهِمْ" }
        ],
        targetIndex: 1,
        options: [
            { ar: "الأفرادُ", correct: true, features: ["Cümlenin öznesidir (Fail)", "Çoğul bir isimdir"], type: "İsim (Çoğul)" },
            { ar: "فرد", correct: false, features: ["Tekil formdadır", "Genel bir topluluğu ifade etmez"], type: "İsim (Tekil)" }
        ]
    }, // Buradaki virgül ve parantez hataları düzeltildi
    {
        fullTr: "Öğrenci ödevi evde yazdı.",
        words: [
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الطالب", tr: "Öğrenci", hk: "اَلطَّالِبُ" },
            { ar: "الواجب", tr: "Ödevi", hk: "اَلوَاجِبَ" },
            { ar: "في", tr: "-", hk: "فِي" },
            { ar: "البيت", tr: "Evde", hk: "اَلبَيْتِ" }
        ],
        targetIndex: 0,
        options: [
            { ar: "كَتَبَ", correct: true, features: ["Etken çatılıdır", "Fail (Öğrenci) bellidir"], type: "Malum Fiil" },
            { ar: "كُتِبَ", correct: false, features: ["Edilgen çatılıdır", "Yazıldı anlamına gelir"], type: "Meçhul Fiil" }
        ]
    },
    {
        fullTr: "Okulun kapısı açıldı.",
        words: [
            { ar: "باب", tr: "Kapısı", hk: "بَابُ" },
            { ar: "المدرسة", tr: "Okulun", hk: "اَلمَدْرَسَةِ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 2,
        options: [
            { ar: "فَتَحَ", correct: false, features: ["Açtı anlamına gelir", "Etken yapılıdır"], type: "Malum Fiil" },
            { ar: "فُتِحَ", correct: true, features: ["Açıldı anlamına gelir", "Edilgen yapılıdır"], type: "Meçhul Fiil" }
        ]
    },
   {
        fullTr: "Düzenli spor yapmak kasları güçlendirir ve sağlığı korur.",
        words: [
            { ar: "تساعد", tr: "Yardımcı olur", hk: "تُسَاعِدُ" },
            { ar: "ممارسة", tr: "Yapmak", hk: "مُمَارَسَةُ" },
            { ar: "الرياضة", tr: "Spor", hk: "الرِّيَاضَةِ" },
            { ar: "على", tr: "-e", hk: "عَلَى" },
            { ar: "تقوية", tr: "Güçlendirmeye", hk: "تَقْوِيَةِ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "العضلاتِ", 
                correct: true, 
                features: ["İsim tamlamasının (Muzafun ileyh) parçasıdır", "Kaslar anlamına gelir", "Çoğuldur"], 
                type: "İsim" 
            },
            { 
                ar: "يُقوي", 
                correct: false, 
                features: ["Güçlendiriyor anlamında bir fiildir", "İsim tamlamasında yer alamaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Bilim ve teknoloji insana büyük bir yardım sundu.",
        words: [
            { ar: "إن", tr: "Şüphesiz", hk: "إِنَّ" },
            { ar: "العلم", tr: "Bilim", hk: "العِلْمَ" },
            { ar: "والتكنولوجيا", tr: "Teknoloji", hk: "وَالتِّكْنُولُوجِيَا" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "للإنسان", tr: "İnsana", hk: "لِلْإِنْسَانِ" },
            { ar: "عونا", tr: "Yardım", hk: "عَوْنًا" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "قدَّما", 
                correct: true, 
                features: ["İkil (Tesniye) çekimdir", "Bilim ve teknoloji (iki özne) için kullanılır", "Mazi fiildir"], 
                type: "Fiil (İkil)" 
            },
            { 
                ar: "قدَّم", 
                correct: false, 
                features: ["Tekil çekimdir", "İki özneye sahip cümle için uyumsuzdur"], 
                type: "Fiil (Tekil)" 
            }
        ]
    },
    {
        fullTr: "Kanser tedavisi tıp alanındaki en zor işlerden biridir.",
        words: [
            { ar: "يعد", tr: "Sayılır", hk: "يُعَدُّ" },
            { ar: "علاج", tr: "Tedavisi", hk: "عِلَاجُ" },
            { ar: "السرطان", tr: "Kanser", hk: "السَّرَطَانِ" },
            { ar: "من", tr: "-den", hk: "مِنْ" },
            { ar: "أصعب", tr: "En zor", hk: "أَصْعَبِ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "الأعمالِ", 
                correct: true, 
                features: ["Harf-i cerden sonra gelmiştir", "İşler/Görevler demektir", "Kırık çoğuldur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "عامل", 
                correct: false, 
                features: ["İşçi/Etken demektir", "Cümlenin bağlamına ve çoğul yapısına uymaz"], 
                type: "İsim (Tekil)" 
            }
        ]
    },
    {
        fullTr: "Eğitim süreci her toplumun ilerlemesi için temeldir.",
        words: [
            { ar: "تعتبر", tr: "Kabul edilir", hk: "تُعْتَبَرُ" },
            { ar: "عملية", tr: "Süreci", hk: "عَمَلِيَّةُ" },
            { ar: "التعليم", tr: "Eğitim", hk: "التَّعْلِيمِ" },
            { ar: "أساسا", tr: "Temel", hk: "أَسَاسًا" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "كل", tr: "Her", hk: "كُلِّ" },
            { ar: "مجتمع", tr: "Toplum", hk: "مُجْتَمَعٍ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "لتقدمِ", 
                correct: true, 
                features: ["'İçin' (Lam) harf-i ceri almıştır", "İlerleme/Gelişme anlamındadır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "يتقدم", 
                correct: false, 
                features: ["İlerliyor anlamında bir fiildir", "Başındaki harf-i cer ile kullanılamaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Modern çağda akıllı telefonlar çok gelişti.",
        words: [
            { ar: "تطورت", tr: "Gelişti", hk: "تَطَوَّرَتِ" },
            { ar: "الهواتف", tr: "Telefonlar", hk: "الهَوَاتِفُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "بشكل", tr: "Şekilde", hk: "بِشَكْلٍ" },
            { ar: "كبير", tr: "Büyük", hk: "كَبِيرٍ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "الذكيةُ", 
                correct: true, 
                features: ["Sıfat görevindedir", "Akıllı telefon tamlamasını tamamlar", "Dişildir (Akılsız çoğul sıfatı)"], 
                type: "Sıfat" 
            },
            { 
                ar: "ذكاء", 
                correct: false, 
                features: ["Zeka demektir", "Sıfat değil isimdir", "Cümlenin yapısına uymaz"], 
                type: "İsim" 
            }
        ]
    },
{
        fullTr: "Hava kirliliği insan sağlığı için tehlikeli hastalıklara neden olur.",
        words: [
            { ar: "يسبب", tr: "Neden olur", hk: "يُسَبِّبُ" },
            { ar: "تلوث", tr: "Kirliliği", hk: "تَلَوُّثُ" },
            { ar: "الهواء", tr: "Hava", hk: "الهَوَاءِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "خطيرة", tr: "Tehlikeli", hk: "خَطِيرَةً" },
            { ar: "للصحة", tr: "Sağlık için", hk: "لِلصِّحَّةِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "أمراضًا", 
                correct: true, 
                features: ["Nesne (Meful) konumundadır", "Hastalıklar demektir", "Tenvin almıştır"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "مريض", 
                correct: false, 
                features: ["Hasta (kişi) demektir", "Tekildir ve bağlama tam uymaz"], 
                type: "İsim (Tekil)" 
            }
        ]
    },
    {
        fullTr: "Vatan, insanların ait olduğu en kutsal mekandır.",
        words: [
            { ar: "الوطن", tr: "Vatan", hk: "الوَطَنُ" },
            { ar: "هو", tr: "-", hk: "هُوَ" },
            { ar: "المكان", tr: "Mekandır", hk: "المَكَانُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "ينتمي", tr: "Ait olduğu", hk: "يَنْتَمِي" },
            { ar: "إليه", tr: "Ona", hk: "إِلَيْهِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "الذي", 
                correct: true, 
                features: ["Müzekker (eril) ism-i mevsuldür", "Mekan kelimesini niteler"], 
                type: "İsm-i Mevsul" 
            },
            { 
                ar: "التي", 
                correct: false, 
                features: ["Müennes (dişil) ism-i mevsuldür", "Mekan kelimesiyle uyumsuzdur"], 
                type: "İsm-i Mevsul" 
            }
        ]
    },
    {
        fullTr: "Uzmanlar vücudu dinlendirmenin iyileşmeye büyük katkı sağladığını düşünüyor.",
        words: [
            { ar: "يعتقد", tr: "İnanıyor/Düşünüyor", hk: "يَعْتَقِدُ" },
            { ar: "الخبراء", tr: "Uzmanlar", hk: "الخُبَرَاءُ" },
            { ar: "أن", tr: "-diğini", hk: "أَنَّ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الجسد", tr: "Vücudu", hk: "الجَسَدِ" },
            { ar: "تساهم", tr: "Katkı sağlar", hk: "تُسَاهِمُ" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "الشفاء", tr: "İyileşme", hk: "الشِّفَاءِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "إراحةَ", 
                correct: true, 
                features: ["Dinlendirmek anlamında mastardır", "İnne'nin ismi olduğu için fethalıdır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "ارتاح", 
                correct: false, 
                features: ["Dinlendi anlamında bir fiildir", "Cümle yapısına isim gerektiği için uymaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Arap lehçelerini bilimsel bir şekilde yazıya dökmek çok karmaşıktır.",
        words: [
            { ar: "يعد", tr: "Sayılır/Kabul edilir", hk: "يُعَدُّ" },
            { ar: "تدوين", tr: "Yazıya dökmek", hk: "تَدْوِينُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "العربية", tr: "Arap", hk: "العَرَبِيَّةِ" },
            { ar: "أمرا", tr: "Bir iş", hk: "أَمْرًا" },
            { ar: "معقدا", tr: "Karmaşık", hk: "مُعَقَّدًا" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "اللهجاتِ", 
                correct: true, 
                features: ["Lehçeler demektir", "İsim tamlamasının ikinci öğesidir", "Çoğul isimdir"], 
                type: "İsim" 
            },
            { 
                ar: "لهجة", 
                correct: false, 
                features: ["Tekil lehçe demektir", "Genel bir durumu ifade ettiği için çoğul tercih edilmelidir"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Modern tıp, hastalıkların teşhisinde ileri teknolojiler kullanır.",
        words: [
            { ar: "يستخدم", tr: "Kullanır", hk: "يَسْتَخْدِمُ" },
            { ar: "الطب", tr: "Tıp", hk: "الطِّبُّ" },
            { ar: "الحديث", tr: "Modern", hk: "الحَدِيثُ" },
            { ar: "تقنيات", tr: "Teknolojiler", hk: "تِقْنِيَّاتٍ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "التشخيص", tr: "Teşhis", hk: "التَّشْخِيصِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "متطورةً", 
                correct: true, 
                features: ["Gelişmiş demektir", "Teknolojiler kelimesinin sıfatıdır", "Müenneslik uyumu vardır"], 
                type: "Sıfat" 
            },
            { 
                ar: "تطوير", 
                correct: false, 
                features: ["Geliştirmek anlamında bir mastardır", "Sıfat tamlamasına uymaz"], 
                type: "İsim" 
            }
        ]
    }, 
{
        fullTr: "Halk sağlığı, hükümetlerin öncelik vermesi gereken en önemli konulardan biridir.",
        words: [
            { ar: "تعد", tr: "Sayılır", hk: "تُعَدُّ" },
            { ar: "الصحة", tr: "Sağlık", hk: "الصِّحَّةُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "من", tr: "-den", hk: "مِنْ" },
            { ar: "أهم", tr: "En önemli", hk: "أَهَمِّ" },
            { ar: "الأولويات", tr: "Öncelikler", hk: "الأَوْلَوِيَّاتِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "العامَّةُ", 
                correct: true, 
                features: ["Sıfat görevindedir", "Sağlık (Es-Sıhha) kelimesini niteler", "Belirlidir (Marife)"], 
                type: "Sıfat" 
            },
            { 
                ar: "عامّ", 
                correct: false, 
                features: ["Genel demektir ancak müzekkerdir", "Müennes olan Sıhha kelimesiyle uyumsuzdur"], 
                type: "Sıfat (Müzekker)" 
            }
        ]
    },
    {
        fullTr: "Düzenli yürüyüş yapmak kalp hastalıkları riskini azaltır.",
        words: [
            { ar: "يقلل", tr: "Azaltır", hk: "يُقَلِّلُ" },
            { ar: "المشي", tr: "Yürüyüş", hk: "المَشْيُ" },
            { ar: "المنتظم", tr: "Düzenli", hk: "المُنْتَظَمُ" },
            { ar: "من", tr: "...", hk: "مِنْ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أصابة", tr: "Yakalanma", hk: "إِصَابَةِ" },
            { ar: "بالقلب", tr: "Kalp (hastalığına)", hk: "بِالْقَلْبِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "خطرِ", 
                correct: true, 
                features: ["Risk/Tehlike demektir", "Harf-i cerden sonra geldiği için mecrurdur"], 
                type: "İsim" 
            },
            { 
                ar: "خطير", 
                correct: false, 
                features: ["Tehlikeli demektir", "Sıfat formundadır, buraya isim gereklidir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Dijital dönüşüm iş dünyasında büyük değişikliklere yol açtı.",
        words: [
            { ar: "أدى", tr: "Yol açtı", hk: "أَدَّى" },
            { ar: "التحول", tr: "Dönüşüm", hk: "التَّحَوُّلُ" },
            { ar: "الرقمي", tr: "Dijital", hk: "الرَّقْمِيُّ" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "تغيرات", tr: "Değişiklikler", hk: "تَغَيُّرَاتٍ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "جذريةٍ", 
                correct: true, 
                features: ["Köklü/Radikal demektir", "Değişiklikler kelimesinin sıfatıdır"], 
                type: "Sıfat" 
            },
            { 
                ar: "جذر", 
                correct: false, 
                features: ["Kök demektir", "İsim formundadır, sıfat olarak kullanılamaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Hurma, yüksek oranda şeker içerdiği için ölçülü tüketilmelidir.",
        words: [
            { ar: "يحتوي", tr: "İçerir", hk: "يَحْتَوِي" },
            { ar: "التمر", tr: "Hurma", hk: "التَّمْرُ" },
            { ar: "على", tr: "...", hk: "عَلَى" },
            { ar: "نسبة", tr: "Oran", hk: "نِسْبَةٍ" },
            { ar: "عالية", tr: "Yüksek", hk: "عَالِيَةٍ" },
            { ar: "من", tr: "-den", hk: "مِن" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "السُّكرياتِ", 
                correct: true, 
                features: ["Şekerler/Karbonhidratlar demektir", "Çoğul isimdir"], 
                type: "İsim" 
            },
            { 
                ar: "سكر", 
                correct: false, 
                features: ["Şeker demektir", "Genel bir kategoriyi ifade etmek için çoğul tercih edilir"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "İşlenmiş gıdalar çocukların sağlığını olumsuz etkiler.",
        words: [
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الأغذية", tr: "Gıdalar", hk: "الأَغْذِيَةُ" },
            { ar: "المصنعة", tr: "İşlenmiş", hk: "المُصَنَّعَةُ" },
            { ar: "على", tr: "üzerinde", hk: "عَلَى" },
            { ar: "صحة", tr: "Sağlık", hk: "صِحَّةِ" },
            { ar: "الأطفال", tr: "Çocuklar", hk: "الأَطْفَالِ" }
        ],
        targetIndex: 0,
        options: [
            { 
                ar: "تُؤثِّرُ", 
                correct: true, 
                features: ["Etkiler demektir", "Gıdalar (akılsız çoğul) olduğu için fiil müennes tekil gelir"], 
                type: "Muzari Fiil" 
            },
            { 
                ar: "يُؤثِّرُ", 
                correct: false, 
                features: ["Müzekker çekimdir", "Özne akılsız çoğul olduğu için gramer hatasıdır"], 
                type: "Muzari Fiil" 
            }
        ]
    },
{
        fullTr: "Vücut için gerekli enerjiyi sağlamak amacıyla kahvaltı öğününe önem verilmelidir.",
        words: [
            { ar: "يجب", tr: "Gereklidir", hk: "يَجِبُ" },
            { ar: "الاهتمام", tr: "Önem vermek", hk: "الاهْتِمَامُ" },
            { ar: "بوجبة", tr: "Öğününe", hk: "بِوَجْبَةِ" },
            { ar: "الإفطار", tr: "Kahvaltı", hk: "الإِفْطَارِ" },
            { ar: "لأنها", tr: "Çünkü o", hk: "لِأَنَّهَا" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الجسم", tr: "Vücudu", hk: "الجَسَدَ" },
            { ar: "بالطاقة", tr: "Enerji ile", hk: "بِالطَّاقَةِ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "تُزوِّدُ", 
                correct: true, 
                features: ["Sağlar/Donatır demektir", "Kahvaltı öğününe (müennes) dönen zamirle uyumludur"], 
                type: "Muzari Fiil" 
            },
            { 
                ar: "تزويد", 
                correct: false, 
                features: ["Sağlamak/Donatmak anlamında mastardır", "Cümlede fiil yüklemine ihtiyaç vardır"], 
                type: "İsim (Mastar)" 
            }
        ]
    },
    {
        fullTr: "Küresel ısınma buzulların erimesine yol açan ciddi bir sorundur.",
        words: [
            { ar: "الاحتباس", tr: "Isınma", hk: "الاحْتِبَاسُ" },
            { ar: "الحراري", tr: "Küresel/Isıl", hk: "الحَرَارِيُّ" },
            { ar: "مشكلة", tr: "Sorundur", hk: "مُشْكِلَةٌ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "تؤدي", tr: "Yol açan", hk: "تُؤَدِّي" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "ذوبان", tr: "Erimesine", hk: "ذَوَبَانِ" },
            { ar: "الجليد", tr: "Buzulların", hk: "الجَلِيدِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "خَطيرةٌ", 
                correct: true, 
                features: ["Tehlikeli/Ciddi demektir", "Sorun (Müşkile) kelimesinin sıfatıdır", "Müennes gelmiştir"], 
                type: "Sıfat" 
            },
            { 
                ar: "خطر", 
                correct: false, 
                features: ["Tehlike demektir", "İsim formundadır, sıfat olarak kullanılamaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Eğitimciler çocukların becerilerini geliştirmek için yeni yöntemler arıyorlar.",
        words: [
            { ar: "يبحث", tr: "Arıyor", hk: "يَبْحَثُ" },
            { ar: "المربون", tr: "Eğitimciler", hk: "المُرَبُّونَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "وسائل", tr: "Yöntemler/Yollar", hk: "وَسَائِلَ" },
            { ar: "جديدة", tr: "Yeni", hk: "جَدِيدَةٍ" },
            { ar: "لتطوير", tr: "Geliştirmek için", hk: "لِتَطْوِيرِ" },
            { ar: "مهارات", tr: "Becerilerini", hk: "مَهَارَاتِ" },
            { ar: "الأطفال", tr: "Çocukların", hk: "الأَطْفَالِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "عَنْ", 
                correct: true, 
                features: ["Aramak (Behase) fiili ile kullanılan harf-i cerdir"], 
                type: "Harf-i Cer" 
            },
            { 
                ar: "فِي", 
                correct: false, 
                features: ["İçinde demektir", "Behase fiili ile 'bir şeyi aramak' anlamında kullanılmaz"], 
                type: "Harf-i Cer" 
            }
        ]
    },
    {
        fullTr: "Laboratuvar testleri hastalığın teşhis edilmesinde temel bir rol oynar.",
        words: [
            { ar: "تلعب", tr: "Oynar", hk: "تَلْعَبُ" },
            { ar: "الفحوصات", tr: "Testler", hk: "الفُحُوصَاتُ" },
            { ar: "المخبرية", tr: "Laboratuvar", hk: "المِخْبَرِيَّةُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أساسيا", tr: "Temel", hk: "أَسَاسِيًّا" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "تحديد", tr: "Belirlenmesinde", hk: "تَحْدِيدِ" },
            { ar: "المرض", tr: "Hastalığın", hk: "المَرَضِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "دَوْرًا", 
                correct: true, 
                features: ["Rol demektir", "Nesne (Meful) konumunda olduğu için fethalıdır"], 
                type: "İsim" 
            },
            { 
                ar: "دار", 
                correct: false, 
                features: ["Ev veya dönmek anlamlarına gelir", "Bağlamla alakası yoktur"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Birçok uzman yapay zekanın gelecekte dünyayı değiştireceğine inanıyor.",
        words: [
            { ar: "يعتقد", tr: "İnanıyor", hk: "يَعْتَقِدُ" },
            { ar: "كثيرون", tr: "Birçokları", hk: "كَثِيرُونَ" },
            { ar: "أن", tr: "-diğine", hk: "أَنَّ" },
            { ar: "الذكاء", tr: "Zeka", hk: "الذَّكَاءَ" },
            { ar: "الاصطناعي", tr: "Yapay", hk: "الاصْطِنَاعِيَّ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "العالم", tr: "Dünyayı", hk: "العَالَمَ" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "المستقبل", tr: "Gelecek", hk: "المُسْتَقْبَلِ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "سَيُغيِّرُ", 
                correct: true, 
                features: ["Gelecek zaman ekidir (Se-)", "Değiştirecek anlamındadır"], 
                type: "Muzari Fiil (Gelecek)" 
            },
            { 
                ar: "تغير", 
                correct: false, 
                features: ["Değişim/Değişmek anlamındadır", "Zaman ve şahıs eki eksiktir"], 
                type: "İsim/Fiil Karmaşası" 
            }
        ]
    },
{
        fullTr: "Düzenli spor yapmak sadece vücut için değil, aynı zamanda zihin için de faydalıdır.",
        words: [
            { ar: "الرياضة", tr: "Spor", hk: "الرِّيَاضَةُ" },
            { ar: "مفيدة", tr: "Faydalıdır", hk: "مُفِيدَةٌ" },
            { ar: "ليس", tr: "Değil", hk: "لَيْسَ" },
            { ar: "للجسم", tr: "Vücut için", hk: "لِلْجَسَدِ" },
            { ar: "فقط", tr: "Sadece", hk: "فَقَطْ" },
            { ar: "بل", tr: "Bilakis/Aynı zamanda", hk: "بَلْ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أيضاً", tr: "De/Da", hk: "أَيْضاً" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "لِلْعَقْلِ", 
                correct: true, 
                features: ["Zihin/Akıl için demektir", "Harf-i cer (Lam) almıştır", "Cisim-Zihin karşıtlığına uygundur"], 
                type: "İsim" 
            },
            { 
                ar: "عقلي", 
                correct: false, 
                features: ["Zihinsel demektir", "Sıfat formundadır", "Cümledeki yapısal paralelliğe uymaz"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Geçmişte insanlar bilgiye ulaşmak için kütüphanelere giderlerdi.",
        words: [
            { ar: "كان", tr: "İdi (-dı)", hk: "كَانَ" },
            { ar: "الناس", tr: "İnsanlar", hk: "النَّاسُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "المكتبات", tr: "Kütüphaneler", hk: "المَكْتَبَاتِ" },
            { ar: "للحصول", tr: "Ulaşmak için", hk: "لِلْحُصُولِ" },
            { ar: "على", tr: "...", hk: "عَلَى" },
            { ar: "المعلومات", tr: "Bilgi", hk: "المَعْلُومَاتِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "يَذْهَبُونَ", 
                correct: true, 
                features: ["Kâne'nin haberi olan muzari fiildir", "İnsanlar (çoğul) ile uyumludur", "Süreklilik bildirir"], 
                type: "Muzari Fiil (Çoğul)" 
            },
            { 
                ar: "ذهبوا", 
                correct: false, 
                features: ["Mazi fiildir", "Kâne ile birlikte geçmişte süreklilik için muzari form tercih edilir"], 
                type: "Mazi Fiil" 
            }
        ]
    },
    {
        fullTr: "Çocukların televizyon karşısında uzun vakit geçirmemeleri gerekir.",
        words: [
            { ar: "يجب", tr: "Gerekir", hk: "يَجِبُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "يقضي", tr: "Geçirmesi", hk: "يَقْضِيَ" },
            { ar: "الأطفال", tr: "Çocuklar", hk: "الأَطْفَالُ" },
            { ar: "وقتاً", tr: "Vakit", hk: "وَقْتاً" },
            { ar: "طويلاً", tr: "Uzun", hk: "طَوِيلاً" },
            { ar: "أمام", tr: "Karşısında", hk: "أَمَامَ" },
            { ar: "التلفاز", tr: "Televizyon", hk: "التِّلْفَازِ" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "أَلَّا", 
                correct: true, 
                features: ["En + Lâ birleşimidir", "Muzari fiili nasb eder", "-memesi gerekir anlamı katar"], 
                type: "Edat (Nasb)" 
            },
            { 
                ar: "لَمْ", 
                correct: false, 
                features: ["Geçmiş zaman olumsuzu yapar", "Yecibu (Gerekir) fiilinden sonra bu bağlamda kullanılmaz"], 
                type: "Edat (Cezm)" 
            }
        ]
    },
    {
        fullTr: "Bilimsel araştırmalar meyve yemenin bağışıklığı güçlendirdiğini doğruluyor.",
        words: [
            { ar: "تؤكد", tr: "Doğruluyor", hk: "تُؤَكِّدُ" },
            { ar: "الدراسات", tr: "Araştırmalar", hk: "الدِّرَاسَاتُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أن", tr: "-diğini", hk: "أَنَّ" },
            { ar: "تناول", tr: "Yemek/Tüketmek", hk: "تَنَاوُلَ" },
            { ar: "الفواكه", tr: "Meyveler", hk: "الفَوَاكِه" },
            { ar: "يقوي", tr: "Güçlendirir", hk: "يُقَوِّي" },
            { ar: "المناعة", tr: "Bağışıklık", hk: "المَنَاعَةَ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "العِلْمِيَّةُ", 
                correct: true, 
                features: ["Sıfat görevindedir", "Araştırmalar (akılsız çoğul) olduğu için müennes tekil gelmiştir"], 
                type: "Sıfat" 
            },
            { 
                ar: "العلم", 
                correct: false, 
                features: ["Bilim demektir", "İsimdir, sıfat tamlaması yapısına uymaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Yeni teknolojik cihazlar insanların günlük hayatını kolaylaştırdı.",
        words: [
            { ar: "سهلت", tr: "Kolaylaştırdı", hk: "سَهَّلَتِ" },
            { ar: "الأجهزة", tr: "Cihazlar", hk: "الأَجْهِزَةُ" },
            { ar: "التكنولوجية", tr: "Teknolojik", hk: "التِّكْنُولُوجِيَّةُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "حياة", tr: "Hayatını", hk: "حَيَاةَ" },
            { ar: "الناس", tr: "İnsanların", hk: "النَّاسِ" },
            { ar: "اليومية", tr: "Günlük", hk: "اليَوْمِيَّةَ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "الحديثةُ", 
                correct: true, 
                features: ["Modern/Yeni demektir", "Cihazlar kelimesinin ikinci sıfatıdır", "Müennes gelmiştir"], 
                type: "Sıfat" 
            },
            { 
                ar: "حدث", 
                correct: false, 
                features: ["Olay demektir", "Bağlamdaki cihaz niteleme amacına uygun değildir"], 
                type: "İsim" 
            }
        ]
    },
{
        fullTr: "Arap dili, tarih boyunca birçok farklı medeniyetten etkilenmiştir.",
        words: [
            { ar: "تأثرت", tr: "Etkilenmiştir", hk: "تَأَثَّرَتِ" },
            { ar: "اللغة", tr: "Dili", hk: "اللُّغَةُ" },
            { ar: "العربية", tr: "Arap", hk: "العَرَبِيَّةُ" },
            { ar: "بـ", tr: "ile/dan", hk: "بِـ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "مختلفة", tr: "Farklı", hk: "مُخْتَلِفَةٍ" },
            { ar: "عبر", tr: "Boyunca", hk: "عَبْرَ" },
            { ar: "التاريخ", tr: "Tarih", hk: "التَّارِيخِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "حَضَاراتٍ", 
                correct: true, 
                features: ["Medeniyetler demektir", "Cem-i müennes salim bir isimdir", "Harf-i cerden dolayı mecrurdur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "حاضر", 
                correct: false, 
                features: ["Şu anki/Hazır demektir", "Bağlamdaki tarihsel akışa uymaz"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Hava kirliliği, solunum yolu hastalıklarının yayılmasında temel bir faktör olarak kabul edilir.",
        words: [
            { ar: "يُعتبر", tr: "Kabul edilir", hk: "يُعْتَبَرُ" },
            { ar: "تلوث", tr: "Kirliliği", hk: "تَلَوُّثُ" },
            { ar: "الهواء", tr: "Hava", hk: "الهَوَاءِ" },
            { ar: "عاملاً", tr: "Faktör", hk: "عَامِلاً" },
            { ar: "أساسياً", tr: "Temel", hk: "أَسَاسِيّاً" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أمراض", tr: "Hastalıklarının", hk: "أَمْرَاضِ" },
            { ar: "الجهاز", tr: "Yolu/Sistemi", hk: "الجِهَازِ" },
            { ar: "التنفسي", tr: "Solunum", hk: "التَّنَفُّسِيِّ" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "انْتِشارِ", 
                correct: true, 
                features: ["Yayılma demektir", "İsim tamlamasının muzaf öğesidir", "Mastar formundadır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "ناشر", 
                correct: false, 
                features: ["Yayan/Yayıncı demektir", "İsim tamlamasına anlamca uymaz"], 
                type: "İsim (İsm-i Fail)" 
            }
        ]
    },
    {
        fullTr: "Modern kütüphaneler sadece kitap deposu değil, birer bilgi merkezidir.",
        words: [
            { ar: "لم", tr: "Değildir", hk: "لَمْ" },
            { ar: "تعد", tr: "Artık ... değil", hk: "تَعُدِ" },
            { ar: "المكتبات", tr: "Kütüphaneler", hk: "المَكْتَبَاتُ" },
            { ar: "الحديثة", tr: "Modern", hk: "الحَدِيثَةُ" },
            { ar: "مجرد", tr: "Sadece", hk: "مُجَرَّدَ" },
            { ar: "مخازن", tr: "Depoları", hk: "مَخَازِنَ" },
            { ar: "للكتب", tr: "Kitaplar için", hk: "لِلْكُتُبِ" },
            { ar: "بل", tr: "Bilakis", hk: "بَلْ" },
            { ar: "أصبحت", tr: "Haline geldi", hk: "أَصْبَحَتْ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "للمعرفة", tr: "Bilgi için", hk: "لِلْمَعْرِفَةِ" }
        ],
        targetIndex: 9,
        options: [
            { 
                ar: "مَراكِزَ", 
                correct: true, 
                features: ["Merkezler demektir", "Asbeha'nın haberi olduğu için mansuptur", "Kırık çoğuldur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "مركزية", 
                correct: false, 
                features: ["Merkeziyetçi demektir", "Sıfat formundadır ve bağlama uymaz"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Türkiye, insani yardımlar açısından dünyada öncü bir konuma sahiptir.",
        words: [
            { ar: "تتبوأ", tr: "Sahiptir/İşgal eder", hk: "تَتَبَوَّأُ" },
            { ar: "تركيا", tr: "Türkiye", hk: "تُرْكِيَا" },
            { ar: "مكانة", tr: "Bir konum", hk: "مَكَانَةً" },
            { ar: "رائدة", tr: "Öncü", hk: "رَائِدَةً" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "العالم", tr: "Dünya", hk: "العَالَمِ" },
            { ar: "من", tr: "-dan", hk: "مِنْ" },
            { ar: "حيث", tr: "Açısından", hk: "حَيْثُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الإنسانية", tr: "İnsani", hk: "الإِنْسَانِيَّةِ" }
        ],
        targetIndex: 8,
        options: [
            { 
                ar: "المُساعَداتِ", 
                correct: true, 
                features: ["Yardımlar demektir", "Muzafun ileyh olduğu için mecrurdur", "İnsani (İnsaniyye) sıfatıyla uyumludur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "مستعد", 
                correct: false, 
                features: ["Hazır demektir", "Bağlamdaki yardım kavramını karşılamaz"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Doktorlar, hastaların durumunu yakından takip etmek için yeni cihazlar kullanıyor.",
        words: [
            { ar: "يستخدم", tr: "Kullanıyor", hk: "يَسْتَخْدِمُ" },
            { ar: "الأطباء", tr: "Doktorlar", hk: "الأَطِبَّاءُ" },
            { ar: "أجهزة", tr: "Cihazlar", hk: "أَجْهِزَةً" },
            { ar: "حديثة", tr: "Yeni/Modern", hk: "حَدِيثَةً" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "حالة", tr: "Durumunu", hk: "حَالَةِ" },
            { ar: "المرضى", tr: "Hastaların", hk: "المَرْضَى" },
            { ar: "عن", tr: "...", hk: "عَنْ" },
            { ar: "كثب", tr: "Yakından", hk: "كَثَبٍ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "لِمُتابَعَةِ", 
                correct: true, 
                features: ["Takip etmek için demektir", "Başında sebep bildiren 'Lam' harf-i ceri vardır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "تتابع", 
                correct: false, 
                features: ["Ardarda gelmek/Takip etmek demektir", "Harf-i cer almadığı için amaç bildiren yapıya uymaz"], 
                type: "Fiil" 
            }
        ]
    },
{
        fullTr: "Modern tıp, birçok kronik hastalığın tedavisine katkıda bulunmuştur; ancak sağlıklı yaşam tarzı hala en önemli unsurdur.",
        words: [
            { ar: "ساهم", tr: "Katkıda bulundu", hk: "سَاهَمَ" },
            { ar: "الطب", tr: "Tıp", hk: "الطِّبُّ" },
            { ar: "الحديث", tr: "Modern", hk: "الحَدِيثُ" },
            { ar: "في", tr: "-e", hk: "فِي" },
            { ar: "علاج", tr: "Tedavisi", hk: "عِلَاجِ" },
            { ar: "الأمراض", tr: "Hastalıkların", hk: "الأَمْرَاضِ" },
            { ar: "المزمنة", tr: "Kronik", hk: "المُزْمِنَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "نمط", tr: "Tarzı", hk: "نَمَطَ" },
            { ar: "الحياة", tr: "Yaşam", hk: "الحَيَاةِ" },
            { ar: "الصحي", tr: "Sağlıklı", hk: "الصِّحِّيَّ" },
            { ar: "لا", tr: "Hala", hk: "لَا" },
            { ar: "يزال", tr: "Devam ediyor", hk: "يَزَالُ" },
            { ar: "الأهم", tr: "En önemli", hk: "الأَهَمَّ" }
        ],
        targetIndex: 7,
        options: [
            { 
                ar: "لَكِنَّ", 
                correct: true, 
                features: ["İstidrak (düzeltme) edatıdır", "Cümleye 'fakat/ancak' anlamı katar", "İnne'nin kardeşlerindendir"], 
                type: "Edat" 
            },
            { 
                ar: "لِأَنَّ", 
                correct: false, 
                features: ["Sebep bildirir (-dığı için)", "İki cümle arasındaki zıtlık ilişkisine uygun değildir"], 
                type: "Edat" 
            }
        ]
    },
    {
        fullTr: "Doğal kaynakların korunması, gelecek nesillerin refahı için hayati bir zorunluluktur.",
        words: [
            { ar: "تعد", tr: "Kabul edilir", hk: "تُعَدُّ" },
            { ar: "حماية", tr: "Korunması", hk: "حِمَايَةُ" },
            { ar: "الموارد", tr: "Kaynakların", hk: "المَوَاردِ" },
            { ar: "الطبيعية", tr: "Doğal", hk: "الطَّبيعيةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "حيوية", tr: "Hayati", hk: "حَيَوِيَّةً" },
            { ar: "لرفاهية", tr: "Refahı için", hk: "لِرَفَاهِيَةِ" },
            { ar: "الأجيال", tr: "Nesillerin", hk: "الأَجْيَالِ" },
            { ar: "القادمة", tr: "Gelecek", hk: "القَادِمَةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "ضَرُورَةً", 
                correct: true, 
                features: ["Zorunluluk demektir", "Haber konumunda olduğu için mansuptur (Te'uddu'nun ikinci mefulü)"], 
                type: "İsim" 
            },
            { 
                ar: "ضار", 
                correct: false, 
                features: ["Zararlı demektir", "Bağlamdaki koruma ve refah kavramlarıyla çelişir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Sosyal medya kullanımı arttıkça, bireyler arasında yalnızlık hissi de yaygınlaşabiliyor.",
        words: [
            { ar: "كلما", tr: "Dıkça/Dikçe", hk: "كُلَّمَا" },
            { ar: "زاد", tr: "Arttı", hk: "زَادَ" },
            { ar: "استخدام", tr: "Kullanımı", hk: "اسْتِخْدَامُ" },
            { ar: "وسائل", tr: "Araçları/Medya", hk: "وَسَائِلِ" },
            { ar: "التواصل", tr: "Sosyal", hk: "التَّوَاصُلِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "شعور", tr: "Hissi", hk: "شُعُورُ" },
            { ar: "الوحدة", tr: "Yalnızlık", hk: "الوَحْدَةِ" },
            { ar: "بين", tr: "Arasında", hk: "بَيْنَ" },
            { ar: "الأفراد", tr: "Bireyler", hk: "الأَفْرَادِ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "انْتَشَرَ", 
                correct: true, 
                features: ["Yayılmak/Yaygınlaşmak demektir", "Küllmâ şart edatının cevabıdır"], 
                type: "Fiil" 
            },
            { 
                ar: "ناقش", 
                correct: false, 
                features: ["Tartışmak demektir", "Yalnızlık hissi ile bağlamsal olarak uyumsuzdur"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Dijital eğitim araçları, öğrencilerin bilgiye erişimini hem kolaylaştırıyor hem de hızlandırıyor.",
        words: [
            { ar: "وسائل", tr: "Araçları", hk: "وَسَائِلُ" },
            { ar: "التعليم", tr: "Eğitim", hk: "التَّعْلِيمِ" },
            { ar: "الرقمي", tr: "Dijital", hk: "الرَّقْمِيِّ" },
            { ar: "تسهل", tr: "Kolaylaştırıyor", hk: "تُسَهِّلُ" },
            { ar: "وصول", tr: "Erişimini", hk: "وُصُولَ" },
            { ar: "الطلاب", tr: "Öğrencilerin", hk: "الطلابِ" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "المعلومات", tr: "Bilgi", hk: "المَعْلُومَاتِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "تسرعه", tr: "Hızlandırıyor", hk: "تُسَرِّعُهُ" }
        ],
        targetIndex: 8,
        options: [
            { 
                ar: "وَ", 
                correct: true, 
                features: ["Atıf harfidir", "İki fiili (kolaylaştırma ve hızlandırma) birbirine bağlar"], 
                type: "Atıf Harfi" 
            },
            { 
                ar: "أو", 
                correct: false, 
                features: ["Ya da demektir", "Bağlamda her iki özelliğin aynı anda varlığı vurgulandığı için uygun değildir"], 
                type: "Atıf Harfi" 
            }
        ]
    },
    {
        fullTr: "Hükümetler, yenilenebilir enerji projelerini destekleyerek çevreyi korumayı amaçlıyor.",
        words: [
            { ar: "تهدف", tr: "Amaçlıyor", hk: "تَهْدِفُ" },
            { ar: "الحكومات", tr: "Hükümetler", hk: "الحُكُومَاتُ" },
            { ar: "إلى", tr: "...", hk: "إِلَى" },
            { ar: "حماية", tr: "Korumayı", hk: "حِمَايَةِ" },
            { ar: "البيئة", tr: "Çevreyi", hk: "البِيئَةِ" },
            { ar: "عن", tr: "...", hk: "عَنْ" },
            { ar: "طريق", tr: "Yoluyla", hk: "طَرِيقِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "مشاريع", tr: "Projelerini", hk: "مَشَارِيعِ" },
            { ar: "الطاقة", tr: "Enerji", hk: "الطَّاقَةِ" }
        ],
        targetIndex: 7,
        options: [
            { 
                ar: "دَعْمِ", 
                correct: true, 
                features: ["Desteklemek demektir", "Harf-i cerden (An tarîkı) sonra geldiği için mecrurdur", "Mastar formundadır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "دعا", 
                correct: false, 
                features: ["Davet etti/Çağırdı demektir", "Cümle yapısındaki destekleme anlamını karşılamaz"], 
                type: "Fiil" 
            }
        ]
    },
{
        fullTr: "Eğer hükümetler çevre kirliliğini azaltmak için sert önlemler almazsa, dünya büyük bir iklim kriziyle karşı karşıya kalacak.",
        words: [
            { ar: "إن", tr: "Eğer", hk: "إِنْ" },
            { ar: "لم", tr: "olmazsa", hk: "لَمْ" },
            { ar: "تتخذ", tr: "almazsa", hk: "تَتَّخِذِ" },
            { ar: "الحكومات", tr: "Hükümetler", hk: "الحُكُومَاتُ" },
            { ar: "إجراءات", tr: "Önlemler", hk: "إِجْرَاءَاتٍ" },
            { ar: "صارمة", tr: "Sert", hk: "صَارِمَةً" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "العالم", tr: "Dünya", hk: "العَالَمُ" },
            { ar: "أزمة", tr: "Bir kriz", hk: "أَزْمَةً" },
            { ar: "مناخية", tr: "İklimsel", hk: "مُنَاخِيَّةً" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "سَيُواجِهُ", 
                correct: true, 
                features: ["Şart cümlesinin cevabıdır", "Gelecek zaman bildirir", "Karşı karşıya kalacak demektir"], 
                type: "Fiil (Gelecek)" 
            },
            { 
                ar: "وجه", 
                correct: false, 
                features: ["Yüz/Yön demektir", "İsim formundadır, şart cevabı olarak kullanılamaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Biyoteknoloji, genetik hastalıkların tedavisinde yeni kapılar açan modern bir bilimdir.",
        words: [
            { ar: "تعد", tr: "Sayılır", hk: "تُعَدُّ" },
            { ar: "التكنولوجيا", tr: "Teknoloji", hk: "التِّكْنُولُوجِيَا" },
            { ar: "الحيوية", tr: "Biyo/Hayati", hk: "الحَيَوِيَّةُ" },
            { ar: "علماً", tr: "Bir bilim", hk: "عِلْماً" },
            { ar: "حديثاً", tr: "Modern", hk: "حَدِيثاً" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "آفاقاً", tr: "Ufuklar/Kapılar", hk: "آفَاقاً" },
            { ar: "جديدة", tr: "Yeni", hk: "جَدِيدَةً" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "الطب", tr: "Tıp", hk: "الطِّبِّ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "يَفْتَحُ", 
                correct: true, 
                features: ["Sıfat cümlesinin (Sılatu'n-na't) fiilidir", "Müzekker olan 'İlm' kelimesine döner"], 
                type: "Fiil" 
            },
            { 
                ar: "مفتوح", 
                correct: false, 
                features: ["Açık demektir", "Nesne (ufuklar) alan bir yapı için etken fiil gereklidir"], 
                type: "İsm-i Meful" 
            }
        ]
    },
    {
        fullTr: "Eski şehirler, o dönemin mimari zevkini yansıtan dar sokaklarla karakterize edilir.",
        words: [
            { ar: "تتميز", tr: "Karakterize edilir", hk: "تَتَمَيَّزُ" },
            { ar: "المدن", tr: "Şehirler", hk: "المُدُنُ" },
            { ar: "القديمة", tr: "Eski", hk: "القَدِيمَةُ" },
            { ar: "بـ", tr: "ile", hk: "بِـ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "ضيقة", tr: "Dar", hk: "ضَيِّقَةٍ" },
            { ar: "تعكس", tr: "Yansıtan", hk: "تَعْكِسُ" },
            { ar: "الفن", tr: "Sanatı", hk: "الفَنَّ" },
            { ar: "المعماري", tr: "Mimari", hk: "المِعْمَارِيَّ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "شَوارِعَ", 
                correct: true, 
                features: ["Sokaklar demektir", "Gayri munsarıf olduğu için cer durumunda fetha almıştır"], 
                type: "İsim (Gayri Munsarıf)" 
            },
            { 
                ar: "شارع", 
                correct: false, 
                features: ["Tekil sokak demektir", "Şehirlerin genel özelliğinden bahsedildiği için çoğul olmalıdır"], 
                type: "İsim (Tekil)" 
            }
        ]
    },
    {
        fullTr: "Birçok genç, kariyer hedeflerine ulaşmak için yabancı dil öğrenmeye büyük önem veriyor.",
        words: [
            { ar: "يولي", tr: "Önem veriyor", hk: "يُولِي" },
            { ar: "كثير", tr: "Birçok", hk: "كَثِيرٌ" },
            { ar: "من", tr: "...", hk: "مِن" },
            { ar: "الشباب", tr: "Genç", hk: "الشَّبَابِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "بالغاً", tr: "Büyük", hk: "بَالِغاً" },
            { ar: "بتعلم", tr: "Öğrenmeye", hk: "بِتَعَلُّمِ" },
            { ar: "اللغات", tr: "Dilleri", hk: "اللُّغَاتِ" },
            { ar: "الأجنبية", tr: "Yabancı", hk: "الأَجْنَبِيَّةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "اهْتِماماً", 
                correct: true, 
                features: ["Önem/İlgi demektir", "Yulî fiilinin mefulü mutlak benzeri nesnesidir"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "مهم", 
                correct: false, 
                features: ["Önemli demektir", "Sıfat formundadır, nesne olarak mastar gereklidir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Yeterli uyku uyumak, zihinsel odaklanmayı artırır ve gün boyu verimliliği yükseltir.",
        words: [
            { ar: "النوم", tr: "Uyumak", hk: "النَّوْمُ" },
            { ar: "الكافي", tr: "Yeterli", hk: "الكَافِي" },
            { ar: "يعزز", tr: "Artırır/Güçlendirir", hk: "يُعَزِّزُ" },
            { ar: "التركيز", tr: "Odaklanmayı", hk: "التَّرْكِيزَ" },
            { ar: "الذهني", tr: "Zihinsel", hk: "الذِّهْنِيَّ" },
            { ar: "و", tr: "ve", hk: "وَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الإنتاجية", tr: "Verimliliği", hk: "الإِنْتَاجِيَّةَ" },
            { ar: "طوال", tr: "Boyu", hk: "طَوَالَ" },
            { ar: "اليوم", tr: "Gün", hk: "اليَوْمِ" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "يَرْفَعُ", 
                correct: true, 
                features: ["Yükseltir demektir", "Muzari fiildir", "Önceki fiille (yuazzizu) atıf yoluyla uyumludur"], 
                type: "Fiil" 
            },
            { 
                ar: "ارتفاع", 
                correct: false, 
                features: ["Yükseliş demektir", "İsimdir, cümlede fiil yüklemine ihtiyaç vardır"], 
                type: "İsim (Mastar)" 
            }
        ]
    },
{
        fullTr: "Küresel ticaret, ülkeler arasındaki ekonomik ilişkileri güçlendiren en önemli araçlardan biridir.",
        words: [
            { ar: "تعد", tr: "Sayılır", hk: "تُعَدُّ" },
            { ar: "التجارة", tr: "Ticaret", hk: "التِّجَارَةُ" },
            { ar: "العالمية", tr: "Küresel", hk: "العَالَمِيَّةُ" },
            { ar: "من", tr: "-den", hk: "مِن" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الوسائل", tr: "Araçların", hk: "الوَسَائِلِ" },
            { ar: "التي", tr: "ki o", hk: "الَّتِي" },
            { ar: "تقوي", tr: "Güçlendirir", hk: "تُقَوِّي" },
            { ar: "العلاقات", tr: "İlişkileri", hk: "العَلَاقَاتِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "أَهَمِّ", 
                correct: true, 
                features: ["İsm-i Tafdil (en önemli) yapısındadır", "Harf-i cerden dolayı mecrurdur", "İsim tamlaması kurmuştur"], 
                type: "İsim" 
            },
            { 
                ar: "مهم", 
                correct: false, 
                features: ["Önemli demektir", "Üstünlük anlamı katmadığı için bağlama tam uymaz"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Zorluklar karşısında sabırlı olmak, bireyin psikolojik dayanıklılığını artırır.",
        words: [
            { ar: "إن", tr: "Şüphesiz", hk: "إِنَّ" },
            { ar: "الصبر", tr: "Sabır/Sabırlı olmak", hk: "الصَّبْرَ" },
            { ar: "عند", tr: "anında/karşısında", hk: "عِنْدَ" },
            { ar: "المواجهة", tr: "Karşılaşma", hk: "المُوَاجَهَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "من", tr: "...", hk: "مِن" },
            { ar: "المرونة", tr: "Dayanıklılığı", hk: "المُرُونَةِ" },
            { ar: "النفسية", tr: "Psikolojik", hk: "النَّفْسِيَّةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "يَزيدُ", 
                correct: true, 
                features: ["Artırır demektir", "İnne'nin haberi olarak merfu konumdadır", "Müzekker (Sabır) kelimesine uyar"], 
                type: "Fiil" 
            },
            { 
                ar: "زيادة", 
                correct: false, 
                features: ["Artış/Artırmak demektir", "Cümle yapısında yüklem görevi görmesi için fiil gereklidir"], 
                type: "İsim (Mastar)" 
            }
        ]
    },
    {
        fullTr: "Yapay zeka teknolojilerinin gelişmesiyle birlikte etik kuralların önemi daha da arttı.",
        words: [
            { ar: "مع", tr: "ile birlikte", hk: "مَعَ" },
            { ar: "تطور", tr: "Gelişmesi", hk: "تَطَوُّرِ" },
            { ar: "تكنولوجيا", tr: "Teknolojisi", hk: "تِكْنُولُوجِيَا" },
            { ar: "الذكاء", tr: "Zeka", hk: "الذِّكَّاءِ" },
            { ar: "الاصطناعي", tr: "Yapay", hk: "الاصْطِنَاعِيِّ" },
            { ar: "ازدادت", tr: "Arttı", hk: "ازْدَادَتْ" },
            { ar: "أهمية", tr: "Önemi", hk: "أَهَمِّيَّةُ" },
            { ar: "القواعد", tr: "Kuralların", hk: "القَوَاعِدِ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 8,
        options: [
            { 
                ar: "الأَخْلاقِيَّةِ", 
                correct: true, 
                features: ["Etik/Ahlaki demektir", "Kurallar (Kavaid) kelimesinin sıfatıdır", "Müennes gelmiştir"], 
                type: "Sıfat" 
            },
            { 
                ar: "خلق", 
                correct: false, 
                features: ["Yaratılış veya huy demektir", "Sıfat tamlamasına yapısal olarak uymaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Bilim adamları, evrenin sırlarını keşfetmek için uzaya yeni uydular gönderiyor.",
        words: [
            { ar: "يرسل", tr: "Gönderiyor", hk: "يُرْسِلُ" },
            { ar: "العلماء", tr: "Bilim adamları", hk: "العُلَمَاءُ" },
            { ar: "أقماراً", tr: "Uydular", hk: "أَقْمَاراً" },
            { ar: "اصطناعية", tr: "Yapay", hk: "اصْطِنَاعِيَّةً" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "الفضاء", tr: "Uzay", hk: "الفَضَاءِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أسرار", tr: "Sırlarını", hk: "أَسْرَارِ" },
            { ar: "الكون", tr: "Evrenin", hk: "الكَوْنِ" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "لِاكْتِشافِ", 
                correct: true, 
                features: ["Keşfetmek için demektir", "Sebep bildiren 'Lam' ve mastardan oluşur"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "اكتشف", 
                correct: false, 
                features: ["Keşfetti demektir", "Mazi fiil yapısı 'için' anlamı taşıyan bu bağlama uymaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Büyük şehirlerdeki gürültü kirliliği insanların yaşam kalitesini olumsuz etkileyen bir sorundur.",
        words: [
            { ar: "يعد", tr: "Kabul edilir", hk: "يُعَدُّ" },
            { ar: "التلوث", tr: "Kirliliği", hk: "التَّلَوُّثُ" },
            { ar: "السمعي", tr: "Gürültü (İşitsel)", hk: "السَّمْعِيُّ" },
            { ar: "في", tr: "-deki", hk: "فِي" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الكبرى", tr: "Büyük", hk: "الكُبْرَى" },
            { ar: "مشكلة", tr: "Bir sorundur", hk: "مُشْكِلَةً" },
            { ar: "تؤثر", tr: "Etkileyen", hk: "تُؤَثِّرُ" },
            { ar: "على", tr: "...", hk: "عَلَى" },
            { ar: "جودة", tr: "Kalitesini", hk: "جَوْدَةِ" },
            { ar: "الحياة", tr: "Yaşam", hk: "الحَيَاةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "المُدُنِ", 
                correct: true, 
                features: ["Şehirler demektir", "Harf-i cerden dolayı mecrurdur", "El-Kubra sıfatı ile uyumludur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "مدنية", 
                correct: false, 
                features: ["Sivil/Medeni demektir", "Sıfat formundadır ve bağlamdaki yer ismini karşılamaz"], 
                type: "Sıfat" 
            }
        ]
    },
{
        fullTr: "Öğrenciler, sınavdan sonra sonuçları beklerken oldukça heyecanlı görünüyorlardı.",
        words: [
            { ar: "كان", tr: "İdiler", hk: "كَانَ" },
            { ar: "الطلاب", tr: "Öğrenciler", hk: "الطُّلَّابُ" },
            { ar: "يبدون", tr: "Görünüyorlardı", hk: "يَبْدُونَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "وهم", tr: "iken", hk: "وَهُمْ" },
            { ar: "ينتظرون", tr: "Bekliyorlar", hk: "يَنْتَظِرُونَ" },
            { ar: "نتائج", tr: "Sonuçlarını", hk: "نَتَائِجَ" },
            { ar: "الامتحان", tr: "Sınav", hk: "الامْتِحَانِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "مُتَحَمِّسِينَ", 
                correct: true, 
                features: ["Hâl (durum) konumundadır", "Cem-i müzekker salim olduğu için 'ya' ile mansuptur", "Heyecanlı/İstekli demektir"], 
                type: "İsim (Hâl)" 
            },
            { 
                ar: "حماس", 
                correct: false, 
                features: ["Heyecan demektir", "İsimdir, durum bildiren sıfat formunda değildir"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Şehir hayatının gürültüsünden kaçmak isteyenler için parklar en iyi sığınaktır.",
        words: [
            { ar: "تعد", tr: "Sayılır", hk: "تُعَدُّ" },
            { ar: "الحدائق", tr: "Parklar", hk: "الحَدَائِقُ" },
            { ar: "أفضل", tr: "En iyi", hk: "أَفْضَلَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "للراغبين", tr: "İsteyenler için", hk: "لِلرَّاغِبِينَ" },
            { ar: "في", tr: "-de", hk: "فِي" },
            { ar: "الهروب", tr: "Kaçmak", hk: "الهُرُوبِ" },
            { ar: "من", tr: "-den", hk: "مِنْ" },
            { ar: "ضجيج", tr: "Gürültü", hk: "ضَجِيجِ" },
            { ar: "المدينة", tr: "Şehir", hk: "المَدِينَةِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "مَلاذٍ", 
                correct: true, 
                features: ["Sığınak/Barınak demektir", "İsim tamlamasında muzafun ileyh olduğu için mecrurdur"], 
                type: "İsim" 
            },
            { 
                ar: "لذيذ", 
                correct: false, 
                features: ["Lezzetli demektir", "Bağlamla ve 'Melaz' kelimesiyle ses benzerliği dışında alakası yoktur"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Bilimsel veriler olmasaydı, tıp bu kadar hızlı ilerleyemezdi.",
        words: [
            { ar: "لولا", tr: "Olmasaydı", hk: "لَوْلَا" },
            { ar: "البيانات", tr: "Veriler", hk: "البَيَانَاتُ" },
            { ar: "العلمية", tr: "Bilimsel", hk: "العِلْمِيَّةُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "تقدم", tr: "İlerledi", hk: "تَقَدَّمَ" },
            { ar: "الطب", tr: "Tıp", hk: "الطِّبُّ" },
            { ar: "بهذه", tr: "Bu kadar", hk: "بِهَذِهِ" },
            { ar: "السرعة", tr: "Hızla", hk: "السُّرْعَةِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "لَمَا", 
                correct: true, 
                features: ["Levla'nın cevabında gelen olumsuzluk edatıdır", "Cümleye '...mazdı/mezdi' anlamı katar"], 
                type: "Edat" 
            },
            { 
                ar: "لعل", 
                correct: false, 
                features: ["Umut edilir ki/Belki demektir", "Levla'nın şart-cevap yapısına uygun değildir"], 
                type: "Edat" 
            }
        ]
    },
    {
        fullTr: "Öğrencilerin çoğu kütüphaneye gitti, biri hariç.",
        words: [
            { ar: "ذهب", tr: "Gitti", hk: "ذَهَبَ" },
            { ar: "معظم", tr: "Çoğu", hk: "مُعْظَمُ" },
            { ar: "الطلاب", tr: "Öğrencilerin", hk: "الطُّلَّابِ" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "المكتبة", tr: "Kütüphane", hk: "المَكْتَبَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "واحداً", tr: "Biri", hk: "وَاحِداً" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "إِلَّا", 
                correct: true, 
                features: ["İstisna edatıdır", "Kendisinden sonraki ismi (müstesna) mansup yapar"], 
                type: "Edat (İstisna)" 
            },
            { 
                ar: "أو", 
                correct: false, 
                features: ["Veya demektir", "Bir kişiyi dışarıda bırakma (istisna) anlamı taşımaz"], 
                type: "Bağlaç" 
            }
        ]
    },
    {
        fullTr: "Şirket, verimliliği artırmak için çalışanlarına yönelik eğitim kursları düzenliyor.",
        words: [
            { ar: "تنظم", tr: "Düzenliyor", hk: "تُنَظِّمُ" },
            { ar: "الشركة", tr: "Şirket", hk: "الشَّرِكَةُ" },
            { ar: "دورات", tr: "Kurslar", hk: "دَوْرَاتٍ" },
            { ar: "تدريبية", tr: "Eğitim", hk: "تَدْرِيبِيَّةً" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "للموظفين", tr: "Çalışanlar için", hk: "لِلْمُوَظَّفِينَ" },
            { ar: "من", tr: "...", hk: "مِنْ" },
            { ar: "أجل", tr: "için", hk: "أَجْلِ" },
            { ar: "زيادة", tr: "Artırmak", hk: "زِيَادَةِ" },
            { ar: "الإنتاجية", tr: "Verimliliği", hk: "الإِنْتَاجِيَّةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "مُوَجَّهَةً", 
                correct: true, 
                features: ["Yönelik/Yönlendirilmiş demektir", "Kurslar (akılsız çoğul) kelimesinin sıfatıdır", "Müennes gelmiştir"], 
                type: "Sıfat (İsm-i Meful)" 
            },
            { 
                ar: "توجيه", 
                correct: false, 
                features: ["Yönlendirme demektir", "İsimdir, sıfat olarak kullanılması bağlama uymaz"], 
                type: "İsim" 
            }
        ]
    },
{
        fullTr: "Sağlıklı bir toplum inşa etmek için temiz bir çevreden daha önemli hiçbir şey yoktur.",
        words: [
            { ar: "لا", tr: "Yoktur", hk: "لَا" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "أهم", tr: "Daha önemli", hk: "أَهَمَّ" },
            { ar: "من", tr: "-den", hk: "مِن" },
            { ar: "البيئة", tr: "Çevre", hk: "البِيئَةِ" },
            { ar: "النظيفة", tr: "Temiz", hk: "النَّظِيفَةِ" },
            { ar: "لبناء", tr: "İnşa etmek için", hk: "لِبِنَاءِ" },
            { ar: "مجتمع", tr: "Toplum", hk: "مُجْتَمَعٍ" },
            { ar: "سليم", tr: "Sağlıklı", hk: "سَلِيمٍ" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "شَيْءَ", 
                correct: true, 
                features: ["Lâ li-nefyi'l-cins'in ismidir", "Fetha üzere mebnidir", "Genel bir yokluk bildirir"], 
                type: "İsim" 
            },
            { 
                ar: "شيءٌ", 
                correct: false, 
                features: ["Merfu (ötreli) gelmiştir", "Cinsi reddeden Lâ'nın kuralına göre mansup/mebni olmalıdır"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Öğretmen, konuyu tüm öğrencilerin anlayabileceği bir şekilde ayrıntılı olarak açıkladı.",
        words: [
            { ar: "شرح", tr: "Açıkladı", hk: "شَرَحَ" },
            { ar: "المعلم", tr: "Öğretmen", hk: "المُعَلِّمُ" },
            { ar: "الموضوع", tr: "Konuyu", hk: "المَوْضُوعَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "مفصلاً", hk: "مُفَصَّلاً", tr: "Ayrıntılı" },
            { ar: "لكي", tr: "için", hk: "لِكَيْ" },
            { ar: "يفهمه", tr: "Anlaması", hk: "يَفْهَمَهُ" },
            { ar: "الجميع", tr: "Herkes", hk: "الجَمِيعُ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "شَرْحاً", 
                correct: true, 
                features: ["Meful-ü Mutlak'tır", "Fiilin anlamını pekiştirmek için gelmiştir", "Mansuptur"], 
                type: "Mastar (Pekiştirme)" 
            },
            { 
                ar: "شريحة", 
                correct: false, 
                features: ["Dilim/Slayt demektir", "Fiilin mastarı olmadığı için pekiştirme yapısı kuramaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Dün okuduğum makaleler, modern teknolojinin riskleri hakkında önemli bilgiler içeriyordu.",
        words: [
            { ar: "المقالات", tr: "Makaleler", hk: "المَقَالَاتُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "قرأتها", tr: "Okuduğum", hk: "قَرَأْتُهَا" },
            { ar: "أمس", tr: "Dün", hk: "أَمْسِ" },
            { ar: "تضمنت", tr: "İçeriyordu", hk: "تَضَمَّنَتْ" },
            { ar: "معلومات", tr: "Bilgiler", hk: "مَعْلُومَاتٍ" },
            { ar: "قيمة", tr: "Önemli/Değerli", hk: "قَيِّمَةً" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "الَّتِي", 
                correct: true, 
                features: ["İsm-i Mevsul'dur", "Akılsız çoğul (makaleler) için müennes tekil kullanılır"], 
                type: "İsm-i Mevsul" 
            },
            { 
                ar: "الذين", 
                correct: false, 
                features: ["Müzekker çoğul kişiler için kullanılır", "Makaleler kelimesiyle uyumsuzdur"], 
                type: "İsm-i Mevsul" 
            }
        ]
    },
    {
        fullTr: "Yolcuların hepsi tren istasyonuna zamanında ulaştı.",
        words: [
            { ar: "وصل", tr: "Ulaştı", hk: "وَصَلَ" },
            { ar: "المسافرون", tr: "Yolcular", hk: "المُسَافِرُونَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "محطة", tr: "İstasyonuna", hk: "مَحَطَّةِ" },
            { ar: "القطار", tr: "Tren", hk: "القِطَارِ" },
            { ar: "في", tr: "...", hk: "فِي" },
            { ar: "الموعد", tr: "Zamanında", hk: "المَوْعِدِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "كُلُّهُمْ", 
                correct: true, 
                features: ["Te'kid-i Manevi'dir", "Özneye (yolcular) sayıca ve cinsiyetçe uyar", "Damme ile merfudur"], 
                type: "Te'kid" 
            },
            { 
                ar: "كلهم", 
                correct: false, 
                features: ["Yazım aynı olsa da bağlamda te'kid harekesi (ötre) hayati önem taşır"], 
                type: "Te'kid" 
            }
        ]
    },
    {
        fullTr: "Kitap okumak, insanın ufkunu genişleten ve düşüncesini geliştiren en iyi alışkanlıktır.",
        words: [
            { ar: "قراءة", tr: "Okumak", hk: "قِرَاءَةُ" },
            { ar: "الكتب", tr: "Kitap", hk: "الكُتُبِ" },
            { ar: "هي", tr: "...", hk: "هِيَ" },
            { ar: "العادة", tr: "Alışkanlıktır", hk: "العَادَةُ" },
            { ar: "المثلى", tr: "En iyi", hk: "المُثْلَى" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "توسع", tr: "Genişleten", hk: "تُوَسِّعُ" },
            { ar: "مدارك", tr: "Ufkunu", hk: "مَدَارِكَ" },
            { ar: "الإنسان", tr: "İnsanın", hk: "الإِنْسَانِ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "الَّتِي", 
                correct: true, 
                features: ["İsm-i Mevsul'dur", "Müennes tekil olan 'el-âde' kelimesini niteler"], 
                type: "İsm-i Mevsul" 
            },
            { 
                ar: "الذي", 
                correct: false, 
                features: ["Müzekkerdir", "Müennes bir isim olan 'el-âde' ile uyumsuzdur"], 
                type: "İsm-i Mevsul" 
            }
        ]
    },
{
        fullTr: "Şehirlerde yeşil alanların azalması, sadece çevre için değil insan psikolojisi için de bir tehdittir.",
        words: [
            { ar: "أصبح", tr: "Haline geldi", hk: "أَصْبَحَ" },
            { ar: "نقص", tr: "Azalması", hk: "نَقْصُ" },
            { ar: "المساحات", tr: "Alanların", hk: "المَسَاحَاتِ" },
            { ar: "الخضراء", tr: "Yeşil", hk: "الخَضْرَاءِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "على", tr: "üzerinde", hk: "عَلَى" },
            { ar: "صحة", tr: "Sağlığı", hk: "صِحَّةِ" },
            { ar: "الإنسان", tr: "İnsanın", hk: "الإِنْسَانِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "تَهْدِيداً", 
                correct: true, 
                features: ["Asbeha fiilinin haberidir", "Mansup (üstünlü) gelmiştir", "Tehdit demektir"], 
                type: "İsim (Haber)" 
            },
            { 
                ar: "تهديدٌ", 
                correct: false, 
                features: ["Merfu (ötreli) gelmiştir", "Asbeha'nın haberi kural gereği mansup olmalıdır"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Bilim, ancak sürekli araştırma ve azimle ilerleme kaydeder.",
        words: [
            { ar: "إنما", tr: "Ancak/Sadece", hk: "إِنَّمَا" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "العلم", tr: "Bilim", hk: "العِلْمُ" },
            { ar: "بالبحث", tr: "Araştırma ile", hk: "بِالْبَحْثِ" },
            { ar: "المستمر", tr: "Sürekli", hk: "المُسْتَمِرِّ" },
            { ar: "والصبر", tr: "ve sabırla", hk: "وَالصَّبْرِ" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "يَتَقَدَّمُ", 
                correct: true, 
                features: ["Muzari fiildir", "İnnemâ'dan sonra geldiği için irabı değişmez (merfudur)"], 
                type: "Fiil" 
            },
            { 
                ar: "تقدم", 
                correct: false, 
                features: ["Mazi fiildir", "Cümlenin genel ve geniş zamanlı bilimsel ifadesine muzari kadar uymaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Gençler, yeteneklerini geliştirmek için çeşitli kurslara katılıyorlar.",
        words: [
            { ar: "يشترك", tr: "Katılıyor", hk: "يَشْتَرِكُ" },
            { ar: "الشباب", tr: "Gençler", hk: "الشَّبَابُ" },
            { ar: "في", tr: "-e", hk: "فِي" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "مختلفة", tr: "Çeşitli", hk: "مُخْتَلِفَةٍ" },
            { ar: "لتنمية", tr: "Geliştirmek için", hk: "لِتَنْمِيَةِ" },
            { ar: "مهاراتهم", tr: "Yeteneklerini", hk: "مَهَارَاتِهِمْ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "دَوْراتٍ", 
                correct: true, 
                features: ["Kurslar demektir", "Harf-i cerden dolayı mecrurdur", "Müennes çoğuldur"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "دوران", 
                correct: false, 
                features: ["Dönüş/Döngü demektir", "Bağlamdaki 'eğitim kursu' anlamını taşımaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Hükümet, bu yıl içerisinde üç yeni hastane inşa etti.",
        words: [
            { ar: "بنت", tr: "İnşa etti", hk: "بَنَتِ" },
            { ar: "الحكومة", tr: "Hükümet", hk: "الحُكُومَةُ" },
            { ar: "ثلاثة", tr: "Üç", hk: "ثَلَاثَةَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "جديدة", tr: "Yeni", hk: "جَدِيدَةٍ" },
            { ar: "خلال", tr: "Boyunca/İçerisinde", hk: "خِلَالَ" },
            { ar: "هذا", tr: "bu", hk: "هَذَا" },
            { ar: "العام", tr: "yıl", hk: "العَامِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "مُسْتَشْفَياتٍ", 
                correct: true, 
                features: ["Hastaneler demektir", "3-10 arası sayı kuralına göre çoğul ve mecrur gelmiştir"], 
                type: "İsim (Ma'dud)" 
            },
            { 
                ar: "مستشفى", 
                correct: false, 
                features: ["Tekil hastane demektir", "Sayı kuralına göre çoğul kullanılmalıdır"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Öğretmen öğrencilerine, kütüphanede sessiz olmalarını tavsiye etti.",
        words: [
            { ar: "نصح", tr: "Tavsiye etti", hk: "نَصَحَ" },
            { ar: "المعلم", tr: "Öğretmen", hk: "المُعَلِّمُ" },
            { ar: "طالبه", tr: "Öğrencisine", hk: "طُلَّابَهُ" },
            { ar: "بـ", tr: "...", hk: "بِـ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الهدوء", tr: "Sessizliği", hk: "الهُدُوءِ" },
            { ar: "داخل", tr: "İçinde", hk: "دَاخِلَ" },
            { ar: "المكتبة", tr: "Kütüphane", hk: "المَكْتَبَةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "الالْتِزامِ", 
                correct: true, 
                features: ["Uymak/Bağlı kalmak demektir", "Harf-i cerden dolayı mecrurdur", "Mastar formundadır"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "التزام", 
                correct: false, 
                features: ["Yazım doğrudur ancak belirlilik takısı (el-) bağlamda daha uygundur"], 
                type: "İsim" 
            }
        ]
    },
{
        fullTr: "Araştırmacılar, küresel sıcaklık artışının deniz seviyelerini hızla yükselttiğini doğruluyor.",
        words: [
            { ar: "يؤكد", tr: "Doğruluyor", hk: "يُؤَكِّدُ" },
            { ar: "الباحثون", tr: "Araştırmacılar", hk: "البَاحِثُونَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "ارتفاع", tr: "Artışının", hk: "ارْتِفَاعَ" },
            { ar: "الحرارة", tr: "Sıcaklık", hk: "الحَرَارَةِ" },
            { ar: "يؤدي", tr: "Yol açıyor", hk: "يُؤَدِّي" },
            { ar: "إلى", tr: "-e", hk: "إِلَى" },
            { ar: "فيضان", tr: "Yükselmesine", hk: "فَيَضَانِ" },
            { ar: "البحار", tr: "Denizlerin", hk: "البِحَارِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "أَنَّ", 
                correct: true, 
                features: ["İnne'nin kardeşidir", "Cümle ortasında '...dığını' anlamı katar", "İsmini mansup yapar"], 
                type: "Edat" 
            },
            { 
                ar: "إِنَّ", 
                correct: false, 
                features: ["Cümle başında kullanılır", "Burada fiilden sonra geldiği için uygun değildir"], 
                type: "Edat" 
            }
        ]
    },
    {
        fullTr: "İstanbul, tarih boyunca doğu ve batı arasında bir köprü olmuştur.",
        words: [
            { ar: "كانت", tr: "İdi/Olmuştur", hk: "كَانَتِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "جسراً", tr: "Bir köprü", hk: "جِسْراً" },
            { ar: "بين", tr: "Arasında", hk: "بَيْنَ" },
            { ar: "الشرق", tr: "Doğu", hk: "الشَّرْقِ" },
            { ar: "والغرب", tr: "ve Batı", hk: "وَالْغَرْبِ" },
            { ar: "عبر", tr: "Boyunca", hk: "عَبْرَ" },
            { ar: "العصور", tr: "Çağlar/Tarih", hk: "العُصُورِ" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "إِسْطَنْبول", 
                correct: true, 
                features: ["Gayri munsarıf bir özel isimdir", "Kâne'nin ismidir", "Tenvin almaz"], 
                type: "Özel İsim" 
            },
            { 
                ar: "إسطنبولاً", 
                correct: false, 
                features: ["Hatalı tenvin kullanımı", "Şehir isimleri genelde gayri munsarıf olduğu için tenvin alamazlar"], 
                type: "Özel İsim" 
            }
        ]
    },
    {
        fullTr: "Yolcular, uçağın kalkış saatini beklerken salonda sessizce oturdular.",
        words: [
            { ar: "جلس", tr: "Oturdular", hk: "جَلَسَ" },
            { ar: "المسافرون", tr: "Yolcular", hk: "المُسَافِرُونَ" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "القاعة", tr: "Salonda", hk: "القَاعَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "انتظار", tr: "Beklerken/Bekleyerek", hk: "انْتِظَارَ" },
            { ar: "لموعد", tr: "Saatini", hk: "لِمَوْعِدِ" },
            { ar: "الإقلاع", tr: "Kalkış", hk: "الإِقْلَاعِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "بِهُدُوءٍ", 
                correct: true, 
                features: ["Sessizce/Sakinlikle demektir", "Zarf (hâl) görevindedir", "Harf-i cerli yapıdadır"], 
                type: "Zarf" 
            },
            { 
                ar: "هادئ", 
                correct: false, 
                features: ["Sakin demektir", "Sıfat formundadır ancak eylemin nasıl yapıldığını nitelemek için zarf yapısı gereklidir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Yeni kanunlar, çalışanların haklarını korumak amacıyla yürürlüğe girdi.",
        words: [
            { ar: "دخلت", tr: "Girdi", hk: "دَخَلَتِ" },
            { ar: "القوانين", tr: "Kanunlar", hk: "القَوَانِينُ" },
            { ar: "الجديدة", tr: "Yeni", hk: "الجَدِيدَةُ" },
            { ar: "حيز", tr: "...", hk: "حَيِّزَ" },
            { ar: "التنفيذ", tr: "Uygulama/Yürürlük", hk: "التَّنْفِيذِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "عن", tr: "...", hk: "عَنْ" },
            { ar: "حقوق", tr: "Haklarını", hk: "حُقُوقِ" },
            { ar: "العمال", tr: "Çalışanların", hk: "العُمَّالِ" }
        ],
        targetIndex: 5,
        options: [
            { 
                ar: "دِفَاعاً", 
                correct: true, 
                features: ["Savunmak/Korumak amacıyla demektir", "Mefulü Leh (sebep bildiren mastar) görevindedir"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "دافع", 
                correct: false, 
                features: ["Savundu demektir", "Mazi fiil yapısı sebep-amaç bildiren bu bağlama uymaz"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Sanatçı, konserin sonunda seyircileri büyük bir nezaketle selamladı.",
        words: [
            { ar: "حيى", tr: "Selamladı", hk: "حَيَّى" },
            { ar: "الفنان", tr: "Sanatçı", hk: "الفَنَّانُ" },
            { ar: "الجمهور", tr: "Seyircileri", hk: "الجُمْهُورَ" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "نهاية", tr: "Sonunda", hk: "نِهَايَةِ" },
            { ar: "الحفل", tr: "Konser", hk: "الحَفْلِ" },
            { ar: "_______", tr: "???", hk: "_______" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "تَحِيَّةً", 
                correct: true, 
                features: ["Bir selamla/Selamlayarak demektir", "Mefulü Mutlak (fiilin türünü belirten) görevindedir"], 
                type: "İsim (Mastar)" 
            },
            { 
                ar: "تحت", 
                correct: false, 
                features: ["Altında demektir", "Yer bildiren zarf bağlamla tamamen alakasızdır"], 
                type: "Zarf" 
            }
        ]
    },
{
        fullTr: "Öğretmen, sınıfa girdiğinde öğrencilerin ders kitaplarını açmış olduklarını gördü.",
        words: [
            { ar: "عندما", tr: "-dığında", hk: "عِنْدَمَا" },
            { ar: "دخل", tr: "Girdi", hk: "دَخَلَ" },
            { ar: "المعلم", tr: "Öğretmen", hk: "المُعَلِّمُ" },
            { ar: "الفصل", tr: "Sınıfa", hk: "الفَصْلَ" },
            { ar: "وجد", tr: "Gördü/Buldu", hk: "وَجَدَ" },
            { ar: "الطلاب", tr: "Öğrencileri", hk: "الطُّلَّابَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "لكتبهم", tr: "Kitaplarını", hk: "لِكُتُبِهِمُ" },
            { ar: "المدرسية", tr: "Ders", hk: "المَدْرَسِيَّةِ" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "فاتِحِينَ", 
                correct: true, 
                features: ["İsm-i Fail'dir", "Hâl konumundadır", "Öğrenciler (çoğul) ile uyumludur"], 
                type: "İsim (Hâl)" 
            },
            { 
                ar: "مفتوح", 
                correct: false, 
                features: ["Açılmış (edilgen) demektir", "Burada öğrencilerin aktif eylemi söz konusu olduğu için etken yapı gerekir"], 
                type: "İsm-i Meful" 
            }
        ]
    },
    {
        fullTr: "Kütüphanede, çeşitli bilim dallarında yazılmış binlerce kitap bulunmaktadır.",
        words: [
            { ar: "يوجد", tr: "Bulunmaktadır", hk: "يُوجَدُ" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "المكتبة", tr: "Kütüphane", hk: "المَكْتَبَةِ" },
            { ar: "آلاف", tr: "Binlerce", hk: "آلَافُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "المكتوبة", tr: "Yazılmış", hk: "المَكْتُوبَةِ" },
            { ar: "في", tr: "-da", hk: "فِي" },
            { ar: "مجالات", tr: "Alanlarında", hk: "مَجَالَاتِ" },
            { ar: "مختلفة", tr: "Çeşitli", hk: "مُخْتَلِفَةٍ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "الكُتُبِ", 
                correct: true, 
                features: ["Kitaplar demektir", "Binlerce (Alâf) kelimesinden sonra muzafun ileyh olarak mecrur gelir"], 
                type: "İsim (Çoğul)" 
            },
            { 
                ar: "كاتب", 
                correct: false, 
                features: ["Yazar demektir", "Cümledeki 'yazılmış' sıfatı ile anlamca uyumsuzdur"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Spor yapmak, insanı hastalıklardan korur ve ona zindelik kazandırır.",
        words: [
            { ar: "ممارسة", tr: "Yapmak", hk: "مُمَارَسَةُ" },
            { ar: "الرياضة", tr: "Spor", hk: "الرِّيَاضَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الجسم", tr: "İnsanı/Vücudu", hk: "الجِسْمَ" },
            { ar: "من", tr: "-den", hk: "مِن" },
            { ar: "الأمراض", tr: "Hastalıklardan", hk: "الأَمْرَاضِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "تَحْمِي", 
                correct: true, 
                features: ["Korur demektir", "Özne müennes (mümaresah) olduğu için fiil müennes çekimlenmiştir"], 
                type: "Fiil" 
            },
            { 
                ar: "يحمي", 
                correct: false, 
                features: ["Müzekker çekimdir", "Özne olan 'mümaresah' kelimesiyle uyumsuzdur"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Bu şehir, tarihi eserleri bakımından ülkenin en zengin şehirlerinden biridir.",
        words: [
            { ar: "هذه", tr: "Bu", hk: "هَذِهِ" },
            { ar: "المدينة", tr: "Şehir", hk: "المَدِينَةُ" },
            { ar: "هي", tr: "...", hk: "هِيَ" },
            { ar: "الأكثر", tr: "En çok/En fazla", hk: "الأَكْثَرُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "بالمعالم", tr: "Eserler bakımından", hk: "بِالْمَعَالِمِ" },
            { ar: "التاريخية", tr: "Tarihi", hk: "التَّارِيخِيَّةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "غِنًى", 
                correct: true, 
                features: ["Zenginlik demektir", "Temyiz görevindedir", "Ekser kelimesinden sonra anlamı netleştirmek için gelmiştir"], 
                type: "İsim (Temyiz)" 
            },
            { 
                ar: "غني", 
                correct: false, 
                features: ["Zengin demektir", "El-Ekser'den sonra mastar formunda temyiz gereklidir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Gökyüzü akşamleyin muhteşem bir renk cümbüşüne bürünür.",
        words: [
            { ar: "تتزين", tr: "Süslenir/Bürünür", hk: "تَتَزَيَّنُ" },
            { ar: "السماء", tr: "Gökyüzü", hk: "السَّمَاءُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "بألوان", tr: "Renklerle", hk: "بِأَلْوَانٍ" },
            { ar: "رائعة", tr: "Muhteşem", hk: "رَائِعَةٍ" },
            { ar: "عند", tr: "-da/de", hk: "عِنْدَ" },
            { ar: "الغروب", tr: "Gün batımı", hk: "الغُرُوبِ" }
        ],
        targetIndex: 2,
        options: [
            { 
                ar: "مَساءً", 
                correct: true, 
                features: ["Akşamleyin demektir", "Zarf-ı Zaman (zaman zarfı) olduğu için mansuptur"], 
                type: "Zarf" 
            },
            { 
                ar: "أمس", 
                correct: false, 
                features: ["Dün demektir", "Geniş zamanlı bir fiille anlamca uyumsuzdur"], 
                type: "Zarf" 
            }
        ]
    },
{
        fullTr: "Eğer insanlar doğal kaynakları korumaya özen göstermeselerdi, hayat dünyada imkansız hale gelirdi.",
        words: [
            { ar: "لو", tr: "Eğer ... olsaydı", hk: "لَوْ" },
            { ar: "لم", tr: "...meselerdi", hk: "لَمْ" },
            { ar: "يهتم", tr: "Özen göstermek", hk: "يَهْتَمَّ" },
            { ar: "البشر", tr: "İnsanlar", hk: "البَشَرُ" },
            { ar: "بحماية", tr: "Korumaya", hk: "بِحِمَايَةِ" },
            { ar: "الطبيعة", tr: "Doğayı", hk: "الطَّبِيعَةِ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "الحياة", tr: "Hayat", hk: "الحَيَاةُ" },
            { ar: "مستحيلة", tr: "İmkansız", hk: "مُسْتَحِيلَةً" }
        ],
        targetIndex: 6,
        options: [
            { 
                ar: "لَأَصْبَحَتِ", 
                correct: true, 
                features: ["Lev (Şart) edatının cevabıdır", "Başındaki 'La' pekiştirme içindir", "Müennes (Hayat) kelimesine uyar"], 
                type: "Fiil (Cevap)" 
            },
            { 
                ar: "أصبحت", 
                correct: false, 
                features: ["Bağlamda 'Lev' edatının cevabı için pekiştirme 'lam'ı (Lâ-) kullanımı daha profesyonel ve yaygındır"], 
                type: "Fiil" 
            }
        ]
    },
    {
        fullTr: "Bilimsel ilerleme, toplumların refah düzeyini yükselten temel itici güçtür.",
        words: [
            { ar: "التقدم", tr: "İlerleme", hk: "التَّقَدُّمُ" },
            { ar: "العلمي", tr: "Bilimsel", hk: "العِلْمِيُّ" },
            { ar: "هو", tr: "o", hk: "هُوَ" },
            { ar: "القوة", tr: "Güçtür", hk: "القُوَّةُ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "التي", tr: "ki o", hk: "الَّتِي" },
            { ar: "ترفع", tr: "Yükselten", hk: "تَرْفَعُ" },
            { ar: "مستوى", tr: "Düzeyini", hk: "مُسْتَوَى" },
            { ar: "الرفاهية", tr: "Refah", hk: "الرَّفَاهِيَةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "الدَّافِعَةُ", 
                correct: true, 
                features: ["İtici/Sürükleyici demektir", "Güç (Kuvve) kelimesinin sıfatıdır", "Müennes gelmiştir"], 
                type: "Sıfat (İsm-i Fail)" 
            },
            { 
                ar: "دفع", 
                correct: false, 
                features: ["Ödeme/İtme demektir", "İsimdir, sıfat tamlamasına yapısal olarak uymaz"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Hava kirliliği ne kötü bir sorundur! Çünkü tüm canlıların sağlığını tehdit ediyor.",
        words: [
            { ar: "بئس", tr: "Ne kötü!", hk: "بِئْسَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "تلوث", tr: "Kirlilik", hk: "تَلَوُّثُ" },
            { ar: "الهواء", tr: "Hava", hk: "الهَوَاءِ" },
            { ar: "لأنه", tr: "Çünkü o", hk: "لِأَنَّهُ" },
            { ar: "يهدد", tr: "Tehdit ediyor", hk: "يُهَدِّدُ" },
            { ar: "صحة", tr: "Sağlığını", hk: "صِحَّةِ" },
            { ar: "الكائنات", tr: "Canlıların", hk: "الكَائِنَاتِ" }
        ],
        targetIndex: 1,
        options: [
            { 
                ar: "المُشْكِلَةُ", 
                correct: true, 
                features: ["Sorun demektir", "Yergi fiili olan 'Be'se'nin failidir (öznesi)"], 
                type: "İsim (Fail)" 
            },
            { 
                ar: "مشكلة", 
                correct: false, 
                features: ["Belirsiz (nekre) gelmiştir", "Be'se ve Ni'me fiillerinden sonra fail olan isim elif-lam takılı gelmelidir"], 
                type: "İsim" 
            }
        ]
    },
    {
        fullTr: "Sporcular, büyük bir gayretle bitiş çizgisine doğru koşuyorlardı.",
        words: [
            { ar: "كان", tr: "İdiler", hk: "كَانَ" },
            { ar: "الرياضيون", tr: "Sporcular", hk: "الرِّيَاضِيُّونَ" },
            { ar: "يركضون", tr: "Koşuyorlardı", hk: "يَرْكُضُونَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "نحو", tr: "Doğru", hk: "نَحْوَ" },
            { ar: "خط", tr: "Çizgisine", hk: "خَطِّ" },
            { ar: "النهاية", tr: "Bitiş", hk: "النِّهَايَةِ" }
        ],
        targetIndex: 3,
        options: [
            { 
                ar: "بِجِدٍّ", 
                correct: true, 
                features: ["Ciddiyetle/Gayretle demektir", "Hâl görevindedir", "Eylemin nasıl yapıldığını açıklar"], 
                type: "Zarf" 
            },
            { 
                ar: "جديد", 
                correct: false, 
                features: ["Yeni demektir", "Anlamca sporcunun koşu tarzını nitelemeye uygun değildir"], 
                type: "Sıfat" 
            }
        ]
    },
    {
        fullTr: "Arapça öğrenmek, İslam medeniyetinin tarihini ve kültürünü anlamanın anahtarıdır.",
        words: [
            { ar: "تعلم", tr: "Öğrenmek", hk: "تَعَلُّمُ" },
            { ar: "اللغة", tr: "Dilini", hk: "اللُّغَةِ" },
            { ar: "العربية", tr: "Arapça", hk: "العَرَبِيَّةِ" },
            { ar: "هو", tr: "o", hk: "هُوَ" },
            { ar: "_______", tr: "???", hk: "_______" },
            { ar: "لفهم", tr: "Anlamanın", hk: "لِفَهْمِ" },
            { ar: "تاريخ", tr: "Tarihini", hk: "تَارِيخِ" },
            { ar: "الحضارة", tr: "Medeniyetinin", hk: "الحَضَارَةِ" },
            { ar: "الإسلامية", tr: "İslam", hk: "الإِسْلَامِيَّةِ" }
        ],
        targetIndex: 4,
        options: [
            { 
                ar: "المِفْتاحُ", 
                correct: true, 
                features: ["Anahtar demektir", "Haber konumundadır", "Mecazi anlamda 'temel araç' olarak kullanılmıştır"], 
                type: "İsim" 
            },
            { 
                ar: "فتح", 
                correct: false, 
                features: ["Açmak/Fetih demektir", "Bağlamdaki 'anahtar' (alet ismi) yapısına uymaz"], 
                type: "İsim" 
            }
        ]
    }
];
         questions = shuffleQuestions(questions);
    

        let currentQIndex = 0;
        let isAnswered = false; // O anki sorunun cevaplanıp cevaplanmadığını tutar

        function loadQuestion() {
    const q = questions[currentQIndex];
    const container = document.getElementById('sentence-container');
    const optionsBox = document.getElementById('options-container');
    const fullSentBox = document.getElementById('full-sentence-display');
    const feedbackOverlay = document.getElementById('feedback-overlay');
    
    isAnswered = false; // Yeni soruda bayrağı sıfırla

    container.innerHTML = '';
    optionsBox.innerHTML = '';
    feedbackOverlay.style.display = 'none'; 
    
    fullSentBox.innerHTML = `"${q.fullTr}"`;

    // --- YENİ: Dinamik Yazı Boyutu (Tek satıra sığdırmak için) ---
    let fontSize = "6.5vh"; 
    if (q.words.length > 8) fontSize = "5.2vh";
    if (q.words.length > 11) fontSize = "4.2vh";
    if (q.words.length > 14) fontSize = "3.5vh";
    // ---------------------------------------------------------

    q.words.forEach((item, index) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'word-group' + (index === q.targetIndex ? ' target-group' : '');
        
        groupDiv.innerHTML = `
            <span class="tr-meaning">${item.tr}</span>
            <span class="arabic-word" style="font-size: ${fontSize}">${item.ar}</span>
        `;

        groupDiv.onclick = () => {
            // Boşluk cevaplanınca doğru kelime yerinde kalır
            if (index === q.targetIndex) return;
            const isShowing = groupDiv.classList.toggle('show-tr');
            const arabicSpan = groupDiv.querySelector('.arabic-word');
            
            if (isShowing) {
                arabicSpan.innerText = item.hk;
                arabicSpan.style.color = "#e74c3c"; // Harekeli olduğunu belli etmek için kırmızımsı ton
            } else {
                arabicSpan.innerText = item.ar;
                arabicSpan.style.color = "inherit";
            }
        };

        container.appendChild(groupDiv);
    });
setTimeout(runWordHintSequence, 350);
    q.options.forEach((opt, idx) => {
        const card = document.createElement('div');
        card.className = 'option-card';
        card.id = `opt-card-${idx}`;

        let featuresHtml = "";
        opt.features.forEach(f => {
            featuresHtml += `<li>${f}</li>`;
        });

        card.innerHTML = `
            <div class="answer-zone" id="ans-${idx}">
                <span class="opt-arabic">${opt.ar}</span>
            </div>
            
            <div class="info-zone" onclick="toggleInfo(event, 'opt-card-${idx}')">
                <div class="info-icon">💡</div>
            </div>

            <div class="info-overlay">
                <div class="close-info" onclick="toggleInfo(event, 'opt-card-${idx}')">✖</div>
                <div class="info-title">${opt.type}</div>
                <ul>${featuresHtml}</ul>
            </div>
        `;
        
        optionsBox.appendChild(card);

        const ansZone = document.getElementById(`ans-${idx}`);
        ansZone.onclick = () => checkAnswer(opt, card, ansZone);
    });
} // <--- FONKSİYON TAM OLARAK BURADA BİTİYOR
        function toggleInfo(event, cardId) {
            event.stopPropagation(); // Kartın diğer tıklama olaylarını durdur
            const card = document.getElementById(cardId);
            const overlay = card.querySelector('.info-overlay');
            
            if (overlay.classList.contains('show-info')) {
                overlay.classList.remove('show-info');
            } else {
                // Diğer açık olanları kapat
                document.querySelectorAll('.show-info').forEach(el => el.classList.remove('show-info'));
                overlay.classList.add('show-info');
            }
        }

        function checkAnswer(selectedOpt, cardElement, ansZoneElement) {
    if(isAnswered) return;
    
    const feedbackOverlay = document.getElementById('feedback-overlay');
    isAnswered = true;

    // Tüm cevap alanlarını pasif yap
    document.querySelectorAll('.answer-zone').forEach(zone => {
        zone.classList.add('disabled-answer');
    });

    if (selectedOpt.correct) {
        cardElement.classList.add('correct');
    } else {
        cardElement.classList.add('wrong');
        // Yanlışta doğru şık da yeşil görünsün
        const dogruSira = questions[currentQIndex].options.findIndex(o => o.correct);
        const dogruKart = document.getElementById(`opt-card-${dogruSira}`);
        if (dogruKart) dogruKart.classList.add('correct');
    }

    // Doğru kelime cümledeki boşluğa yerleşir
    const dogru = questions[currentQIndex].options.find(o => o.correct);
    const bosluk = document.querySelector('.target-group');
    if (bosluk && dogru) {
        bosluk.querySelector('.arabic-word').innerText = dogru.ar;
        bosluk.classList.add('dolu');
    }

    // Butonu görünür yap
    feedbackOverlay.style.display = 'block'; 
}

        function nextQuestion() {
            currentQIndex++;
            if (currentQIndex < questions.length) {
                loadQuestion();
            } else {
                document.querySelector('.container').innerHTML = `
                    <div style="flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center;">
                        <h1 style="color:var(--primary); font-size:5vh;">Tebrikler! 🎉</h1>
                        <p style="font-size:3vh;">Tüm alıştırmalar bitti.</p>
                        <button class="next-btn" onclick="location.reload()">Tekrar Oyna</button>
                    </div>
                `;
            }
        }

        loadQuestion();

function openPdf(fileName) {
    // Mobil kontrolü (Genişlik 1024px'den küçükse açma)
    if (window.innerWidth <= 1024) {
        return; 
    }
    
    const container = document.getElementById('pdf-viewer-container');
    const frame = document.getElementById('pdf-frame');
    const fullSentence = document.getElementById('full-sentence-display');
    const optionsArea = document.getElementById('options-container');

    // 1. AÇIK OLAN TÜM İPUCU (OVERLAY) PENCERELERİNİ KAPAT
    document.querySelectorAll('.show-info').forEach(el => {
        el.classList.remove('show-info');
    });

    // 2. PDF kutusunu görünür yap ve sınıf ekle
    container.style.display = 'block';
    document.body.classList.add('pdf-open');

    // 3. Konumlandırma
    const sentenceTop = document.getElementById('full-sentence-display').offsetTop;
    container.style.top = sentenceTop + "px";
    container.style.height = (window.innerHeight - sentenceTop) + "px";

    // 4. PDF dosyasını yükle (GÜNCELLENEN KISIM)
    // #view=FitH: PDF'i yatay genişliğe tam sığdırır.
    // toolbar=0: Gereksiz araç çubuklarını gizleyerek alandan tasarruf sağlar.
    frame.src = fileName + "#view=FitH&toolbar=0&navpanes=0&scrollbar=1";

    // 5. Arkadaki öğeleri gizle
    if(fullSentence) fullSentence.style.visibility = 'hidden';
    if(optionsArea) optionsArea.style.visibility = 'hidden';
}
function closePdf() {
    const container = document.getElementById('pdf-viewer-container');
    const fullSentence = document.getElementById('full-sentence-display');
    const optionsArea = document.getElementById('options-container');
    
    // Kapatma işlemleri
    container.style.display = 'none';
    document.getElementById('pdf-frame').src = ""; 
    document.body.classList.remove('pdf-open');

    // Gizlenen öğeleri geri getir
    if(fullSentence) fullSentence.style.visibility = 'visible';
    if(optionsArea) optionsArea.style.visibility = 'visible';
}


function startActivity() {
    // Başlangıç ekranını kaldır
    document.getElementById('start-overlay').style.display = 'none';
    // Tam ekrana geçiş yap
    enterFullscreen();
}

function enterFullscreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        enterFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Tam ekran değişimini dinleyip ikonları/sınıfları güncelle
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        document.body.classList.add('fullscreen-mode');
    } else {
        document.body.classList.remove('fullscreen-mode');
    }
});
// Soruları rastgele karıştırmak için Fisher-Yates algoritması
function shuffleQuestions(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
function runWordHintSequence() {
    const words = document.querySelectorAll('.word-group');
    words.forEach((word, index) => {
        setTimeout(() => {
            word.classList.add('reveal-pulse');
            // Animasyon bittikten sonra sınıfı kaldır ki tekrar tıklanabilsin
            setTimeout(() => {
                word.classList.remove('reveal-pulse');
            }, 600);
        }, index * 150); // 150ms arayla kelimeler parlar
    });
}