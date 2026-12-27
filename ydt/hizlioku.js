const colorPalette = [
            '#e67e22', '#8e44ad', '#2980b9', '#c0392b', '#16a085', 
            '#2c3e50', '#d35400', '#27ae60', '#7f8c8d', '#f1c40f'
        ];

        // --- VERİ ---
        // 'vowelized' alanı: Soru olmayan (gri) kelimelere tıklandığında görünecek harekeli hal.
        const sentences = [
            {
                trHtml: `
                    <span id="tr-1-cogunlugu" class="tr-word" onclick="handleTrClick('tr-1-cogunlugu')">Dünyadaki</span>
                    <span id="tr-1-insanlarin" class="tr-word" onclick="handleTrClick('tr-1-insanlarin')">insanların</span>
                    <span id="tr-1-cogu" class="tr-word" onclick="handleTrClick('tr-1-cogu')">çoğu,</span>
                    <span id="tr-1-internet" class="tr-word" onclick="handleTrClick('tr-1-internet')">interneti</span>
                    <span id="tr-1-ve" class="tr-word" onclick="handleTrClick('tr-1-ve')">ve</span>
                    <span id="tr-1-sosyal" class="tr-word" onclick="handleTrClick('tr-1-sosyal')">sosyal</span>
                    <span id="tr-1-iletisim" class="tr-word" onclick="handleTrClick('tr-1-iletisim')">iletişim</span>
                    <span id="tr-1-siteler" class="tr-word" onclick="handleTrClick('tr-1-siteler')">sitelerini</span>
                    <span id="tr-1-kullaniyor" class="tr-word" onclick="handleTrClick('tr-1-kullaniyor')">kullanıyor.</span>
                `,
                words: [
                    { 
                        text: "يستخدم", isTarget: true, refId: "tr-1-kullaniyor", 
                        correct: "يَسْتَخْدِمُ", 
                        options: ["يَسْتَخْدِمُ", "يُسْتَخْدَمُ", "يَسْتَخْدِمَ", "يَسْتَخْدِمِ"] 
                    },
                    { 
                        text: "معظم", isTarget: true, refId: "tr-1-cogu", 
                        correct: "مُعْظَمُ",
                        options: ["مُعْظَمُ", "مُعْظَمَ", "مُعْظَمِ", "مَعْظَمُ"] 
                    },
                    { 
                        text: "الناس", isTarget: true, refId: "tr-1-insanlarin", 
                        correct: "النَّاسِ",
                        options: ["النَّاسِ", "النَّاسَ", "النَّاسُ", "النَّاسْ"] 
                    },
                    { text: "في", isTarget: false, refId: "tr-1-cogunlugu", vowelized: "فِي" },
                    { text: "العالم", isTarget: false, refId: "tr-1-cogunlugu", vowelized: "العَالَمِ" },
                    { 
                        text: "الإنترنت", isTarget: true, refId: "tr-1-internet", 
                        correct: "الإِنْتَرْنِتَ",
                        options: ["الإِنْتَرْنِتَ", "الإِنْتَرْنِتُ", "الإِنْتَرْنِتِ", "الأَنْتَرْنِتَ"] 
                    },
                    { text: "ومواقع", isTarget: false, refId: "tr-1-siteler", vowelized: "وَمَوَاقِعَ" },
                    { text: "التواصل", isTarget: false, refId: "tr-1-iletisim", vowelized: "التَّوَاصُلِ" },
                    { 
                        text: "الاجتماعي", isTarget: true, refId: "tr-1-sosyal", 
                        correct: "الاجْتِمَاعِيِّ",
                        options: ["الاجْتِمَاعِيِّ", "الاجْتِمَاعِيُّ", "الاجْتِمَاعِيَّ", "الاجْتِمَاعِيْ"] 
                    }
                ]
            },
            {
                trHtml: `
                    <span id="tr-2-dogum" class="tr-word" onclick="handleTrClick('tr-2-dogum')">Doğumdan</span>
                    <span id="tr-2-sonra" class="tr-word" onclick="handleTrClick('tr-2-sonra')">sonra</span>
                    <span id="tr-2-cocuk" class="tr-word" onclick="handleTrClick('tr-2-cocuk')">çocuğa</span>
                    <span id="tr-2-belirli" class="tr-word" onclick="handleTrClick('tr-2-belirli')">belirli</span>
                    <span id="tr-2-zaman" class="tr-word" onclick="handleTrClick('tr-2-zaman')">zamanlarda</span>
                    <span id="tr-2-uygun" class="tr-word" onclick="handleTrClick('tr-2-uygun')">uygun</span>
                    <span id="tr-2-asi" class="tr-word" onclick="handleTrClick('tr-2-asi')">aşılar</span>
                    <span id="tr-2-verilmeli" class="tr-word" onclick="handleTrClick('tr-2-verilmeli')">verilmelidir.</span>
                `,
                words: [
                    { text: "يجب", isTarget: false, refId: "tr-2-verilmeli", vowelized: "يَجِبُ" },
                    { text: "أن", isTarget: false, refId: "tr-2-verilmeli", vowelized: "أَنْ" },
                    { text: "يُعطى", isTarget: false, refId: "tr-2-verilmeli", vowelized: "يُعْطَى" },
                    { 
                        text: "الطفل", isTarget: true, refId: "tr-2-cocuk", 
                        correct: "الطِّفْلُ",
                        options: ["الطِّفْلُ", "الطِّفْلَ", "الطِّفْلِ", "الطَّفْلُ"] 
                    },
                    { text: "بعد", isTarget: false, refId: "tr-2-sonra", vowelized: "بَعْدَ" },
                    { 
                        text: "الولادة", isTarget: true, refId: "tr-2-dogum", 
                        correct: "الوِلَادَةِ",
                        options: ["الوِلَادَةِ", "الوِلَادَةَ", "الوِلَادَةُ", "الوَلَّادَةِ"] 
                    },
                    { 
                        text: "اللقاحات", isTarget: true, refId: "tr-2-asi", 
                        correct: "اللَّقَاحَاتِ",
                        options: ["اللَّقَاحَاتِ", "اللَّقَاحَاتُ", "اللَّقَاحَاتَ", "اللُّقَاحَاتِ"] 
                    },
                    { 
                        text: "المناسبة", isTarget: true, refId: "tr-2-uygun", 
                        correct: "المُنَاسِبَةَ",
                        options: ["المُنَاسِبَةَ", "المُنَاسِبَةُ", "المُنَاسِبَةِ", "المُنَاسَبَةَ"] 
                    },
                    { text: "في", isTarget: false, refId: "tr-2-zaman", vowelized: "فِي" },
                    { text: "المواعيد", isTarget: false, refId: "tr-2-zaman", vowelized: "المَوَاعِيدِ" },
                    { text: "المحددة", isTarget: false, refId: "tr-2-belirli", vowelized: "المُحَدَّدَةِ" }
                ]
            },
            {
                trHtml: `
                    <span id="tr-3-kus" class="tr-word" onclick="handleTrClick('tr-3-kus')">Kuş</span>
                    <span id="tr-3-goc" class="tr-word" onclick="handleTrClick('tr-3-goc')">göçü</span>
                    <span id="tr-3-olgu" class="tr-word" onclick="handleTrClick('tr-3-olgu')">olgusu,</span>
                    <span id="tr-3-bin" class="tr-word" onclick="handleTrClick('tr-3-bin')">binlerce</span>
                    <span id="tr-3-yil" class="tr-word" onclick="handleTrClick('tr-3-yil')">yıldan</span>
                    <span id="tr-3-beri" class="tr-word" onclick="handleTrClick('tr-3-beri')">beri</span>
                    <span id="tr-3-bilinir" class="tr-word" onclick="handleTrClick('tr-3-bilinir')">bilinmektedir.</span>
                `,
                words: [
                    { text: "إن", isTarget: false, refId: "tr-3-olgu", vowelized: "إِنَّ" },
                    { 
                        text: "ظاهرة", isTarget: true, refId: "tr-3-olgu", 
                        correct: "ظَاهِرَةَ",
                        options: ["ظَاهِرَةَ", "ظَاهِرَةُ", "ظَاهِرَةِ", "ظَاهِرَةْ"] 
                    },
                    { 
                        text: "هجرة", isTarget: true, refId: "tr-3-goc", 
                        correct: "هِجْرَةِ",
                        options: ["هِجْرَةِ", "هِجْرَةَ", "هِجْرَةُ", "هَجْرَةِ"] 
                    },
                    { 
                        text: "الطيور", isTarget: true, refId: "tr-3-kus", 
                        correct: "الطُّيُورِ",
                        options: ["الطُّيُورِ", "الطُّيُورَ", "الطُّيُورُ", "الطَّيُورِ"] 
                    },
                    { 
                        text: "معروفة", isTarget: true, refId: "tr-3-bilinir", 
                        correct: "مَعْرُوفَةٌ",
                        options: ["مَعْرُوفَةٌ", "مَعْرُوفَةً", "مَعْرُوفَةٍ", "مَعْرُفَةٌ"] 
                    },
                    { text: "منذ", isTarget: false, refId: "tr-3-beri", vowelized: "مُنْذُ" },
                    { text: "آلاف", isTarget: false, refId: "tr-3-bin", vowelized: "آلَافِ" },
                    { text: "السنين", isTarget: false, refId: "tr-3-yil", vowelized: "السِّنِينَ" }
                ]
            },
            {
                trHtml: `
                    <span id="tr-4-pc" class="tr-word" onclick="handleTrClick('tr-4-pc')">Bilgisayar</span>
                    <span id="tr-4-hayat" class="tr-word" onclick="handleTrClick('tr-4-hayat')">hayatta</span>
                    <span id="tr-4-bir" class="tr-word" onclick="handleTrClick('tr-4-bir')">bir</span>
                    <span id="tr-4-zorunluluk" class="tr-word" onclick="handleTrClick('tr-4-zorunluluk')">zorunluluk</span>
                    <span id="tr-4-oldu" class="tr-word" onclick="handleTrClick('tr-4-oldu')">oldu</span>
                    <span id="tr-4-ve" class="tr-word" onclick="handleTrClick('tr-4-ve')">ve</span>
                    <span id="tr-4-kullanim" class="tr-word" onclick="handleTrClick('tr-4-kullanim')">kullanımı</span>
                    <span id="tr-4-onemli" class="tr-word" onclick="handleTrClick('tr-4-onemli')">önemli</span>
                    <span id="tr-4-hale" class="tr-word" onclick="handleTrClick('tr-4-hale')">hale geldi.</span>
                `,
                words: [
                    { text: "صار", isTarget: false, refId: "tr-4-oldu", vowelized: "صَارَ" },
                    { 
                        text: "الحاسوب", isTarget: true, refId: "tr-4-pc", 
                        correct: "الحَاسُوبُ",
                        options: ["الحَاسُوبُ", "الحَاسُوبَ", "الحَاسُوبِ", "الحَاسِبُ"] 
                    },
                    { 
                        text: "ضرورة", isTarget: true, refId: "tr-4-zorunluluk", 
                        correct: "ضَرُورَةً",
                        options: ["ضَرُورَةً", "ضَرُورَةٌ", "ضَرُورَةٍ", "ضَرُورَةْ"] 
                    },
                    { text: "في", isTarget: false, refId: "tr-4-hayat", vowelized: "فِي" },
                    { 
                        text: "الحياة", isTarget: true, refId: "tr-4-hayat", 
                        correct: "الحَيَاةِ",
                        options: ["الحَيَاةِ", "الحَيَاةَ", "الحَيَاةُ", "الحَيَاةْ"] 
                    },
                    { text: "وأصبح", isTarget: false, refId: "tr-4-hale", vowelized: "وَأَصْبَحَ" },
                    { 
                        text: "استعماله", isTarget: true, refId: "tr-4-kullanim", 
                        correct: "اِسْتِعْمَالُهُ",
                        options: ["اِسْتِعْمَالُهُ", "اِسْتِعْمَالَهُ", "اِسْتِعْمَالِهِ", "اِسْتَعْمَالُهُ"] 
                    },
                    { 
                        text: "مهما", isTarget: true, refId: "tr-4-onemli", 
                        correct: "مُهِمًّا",
                        options: ["مُهِمًّا", "مُهِمٌّ", "مُهِمٍّ", "مَهَمًّا"] 
                    }
                ]
            },
            {
                trHtml: `
                    <span id="tr-5-ulus" class="tr-word" onclick="handleTrClick('tr-5-ulus')">Uluslararası</span>
                    <span id="tr-5-astro" class="tr-word" onclick="handleTrClick('tr-5-astro')">Astronomi</span>
                    <span id="tr-5-birlik" class="tr-word" onclick="handleTrClick('tr-5-birlik')">Birliği,</span>
                    <span id="tr-5-meteor" class="tr-word" onclick="handleTrClick('tr-5-meteor')">meteoru</span>
                    <span id="tr-5-kucuk" class="tr-word" onclick="handleTrClick('tr-5-kucuk')">küçük</span>
                    <span id="tr-5-hacim" class="tr-word" onclick="handleTrClick('tr-5-hacim')">hacimli</span>
                    <span id="tr-5-sert" class="tr-word" onclick="handleTrClick('tr-5-sert')">sert</span>
                    <span id="tr-5-cisim" class="tr-word" onclick="handleTrClick('tr-5-cisim')">cisim</span>
                    <span id="tr-5-olarak" class="tr-word" onclick="handleTrClick('tr-5-olarak')">olarak</span>
                    <span id="tr-5-tanim" class="tr-word" onclick="handleTrClick('tr-5-tanim')">tanımlar.</span>
                `,
                words: [
                    { text: "يعرف", isTarget: false, refId: "tr-5-tanim", vowelized: "يُعَرِّفُ" },
                    { 
                        text: "الاتحاد", isTarget: true, refId: "tr-5-birlik", 
                        correct: "الاتِّحَادُ",
                        options: ["الاتِّحَادُ", "الاتِّحَادَ", "الاتِّحَادِ", "الاتِّحَادْ"] 
                    },
                    { 
                        text: "الفلكي", isTarget: true, refId: "tr-5-astro", 
                        correct: "الفَلَكِيُّ",
                        options: ["الفَلَكِيُّ", "الفَلَكِيَّ", "الفَلَكِيِّ", "الفَلَكِيْ"] 
                    },
                    { 
                        text: "العالمي", isTarget: true, refId: "tr-5-ulus", 
                        correct: "العَالَمِيُّ",
                        options: ["العَالَمِيُّ", "العَالَمِيَّ", "العَالَمِيِّ", "العَالَمِيْ"] 
                    },
                    { 
                        text: "النيزك", isTarget: true, refId: "tr-5-meteor", 
                        correct: "النَّيْزَكَ",
                        options: ["النَّيْزَكَ", "النَّيْزَكُ", "النَّيْزَكِ", "النَّيْزِكَ"] 
                    },
                    { text: "بأنه", isTarget: false, refId: "tr-5-olarak", vowelized: "بِأَنَّهُ" },
                    { 
                        text: "جسم", isTarget: true, refId: "tr-5-cisim", 
                        correct: "جِسْمٌ",
                        options: ["جِسْمٌ", "جِسْمًا", "جِسْمٍ", "جَسْمٌ"] 
                    },
                    { 
                        text: "صلب", isTarget: true, refId: "tr-5-sert", 
                        correct: "صُلْبٌ",
                        options: ["صُلْبٌ", "صُلْبًا", "صُلْبٍ", "صَلْبٌ"] 
                    },
                    { 
                        text: "صغير", isTarget: true, refId: "tr-5-kucuk", 
                        correct: "صَغِيرُ",
                        options: ["صَغِيرُ", "صَغِيرَ", "صَغِيرِ", "صَغَّيرُ"] 
                    },
                    { 
                        text: "الحجم", isTarget: true, refId: "tr-5-hacim", 
                        correct: "الحَجْمِ",
                        options: ["الحَجْمِ", "الحَجْمَ", "الحَجْمُ", "الحُجْمِ"] 
                    }
                ]
            }
        ];

        let currentSentenceIndex = 0;
        let currentTargetIndex = -1;
        let solvedCount = 0;
        let totalTargets = 0;
        let questionTimerInterval;
        const QUESTION_TIME_LIMIT = 15;

       function loadSentence(index) {
            // -- YAMA BAŞLANGICI: Panel Görünümlerini Sıfırla --
            document.getElementById('success-panel').style.display = 'none'; // Bitiş panelini gizle
            document.getElementById('options-grid').style.display = 'grid';  // Şıkları göster
            document.getElementById('timer-box').style.visibility = 'visible'; // Sayacı göster
            // -- YAMA BİTİŞİ --

            const sonCumle = index === sentences.length - 1;
            document.getElementById('success-text').innerText = sonCumle
                ? 'Tebrikler, bütün cümleleri bitirdin!' : 'Tebrikler, Cümle Tamamlandı!';
            document.getElementById('success-btn').innerText = sonCumle ? 'Baştan Başla' : 'Sıradaki Cümle ➔';

            const data = sentences[index];
            const arContainer = document.getElementById('arabic-container');
            const trContainer = document.getElementById('turkish-container');
            
            arContainer.innerHTML = '';
            trContainer.innerHTML = data.trHtml;
            resetOptionsGrid();
            
            solvedCount = 0;
            totalTargets = data.words.filter(w => w.isTarget).length;
            let colorIndex = 0;

            data.words.forEach((item, idx) => {
                const span = document.createElement('span');
                span.innerText = item.text + " ";
                span.className = 'word-span';
                span.id = `word-${idx}`;
                
                if (item.isTarget) {
                    span.classList.add('interact-word');
                    const myColor = colorPalette[colorIndex % colorPalette.length];
                    span.dataset.color = myColor; 
                    span.style.color = myColor; 
                    colorIndex++;
                } else {
                    span.style.color = '#7f8c8d';
                }
                
                span.onclick = () => handleArabicClick(idx, item.refId, item.isTarget);
                arContainer.appendChild(span);
            });
        }

        function resetOptionsGrid() {
            const grid = document.getElementById('options-grid');
            grid.innerHTML = '';
            for(let i=0; i<4; i++) {
                const div = document.createElement('div');
                div.className = 'option-btn';
                div.innerText = '...';
                div.style.color = '#eee';
                grid.appendChild(div);
            }
        }

        // --- GÜNCELLENMİŞ TIKLAMA MANTIĞI ---
        function handleArabicClick(index, refId, isTarget) {
            clearHighlights();

            const wordEl = document.getElementById(`word-${index}`);
            // Datayı alalım
            const wordData = sentences[currentSentenceIndex].words[index];

            const myColor = wordEl.dataset.color || '#2c3e50';
            wordEl.classList.add('active-highlight');

            // --- YENİ EKLENEN KISIM: GRİ KELİMEYSE HAREKELİ HALİNİ GÖSTER ---
            if (!isTarget && wordData.vowelized) {
                // Sadece metni değiştir, soru sorma.
                wordEl.innerText = wordData.vowelized + " ";
                // Okunduğunu belli etmek için rengi hafif koyulaştırabiliriz
                wordEl.style.color = '#34495e';
            }
            // ----------------------------------------------------------------

            if (refId) {
                const trEl = document.getElementById(refId);
                if(trEl) applyStyle(trEl, myColor);
            }

            if (isTarget && !wordEl.classList.contains('solved')) {
                loadOptions(index);
            } else {
                resetOptionsGrid(); 
            }
        }

        function handleTrClick(refId) {
            const words = sentences[currentSentenceIndex].words;
            let targetIdx = words.findIndex(w => w.refId === refId && w.isTarget);
            
            if (targetIdx === -1) {
                targetIdx = words.findIndex(w => w.refId === refId);
            }

            if (targetIdx !== -1) {
                handleArabicClick(targetIdx, words[targetIdx].refId, words[targetIdx].isTarget);
                const el = document.getElementById(`word-${targetIdx}`);
                el.scrollIntoView({behavior: "smooth", block: "center"});
            }
        }

        function applyStyle(el, color) {
            el.style.color = color;
            el.classList.add('active-highlight');
        }

        function clearHighlights() {
            document.querySelectorAll('.active-highlight').forEach(el => {
                el.classList.remove('active-highlight');
                if(el.classList.contains('tr-word')) el.style.color = '';
            });
            stopQuestionTimer();
        }

        function loadOptions(index) {
            currentTargetIndex = index;
            const wordObj = sentences[currentSentenceIndex].words[index];
            const grid = document.getElementById('options-grid');
            
            let shuffledOptions = [...wordObj.options].sort(() => Math.random() - 0.5);

            grid.innerHTML = '';
            shuffledOptions.forEach(opt => {
                const btn = document.createElement('div');
                btn.className = 'option-btn';
                btn.innerText = opt;
                btn.onclick = () => checkAnswer(opt, btn, wordObj.correct);
                grid.appendChild(btn);
            });

            startQuestionTimer();
        }

       function checkAnswer(selected, btnElement, correct) {
            // Çözülen kelimeye yeniden basılınca tekrar sayılmasın
            if (document.getElementById(`word-${currentTargetIndex}`).classList.contains('solved')) return;
            stopQuestionTimer();

            if (selected === correct) {
                btnElement.classList.add('correct-opt');
                solvedCount++;
                
                const wordEl = document.getElementById(`word-${currentTargetIndex}`);
                wordEl.classList.add('solved');
                wordEl.innerText = correct + " ";

                if (solvedCount === totalTargets) {
                    // -- YAMA BAŞLANGICI: Bitiş Aksiyonu --
                    // 1. Şıkları ve sayacı gizle
                    document.getElementById('options-grid').style.display = 'none';
                    document.getElementById('timer-box').style.visibility = 'hidden';
                    
                    // 2. Bitiş panelini (butonu) göster
                    document.getElementById('success-panel').style.display = 'flex';
                    // -- YAMA BİTİŞİ --
                }
            } else {
                btnElement.classList.add('wrong-opt');
            }
        }

        function startQuestionTimer() {
            const bar = document.getElementById('question-timer-bar');
            let timeLeft = QUESTION_TIME_LIMIT;
            bar.style.width = '100%';
            
            if (questionTimerInterval) clearInterval(questionTimerInterval);

            questionTimerInterval = setInterval(() => {
                timeLeft -= 0.1;
                bar.style.width = (timeLeft / QUESTION_TIME_LIMIT) * 100 + "%";
                if (timeLeft <= 0) clearInterval(questionTimerInterval);
            }, 100);
        }

        function stopQuestionTimer() {
            if (questionTimerInterval) clearInterval(questionTimerInterval);
        }

        function nextSentence() {
            stopQuestionTimer();
            currentSentenceIndex = (currentSentenceIndex + 1) % sentences.length;
            loadSentence(currentSentenceIndex);
        }

        loadSentence(0);