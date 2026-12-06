(() => {
  const panels = Array.from(document.querySelectorAll("[data-step-panel]"));
  const progressFill = document.getElementById("progressFill");
  const stepCounter = document.getElementById("stepCounter");
  const footerChapter = document.getElementById("footerChapter");
  const restartJourney = document.getElementById("restartJourney");
  const restartAtEnd = document.getElementById("restartAtEnd");
  let activeStep = 0;

  const chapterNames = [
    "سؤال المفاجأة ✧",
    "أول صورة ♡",
    "ألبوم الشقاوة والذكريات ✦",
    "جواب من القلب ✉",
    "فيلمنا إحنا ▶",
    "أغاني هنا ♫"
  ];

  function showStep(index) {
    if (index < 0 || index >= panels.length) return;
    activeStep = index;
    panels.forEach((panel, i) => {
      const active = i === index;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
      panel.setAttribute("aria-hidden", String(!active));
    });
    if (progressFill) progressFill.style.width = ((index + 1) / panels.length * 100) + "%";
    if (stepCounter) stepCounter.textContent = "مرحلة " + String(index + 1).padStart(2, "0") + " / " + String(panels.length).padStart(2, "0");
    if (footerChapter) footerChapter.textContent = chapterNames[index] || "حكاية صغيرة ورا حكاية ✧";
    const inner = panels[index].querySelector(".step-inner");
    if (inner) {
      inner.classList.remove("chapter-enter");
      void inner.offsetWidth;
      inner.classList.add("chapter-enter");
    }
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  // Each screen gets a small back button; only the current chapter is visible.
  panels.forEach((panel, index) => {
    if (index === 0) return;
    const inner = panel.querySelector(".step-inner");
    if (!inner) return;
    const back = document.createElement("button");
    back.type = "button";
    back.className = "back-button";
    back.textContent = "ارجعي للمرحلة اللي فاتت ←";
    back.addEventListener("click", () => showStep(index - 1));
    inner.insertBefore(back, inner.firstChild);
  });

  function enableButton(id) {
    const button = document.getElementById(id);
    if (button) button.disabled = false;
  }

  // Every choice gets a tiny personalized reaction, not just a selected button.
  const reactionCopy = {
    welcome: {
      laughs: "تقرير رسمي: إنتوا بتضحكوا على حاجات ملهاش أي معنى أصلًا 😂",
      talks: "أسراركم في أمان أكتر من البنك... غالبًا 🤫💗",
      adventures: "تقييم المخاطر: صاحبتين، مفيش خطط، وألف مشكلة. تحفة! ✨"
    },
    gallery: {
      chaos: "الفوضى اللي بينكم مش غلطة في النظام... دي ميزة أساسية 😂",
      comfort: "تم اكتشاف هنا كوسادة بشرية للدعم النفسي. مستوى الطبطبة: للآخر ♡",
      forever: "تم توقيع العقد: صحاب لحد ما نكبر، وبعدها نفضل نرغي في الجروب ☾"
    },
    movie: {
      comedy: "التقييم: ١١ من ١٠. النوع: كوميدي. الميزانية: قهوتين مثلجتين وقرارات غلط 😂",
      adventure: "كل حلقة فيها مفاجأة، وكاتبين السيناريو إحنا نفسنا. يا ساتر 🎬",
      "comfort-film": "فيلم يدفي القلب... وفي نصه ١٢ فضيحة لازم الناس تعرفها ♡"
    }
  };
  const reactionIds = { welcome: "welcomeReaction", gallery: "galleryReaction", movie: "movieReaction" };
  document.querySelectorAll("[data-choice-group]").forEach(group => {
    const groupName = group.getAttribute("data-choice-group");
    const buttons = Array.from(group.querySelectorAll("[data-answer]"));
    const nextByGroup = { welcome: "nextWelcome", gallery: "nextGallery", movie: "nextMovie" };
    buttons.forEach(button => {
      button.addEventListener("click", () => {
        buttons.forEach(option => {
          option.classList.toggle("is-selected", option === button);
          option.setAttribute("aria-pressed", String(option === button));
        });
        const answer = button.getAttribute("data-answer") || "";
        group.setAttribute("data-selected-answer", answer);
        if (nextByGroup[groupName]) enableButton(nextByGroup[groupName]);
        const reaction = document.getElementById(reactionIds[groupName]);
        if (reaction && reactionCopy[groupName]?.[answer]) {
          reaction.textContent = reactionCopy[groupName][answer];
          reaction.hidden = false;
          reaction.classList.remove("reaction-pop");
          void reaction.offsetWidth;
          reaction.classList.add("reaction-pop");
        }
        if (groupName === "welcome") {
          const hint = document.getElementById("welcomeHint");
          if (hint) hint.textContent = "أهووو يا ملكة! النظام حلّل شخصيتك خلاص 😂✨";
        }
        launchConfetti(9);
      });
    });
  });

  document.getElementById("nextWelcome")?.addEventListener("click", () => showStep(1));
  document.getElementById("nextPhoto")?.addEventListener("click", () => showStep(2));
  document.getElementById("nextGallery")?.addEventListener("click", () => showStep(3));
  document.getElementById("nextLetter")?.addEventListener("click", () => showStep(4));
  document.getElementById("nextMovie")?.addEventListener("click", () => showStep(5));

  // Keep the central photo hidden until the visitor deliberately reveals it.
  const photoFrame = document.getElementById("photo-reveal");
  const photoRevealCover = document.getElementById("photoRevealCover");
  const unlockPhotoButton = document.getElementById("unlockPhotoButton");
  let photoUnlocked = false;

  function revealSecretPhoto() {
    if (!photoFrame || photoUnlocked) return;
    photoUnlocked = true;
    photoFrame.classList.add("photo-unlocked");
    document.querySelector(".reveal-layout")?.classList.add("photo-pair-unlocked");
    photoRevealCover?.setAttribute("aria-hidden", "true");
    if (unlockPhotoButton) {
      unlockPhotoButton.setAttribute("aria-expanded", "true");
      unlockPhotoButton.disabled = true;
    }
    enableButton("nextPhoto");
    const hint = document.getElementById("photoHint");
    if (hint) hint.textContent = "كده المفاجأة اتكشفت! يلا كمّلي يا نجمة 😂💗";
    launchConfetti(24);
  }
  unlockPhotoButton?.addEventListener("click", revealSecretPhoto);

  // Two-photo surprise: first file becomes the large polaroid; second becomes the rear polaroid.
  const photoPairUpload = document.getElementById("photoPairUpload");
  const photoPairStatus = document.getElementById("photoPairStatus"); // No visitor upload control; media is curated by Jana.
  const photoBackPlaceholder = document.getElementById("photoBackPlaceholder");
  const backPhotoCard = document.getElementById("photo-reveal-back");
  photoPairUpload?.addEventListener("change", () => {
    const files = Array.from(photoPairUpload.files || []).filter(file => file.type.startsWith("image/")).slice(0, 2);
    if (!files.length) return;
    const heroArea = document.querySelector(".photo-placeholder");
    files.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      localObjectUrls.push(url);
      if (index === 0 && heroArea) {
        const previous = heroArea.querySelector(".uploaded-hero-photo");
        if (previous) previous.remove();
        const img = document.createElement("img");
        img.className = "uploaded-hero-photo";
        img.src = url;
        img.alt = "الصورة الأساسية لعيد الميلاد مع هنا";
        heroArea.appendChild(img);
        heroArea.classList.add("has-uploaded-photo");
        heroArea.querySelectorAll(".sun-disc, .friend-figure").forEach(el => el.hidden = true);
        const caption = heroArea.querySelector(".photo-caption");
        if (caption) caption.textContent = "أحلى صورة لينا 💗";
      } else if (index === 1 && photoBackPlaceholder) {
        const previous = photoBackPlaceholder.querySelector(".back-reveal-photo");
        if (previous) previous.remove();
        const img = document.createElement("img");
        img.className = "back-reveal-photo";
        img.src = url;
        img.alt = "الصورة التانية من ذكريات هنا";
        photoBackPlaceholder.appendChild(img);
        photoBackPlaceholder.classList.add("has-second-photo");
        const hint = photoBackPlaceholder.querySelector(".back-photo-hint");
        const art = photoBackPlaceholder.querySelector(".back-art");
        if (hint) hint.hidden = true;
        if (art) art.hidden = true;
        const caption = backPhotoCard?.querySelector(".back-photo-caption");
        if (caption) caption.textContent = "الصورة رقم ٢ ♡";
      }
    });
    if (photoPairStatus) {
      photoPairStatus.textContent = files.length === 2
        ? "أهو! الصورة الكبيرة والتانية اتحطّوا 💗 بس دول ظاهرين في المعاينة عندك. عشان هنا تشوفهم عندها كمان، ابعتيلي الصور هنا."
        : "الصورة الأولى اتحطّت! اختاري صورة تانية عشان الإطار اللي ورا يبقى فيه صورة هو كمان 💗";
    }
    photoPairUpload.value = "";
  });

  // The letter is sealed until the visitor taps its seal/open button.
  const letterCard = document.getElementById("letterCard");
  const letterInside = document.getElementById("letterInside");
  const letterCoverCopy = document.getElementById("letterCoverCopy");
  const openLetterButton = document.getElementById("openLetterButton");
  let letterOpened = false;
  openLetterButton?.addEventListener("click", () => {
    if (letterOpened) return;
    letterOpened = true;
    letterCard?.classList.add("letter-opened");
    if (letterInside) letterInside.hidden = false;
    if (letterCoverCopy) letterCoverCopy.hidden = true;
    enableButton("nextLetter");
    const hint = document.getElementById("letterHint");
    if (hint) hint.textContent = "أهو الجواب اتفتح! يلا بلاش عياط بقى 😭💗";
    launchConfetti(28);
  });

  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const video = document.getElementById("friendVideo");
  const videoPlaceholder = document.getElementById("videoPlaceholder");
  const previewPlay = document.getElementById("previewPlay");
  let audioContext = null;
  let musicOn = false;
  let activeNodes = [];
  let nextRoundTimer = null;

  // Browser-generated birthday melody. The playlist still lives on the final chapter.
  const notes = [
    ["G4", .28], ["G4", .28], ["A4", .52], ["G4", .52], ["C5", .52], ["B4", .86],
    ["G4", .28], ["G4", .28], ["A4", .52], ["G4", .52], ["D5", .52], ["C5", .86],
    ["G4", .28], ["G4", .28], ["G5", .52], ["E5", .52], ["C5", .52], ["B4", .52], ["A4", .9],
    ["F5", .28], ["F5", .28], ["E5", .52], ["C5", .52], ["D5", .52], ["C5", 1.15]
  ];
  const hz = {G4:392, A4:440, B4:493.88, C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99};

  function updateMusicButton() {
    if (!musicToggle || !musicLabel) return;
    musicToggle.setAttribute("aria-pressed", String(musicOn));
    musicLabel.textContent = musicOn ? "وقّفي الموسيقى" : "شغّلي أغنية عيد الميلاد";
  }

  function clearMusic() {
    musicOn = false;
    if (nextRoundTimer) {
      window.clearTimeout(nextRoundTimer);
      nextRoundTimer = null;
    }
    activeNodes.forEach(node => {
      try { node.stop(); } catch (_) {}
      try { node.disconnect(); } catch (_) {}
    });
    activeNodes = [];
    updateMusicButton();
  }

  function pauseOtherAudio(exceptAudio = null) {
    document.querySelectorAll(".uploaded-audio").forEach(audio => {
      if (audio !== exceptAudio) audio.pause();
    });
    if (video && video !== exceptAudio && !video.paused) video.pause();
    if (musicOn) clearMusic();
  }

  function playPhrase() {
    if (!musicOn || !audioContext) return;
    const start = audioContext.currentTime + .06;
    let cursor = start;
    notes.forEach(([note, length]) => {
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(hz[note], cursor);
      volume.gain.setValueAtTime(.0001, cursor);
      volume.gain.exponentialRampToValueAtTime(.10, cursor + .025);
      volume.gain.exponentialRampToValueAtTime(.0001, cursor + length);
      oscillator.connect(volume);
      volume.connect(audioContext.destination);
      oscillator.start(cursor);
      oscillator.stop(cursor + length + .025);
      activeNodes.push(oscillator);
      oscillator.onended = () => {
        try { oscillator.disconnect(); volume.disconnect(); } catch (_) {}
        activeNodes = activeNodes.filter(node => node !== oscillator);
      };
      cursor += length + .055;
    });
    nextRoundTimer = window.setTimeout(() => {
      if (musicOn) playPhrase();
    }, Math.max(0, (cursor - start) * 1000 + 180));
  }

  musicToggle?.addEventListener("click", async () => {
    if (musicOn) {
      clearMusic();
      return;
    }
    pauseOtherAudio();
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        showNotice("المتصفح ده مش بيدعم تشغيل الموسيقى دي. جرّبي تفتحي الموقع من كروم يا قمر.");
        return;
      }
      audioContext = audioContext || new AudioContextClass();
      if (audioContext.state === "suspended") await audioContext.resume();
      musicOn = true;
      updateMusicButton();
      playPhrase();
    } catch (_) {
      clearMusic();
      showNotice("اضغطي على زر الموسيقى مرة كمان واسمحي للمتصفح يشغّل الصوت.");
    }
  });

  if (video) {
    video.addEventListener("play", () => {
      if (musicOn) clearMusic();
      document.querySelectorAll(".uploaded-audio").forEach(audio => audio.pause());
      if (videoPlaceholder) videoPlaceholder.hidden = true;
    });
    video.addEventListener("pause", () => {
      if (videoPlaceholder && video.hidden === false && video.currentTime === 0 && !video.ended) {
        videoPlaceholder.hidden = false;
      }
    });
    video.addEventListener("ended", () => {
      if (videoPlaceholder) videoPlaceholder.hidden = false;
    });
  }

  previewPlay?.addEventListener("click", () => {
    showNotice("الفيديو ده جنى هتختاره وتضيفه بنفسها مخصوص ليكي 💗 مفيش إضافة أو حذف من صفحة المفاجأة.");
  });

  // Local preview uploads: these selected files remain in the current browser session.
  const songUpload = document.getElementById("songUpload");
  const trackList = document.getElementById("trackList");
  const songUploadStatus = document.getElementById("songUploadStatus");
  let uploadedSongCount = 0;
  const localObjectUrls = [];

  // Add a video from this device and preview it in the page.
  // Like local photo/audio previews, it is not permanently saved by this browser control.
  const movieVideoUpload = document.getElementById("movieVideoUpload");
  const videoUploadStatus = document.getElementById("videoUploadStatus");
  movieVideoUpload?.addEventListener("change", () => {
    const file = Array.from(movieVideoUpload.files || []).find(item => item.type.startsWith("video/"));
    if (!file) return;
    const url = URL.createObjectURL(file);
    localObjectUrls.push(url);
    pauseOtherAudio(video);
    if (video) {
      video.src = url;
      video.hidden = false;
      video.load();
      if (videoPlaceholder) videoPlaceholder.hidden = true;
    }
    if (videoUploadStatus) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      videoUploadStatus.textContent = "الفيديو ده جنى هي اللي بتختاره وبتضيفه للموقع.";
    }
    movieVideoUpload.value = "";
  });

  songUpload?.addEventListener("change", () => {
    const files = Array.from(songUpload.files || []).filter(file => file.type.startsWith("audio/"));
    if (!files.length) return;
    if (uploadedSongCount === 0) trackList?.querySelectorAll(".sample-track").forEach(track => track.remove());
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      localObjectUrls.push(url);
      uploadedSongCount += 1;
      const row = document.createElement("article");
      row.className = "track-entry uploaded-track";
      const index = document.createElement("span");
      index.className = "track-index";
      index.textContent = String(uploadedSongCount).padStart(2, "0");
      const art = document.createElement("div");
      art.className = "track-art track-art-upload";
      art.textContent = "♫";
      const copy = document.createElement("div");
      copy.className = "track-copy";
      const title = document.createElement("h3");
      title.textContent = file.name.replace(/\.[^/.]+$/, "");
      const sub = document.createElement("p");
      sub.textContent = "اتضافت لقائمة الأغاني عندك";
      copy.append(title, sub);
      const audio = document.createElement("audio");
      audio.className = "uploaded-audio";
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = url;
      audio.setAttribute("aria-label", "شغّلي " + title.textContent);
      audio.addEventListener("play", () => {
        if (musicOn) clearMusic();
        if (video && !video.paused) video.pause();
        trackList?.querySelectorAll(".uploaded-audio").forEach(other => {
          if (other !== audio) other.pause();
        });
      });
      row.append(index, art, copy, audio);
      trackList?.appendChild(row);
    });
    if (songUploadStatus) songUploadStatus.textContent = "الأغاني في الموقع من اختيار جنى 💗";
    songUpload.value = "";
  });

  const photoUpload = document.getElementById("photoUpload");
  const photoWall = document.getElementById("photoWall");
  const photoUploadStatus = document.getElementById("photoUploadStatus");
  const heroPhotoArea = document.querySelector(".photo-placeholder");
  let uploadedPhotoCount = 0;

  photoUpload?.addEventListener("change", () => {
    const files = Array.from(photoUpload.files || []).filter(file => file.type.startsWith("image/"));
    if (!files.length) return;
    files.forEach(file => {
      const url = URL.createObjectURL(file);
      localObjectUrls.push(url);
      uploadedPhotoCount += 1;
      let tile = photoWall?.querySelector(".gallery-tile:not(.gallery-user-added)");
      if (!tile) {
        tile = document.createElement("article");
        tile.className = "gallery-tile gallery-user-added";
        const caption = document.createElement("div");
        caption.className = "gallery-caption";
        const label = document.createElement("span");
        const name = document.createElement("b");
        caption.append(label, name);
        tile.append(caption);
        photoWall?.appendChild(tile);
      }
      tile.classList.add("gallery-user-added");
      const oldArt = tile.querySelector(".gallery-art");
      if (oldArt) oldArt.remove();
      const oldImage = tile.querySelector("img");
      if (oldImage) oldImage.remove();
      const img = document.createElement("img");
      img.className = "gallery-real-photo";
      img.src = url;
      img.alt = "ذكرى صداقة رقم " + uploadedPhotoCount;
      tile.insertBefore(img, tile.querySelector(".gallery-caption"));
      const label = tile.querySelector(".gallery-caption span");
      const name = tile.querySelector(".gallery-caption b");
      if (label) label.textContent = "صورة " + String(uploadedPhotoCount).padStart(2, "0");
      if (name) name.textContent = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");

      if (uploadedPhotoCount === 1 && heroPhotoArea && !heroPhotoArea.querySelector(".uploaded-hero-photo")) {
        const heroImg = document.createElement("img");
        heroImg.className = "uploaded-hero-photo";
        heroImg.src = url;
        heroImg.alt = "صورة الصداقة اللي رفعتيها";
        heroPhotoArea.appendChild(heroImg);
        heroPhotoArea.classList.add("has-uploaded-photo");
        heroPhotoArea.querySelectorAll(".sun-disc, .friend-figure").forEach(el => el.hidden = true);
        const caption = heroPhotoArea.querySelector(".photo-caption");
        if (caption) caption.textContent = "أحلى صورة لينا 💗";
      }
    });
    if (photoUploadStatus) photoUploadStatus.textContent = "الصور في الموقع من اختيار جنى مخصوص لهنا 💗";
    photoUpload.value = "";
  });

  function launchConfetti(count = 24) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let layer = document.getElementById("partyConfettiLayer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "partyConfettiLayer";
      layer.className = "party-confetti-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    const colors = ["#ff5e9b", "#ffc857", "#8f75ff", "#61d8c2", "#ff9f70", "#f3a7e6"];
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("span");
      piece.className = "party-confetti-piece";
      piece.style.left = (Math.random() * 100) + "%";
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.setProperty("--fall-x", ((Math.random() - .5) * 260) + "px");
      piece.style.setProperty("--spin", ((Math.random() * 900) - 450) + "deg");
      piece.style.animationDuration = (1.35 + Math.random() * .9) + "s";
      piece.style.animationDelay = (Math.random() * .18) + "s";
      layer.appendChild(piece);
      window.setTimeout(() => {
        piece.remove();
        if (layer && layer.childElementCount === 0) layer.remove();
      }, 2700);
    }
  }

  function showNotice(message) {
    let notice = document.getElementById("siteNotice");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "siteNotice";
      notice.className = "site-notice";
      notice.setAttribute("role", "status");
      document.body.appendChild(notice);
    }
    notice.textContent = message;
    notice.classList.add("show");
    window.clearTimeout(notice.hideTimer);
    notice.hideTimer = window.setTimeout(() => notice.classList.remove("show"), 4200);
  }

  // Small easter egg for Hana: silly dramatic friendship alerts.
  const secretHanaButton = document.getElementById("secretHanaButton");
  const secretMessages = [
    "إنذار رسمي: مستوى الأيقونية عند هنا سخّن السيرفر. برجاء تقليل الشياكة فورًا... مفيش فايدة 💅🔥",
    "عاجل: ترقية هنا لمنصب وزيرة «يا بنتي احكيلي كل حاجة» 🤫",
    "تقرير الصداقة: هنا + جنى = ٩٠٠٪ شقاوة وحب من غير حدود 😂💗",
    "تم رصد هنا. السلوك الطبيعي اتوقف. تم تشغيل وضع الضحك. من فضلكم مفيش داعي للذعر 😭",
    "تحذير: هنا لطيفة بشكل خطر. خليها جنبك ووفّري لها سناكس 🍟💖"
  ];
  secretHanaButton?.addEventListener("click", () => {
    showNotice(secretMessages[Math.floor(Math.random() * secretMessages.length)]);
    secretHanaButton.classList.remove("secret-activated");
    void secretHanaButton.offsetWidth;
    secretHanaButton.classList.add("secret-activated");
    launchConfetti(22);
  });

  // The friendship scanner gives a completely unserious but extremely confident report.
  const runScanner = document.getElementById("runScanner");
  const scannerResult = document.getElementById("scannerResult");
  const scannerEmoji = document.getElementById("scannerEmoji");
  const scannerHeadline = document.getElementById("scannerHeadline");
  const scannerCopy = document.getElementById("scannerCopy");
  const scannerReports = [
    { title: "النتيجة: اتكشفوا اتنين بيستيز هبيديين رسميًا", copy: "الشقاوة عندكم مصدر طاقة متجدد. الحب مستقر، إنما القرارات مش مضمونة. اللجنة بتنصح بصحوبية لمدة ٩٩٩ سنة 😂" },
    { title: "التشخيص: متلازمة بطلة الحكاية", copy: "هنا عندها طاقة بطلة الحكاية بنسبة ١٠٠٪، وجنى النجمة المشاركة الموثوق فيها، والصداقة كلها حلقات إضافية مليانة ضحك. معلش يا جماعة 💅" },
    { title: "إنذار: جرعة دعم نفسي أعلى من المسموح", copy: "الصداقة دي فيها حب يكفي الدنيا كلها، وإفيهات داخلية محدش غيركم هيفهمها. النظام موافق وبشدة 💗" },
    { title: "الحكم النهائي: أيقونيين رسميًا", copy: "الاختبار اكتشف شقاوة ووفاء وسناكس وأسرار وحب كتير. النتيجة غير قابلة للاستئناف. مبروك يا أساطير 🏆" }
  ];
  runScanner?.addEventListener("click", () => {
    if (runScanner.disabled) return;
    runScanner.disabled = true;
    runScanner.textContent = "جاري التحليل... الجهاز بيفكّر 🧠";
    if (scannerEmoji) scannerEmoji.textContent = "🌀";
    if (scannerResult) scannerResult.hidden = true;
    ["scannerChaosBar", "scannerLaughBar", "scannerLoveBar"].forEach(id => {
      const bar = document.getElementById(id);
      if (bar) bar.style.width = "0%";
    });
    window.setTimeout(() => {
      const chaos = 96 + Math.floor(Math.random() * 5);
      const laughs = 98 + Math.floor(Math.random() * 3);
      const love = 100;
      const report = scannerReports[Math.floor(Math.random() * scannerReports.length)];
      [["scannerChaosBar", chaos], ["scannerLaughBar", laughs], ["scannerLoveBar", love]].forEach(([id, value]) => {
        const bar = document.getElementById(id);
        if (bar) bar.style.width = value + "%";
      });
      const chaosValue = document.getElementById("scannerChaosValue");
      const laughValue = document.getElementById("scannerLaughValue");
      const loveValue = document.getElementById("scannerLoveValue");
      if (chaosValue) chaosValue.textContent = chaos + "%";
      if (laughValue) laughValue.textContent = laughs + "%";
      if (loveValue) loveValue.textContent = love + "%";
      if (scannerHeadline) scannerHeadline.textContent = report.title;
      if (scannerCopy) scannerCopy.textContent = report.copy;
      if (scannerResult) scannerResult.hidden = false;
      if (scannerEmoji) scannerEmoji.textContent = "🤓";
      runScanner.disabled = false;
      runScanner.textContent = "اعملي تحليل تاني... لو قلبك جامد 😂";
      launchConfetti(30);
      showNotice("المعمل قال كلمته: صداقتكم نجحت بتفوّق 🧪💗");
    }, 950);
  });

  // A random, custom-feeling certificate for Hana at the end of the journey.
  const awardButton = document.getElementById("awardButton");
  const bestieAward = document.getElementById("bestieAward");
  const awardMedal = document.getElementById("awardMedal");
  const awardTitle = document.getElementById("awardTitle");
  const awardDescription = document.getElementById("awardDescription");
  const bestieAwards = [
    { medal: "👑", title: "الرئيسة التنفيذية للشقاوة", description: "تقديرًا لمهارتها في تحويل خمس دقايق لحكاية مدتها ٣ ساعات، وموهبتها في إنها تقول «مش هقولك بس...» وبعدها تحكي كل حاجة." },
    { medal: "🛜", title: "واي فاي مخ جنى", description: "عشان بتوصل لأفكار جنى من غير باسورد، وبتفهم الهبل، وبتخلّي إشارة الصداقة قوية حتى لو المود فاصل." },
    { medal: "🎭", title: "وزيرة المفاجآت الدرامية", description: "عشان أي خروجة عادية بتتحول لحكاية فيها أربع مفاجآت، وفويسين دراما، وجملة أسطورية: «مش هتتخيلي اللي حصل!»." },
    { medal: "💖", title: "الإنسانة المفضلة مدى الحياة", description: "عشان هي مصدر الطبطبة والضحك، وحافظة الأسرار، والإنسانة اللي بتخلي الأيام العادية تبقى ذكريات عمر." },
    { medal: "🍟", title: "رئيسة السناكس والطوارئ", description: "عشان استراحة السناكس عندها أولوية، وهي أول حد نتصل بيه في الطوارئ اللي ٧٠٪ منها دراما و٣٠٪ مشكلة بجد." },
    { medal: "🏆", title: "جائزة نوبل في إضحاك جنى", description: "تقديرًا لأبحاثها المتقدمة في الهبل والضحك المعدي، وقدرتها تضحّك جنى في أكتر وقت غلط. إنجاز تاريخي فعلًا." },
    { medal: "✨", title: "خبيرة تحسين المزاج", description: "عشان بتحوّل اليوم الوحش لفويس نوت ومغامرة صغيرة وذكرى هنفضل نحكي عنها الـ١٢ سنة الجايين." }
  ];
  let lastAwardIndex = -1;
  awardButton?.addEventListener("click", () => {
    let index = Math.floor(Math.random() * bestieAwards.length);
    if (bestieAwards.length > 1 && index === lastAwardIndex) index = (index + 1 + Math.floor(Math.random() * (bestieAwards.length - 1))) % bestieAwards.length;
    lastAwardIndex = index;
    const award = bestieAwards[index];
    if (awardMedal) awardMedal.textContent = award.medal;
    if (awardTitle) awardTitle.textContent = award.title;
    if (awardDescription) awardDescription.textContent = award.description;
    bestieAward?.classList.add("is-revealed");
    awardButton.textContent = "جايزة تانية؟ ده لسه عندك مواهب يا هنا 😂";
    launchConfetti(42);
    showNotice("الجايزة رسمية من لجنة جنى العليا. مفيش استئناف 😂🏆");
  });

  function restart() {
    clearMusic();
    if (photoFrame) photoFrame.classList.remove("photo-unlocked");
    document.querySelector(".reveal-layout")?.classList.remove("photo-pair-unlocked");
    photoUnlocked = false;
    if (photoRevealCover) photoRevealCover.setAttribute("aria-hidden", "false");
    if (unlockPhotoButton) {
      unlockPhotoButton.disabled = false;
      unlockPhotoButton.setAttribute("aria-expanded", "false");
    }
    enableButton("nextPhoto");
    const nextPhoto = document.getElementById("nextPhoto");
    if (nextPhoto) nextPhoto.disabled = true;
    if (letterCard) letterCard.classList.remove("letter-opened");
    if (letterInside) letterInside.hidden = true;
    if (letterCoverCopy) letterCoverCopy.hidden = false;
    letterOpened = false;
    const nextLetter = document.getElementById("nextLetter");
    if (nextLetter) nextLetter.disabled = true;
    document.querySelectorAll("[data-choice-group]").forEach(group => {
      group.querySelectorAll("[data-answer]").forEach(button => {
        button.classList.remove("is-selected");
        button.setAttribute("aria-pressed", "false");
      });
      group.removeAttribute("data-selected-answer");
    });
    ["nextWelcome","nextGallery","nextMovie"].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.disabled = true;
    });
    const scannerReset = {
      scannerResult: true,
      scannerChaosValue: "؟؟؟",
      scannerLaughValue: "؟؟؟",
      scannerLoveValue: "؟؟؟"
    };
    Object.entries(scannerReset).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === "scannerResult") el.hidden = true;
      else el.textContent = value;
    });
    ["scannerChaosBar", "scannerLaughBar", "scannerLoveBar"].forEach(id => {
      const bar = document.getElementById(id);
      if (bar) bar.style.width = "0%";
    });
    if (scannerEmoji) scannerEmoji.textContent = "🧪";
    if (runScanner) {
      runScanner.disabled = false;
      runScanner.textContent = "اعملي التحليل يا دكتورة 🧪";
    }
    bestieAward?.classList.remove("is-revealed");
    if (awardMedal) awardMedal.textContent = "🏆";
    if (awardTitle) awardTitle.textContent = "جائزتك مستنياكي...";
    if (awardDescription) awardDescription.textContent = "اضغطي على الزر عشان اللجنة اللي في دماغي تاخد قرار مهم أوي.";
    if (awardButton) awardButton.textContent = "طلّعي الكأس 🏆";
    lastAwardIndex = -1;
    ["welcomeReaction", "galleryReaction", "movieReaction"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.hidden = true; el.classList.remove("reaction-pop"); }
    });
    showStep(0);
  }

  restartJourney?.addEventListener("click", restart);
  restartAtEnd?.addEventListener("click", restart);

  // Gentle appearance of the active chapter only.
  function animateCurrentPanel() {
    const panel = panels[activeStep];
    const inner = panel?.querySelector(".step-inner");
    if (!inner) return;
    inner.classList.remove("chapter-enter");
    void inner.offsetWidth;
    inner.classList.add("chapter-enter");
  }
  const originalShowStep = showStep;
  // Keep the same navigation API, then animate after each chapter becomes visible.
  // (showStep scrolls to the top so each chapter reads like its own page.)
  window.addEventListener("pagehide", () => {
    clearMusic();
    localObjectUrls.forEach(url => URL.revokeObjectURL(url));
  });

  showStep(0);
})();
