
document.addEventListener("DOMContentLoaded", function () {

    //--勾選同意書 --
    const agreeBox = document.querySelector(".agreeCheck-custom");
    const checkbox = document.getElementById("agreeCheck");
    const submitBtn = document.querySelector(".btn-gray-400");

    if (agreeBox && checkbox && submitBtn) {

        agreeBox.addEventListener("click", function (e) {
            if (e.target.tagName === "INPUT" || e.target.tagName === "LABEL") {
                return;
            }
            checkbox.checked = !checkbox.checked;
            syncState();
        });

        checkbox.addEventListener("change", syncState);

        function syncState() {
            agreeBox.classList.toggle("checked", checkbox.checked);
            submitBtn.classList.toggle("current", checkbox.checked);
        }
    }

    // --- 無障礙 tab 切換--- 
    (function ($) {
      // 找尋最合適的 .tabContent 容器
      function findTabGroup($nav) {
        var $el = $nav;
        while ($el.length && $el[0].nodeName.toLowerCase() !== 'html') {
          // 先檢查往後的兄弟節點（nextAll）裡是否有 .tabContent 或其子孫
          var $next = $el.nextAll();
          if ($next.length) {
            var $found = $();
            $next.each(function () {
              var $this = $(this);
              if ($this.is('.tabContent')) { $found = $this; return false; }
              var $desc = $this.find('.tabContent').first();
              if ($desc.length) { $found = $desc; return false; }
            });
            if ($found.length) return $found;
          }

          // 再試 parent 裡是否有 .tabContent
          var $pfind = $el.parent().find('.tabContent').first();
          if ($pfind.length) return $pfind;

          $el = $el.parent();
        }

        // 最後備援：取畫面上與 nav 垂直距離最近的 .tabContent
        var $all = $('.tabContent');
        if ($all.length) {
          var navTop = $nav.offset() ? $nav.offset().top : 0;
          var $best = $all.first();
          var bestDiff = Math.abs(($best.offset() ? $best.offset().top : 0) - navTop);
          $all.each(function () {
            var $this = $(this);
            var t = $this.offset() ? $this.offset().top : 0;
            var diff = Math.abs(t - navTop);
            if (diff < bestDiff) { bestDiff = diff; $best = $this; }
          });
          return $best;
        }

        // 找不到
        return $();
      }
      
      $(function () {
        $('.tabNav').each(function (groupIndex) {
          var $nav = $(this);
          var prefix = $nav.data('prefix') || 'tabgroup-' + groupIndex;
          var $tabs = $nav.find('[role="tab"]');
          if (!$tabs.length) return; // 沒有 tab 就跳過

          var $group = findTabGroup($nav);
          if (!$group.length) {
            console.warn('找不到對應的 .tabContent for', $nav[0]);
          }
          var $panels = $group.length ? $group.find('[role="tabpanel"]') : $('[role="tabpanel"]').slice(0, $tabs.length);

          // 產生 / 綁定 id、aria
          $tabs.each(function (i) {
            var $tab = $(this);
            var tabId = $tab.attr('id') || prefix + '-tab-' + i;
            var panelId = prefix + '-panel-' + i;
            $tab.attr('id', tabId);

            var $panel = $panels.eq(i);
            if ($panel.length) {
              $panel.attr('id', panelId);
              $tab.attr('aria-controls', panelId);
              $panel.attr('aria-labelledby', tabId);
            } else {
              $tab.removeAttr('aria-controls');
            }
          });

          // 切換
          function activateTab($tab, shouldFocus = true) {
            var targetId = $tab.attr('aria-controls');

            $tabs.attr('tabindex', '-1').attr('aria-selected', 'false').removeClass('current');
            $tab.attr('tabindex', '0').attr('aria-selected', 'true').addClass('current');
            if (shouldFocus) {
              $tab.focus();
            }

            $panels.removeClass('current').hide().attr('hidden', true);
            if (targetId) {
              var $target = $group.find('#' + targetId);
              if (!$target.length) $target = $('#' + targetId); // fallback 全域找
              $target.addClass('current').show().removeAttr('hidden');
            }
            $nav.parent().find('.tabHint').hide();
          }

          // 解除舊事件（避免重複綁）再綁新的
          $tabs.off('.tabs')
            .on('click.tabs', function () { activateTab($(this),true); })
            .on('keydown.tabs', function (e) {
              var index = $tabs.index(this);
              if (e.key === 'ArrowRight') { e.preventDefault(); activateTab($tabs.eq((index + 1) % $tabs.length),true); }
              else if (e.key === 'ArrowLeft') { e.preventDefault(); activateTab($tabs.eq((index - 1 + $tabs.length) % $tabs.length),true); }
              else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateTab($(this),true); }
            });

            var initHidden = $nav.data('init') === 'hidden';

            if (initHidden) {
              // 一開始：不選任何 tab、不顯示任何 panel
              $tabs
                .attr('tabindex', '-1')
                .attr('aria-selected', 'false')
                .removeClass('current');

              $tabs.eq(0)
              .attr('tabindex', '0');

              $panels
                .removeClass('current')
                .hide()
                .attr('hidden', true);
            } else {
              // 原本行為（其他頁完全不受影響）
              var $initTab = $tabs.filter('[aria-selected="true"]').first();
              if (!$initTab.length) $initTab = $tabs.eq(0);
              activateTab($initTab, false);
            }




            });
        });
        })(jQuery);

        //--- 身分別遮罩 開始--- 
        // 針對每一個 tab list 各自處理
      document.querySelectorAll('.list').forEach(list => {
        const schoolSelect = list.querySelector('.js-school-select');
        const identityWrapper = list.querySelector('.identity-wrapper');
        const lockScreen = identityWrapper?.querySelector('.lockScreen');

        if (!schoolSelect || !identityWrapper || !lockScreen) return;

        const lock = () => {
          identityWrapper.classList.add('is-locked');
          lockScreen.classList.remove('d-none');
          identityWrapper.setAttribute('inert', '');
        };

        const unlock = () => {
          identityWrapper.classList.remove('is-locked');
          lockScreen.classList.add('d-none');
          identityWrapper.removeAttribute('inert');
        };

        schoolSelect.value ? unlock() : lock();

        schoolSelect.addEventListener('change', () => {
          schoolSelect.value ? unlock() : lock();
        });
      });

      //--- 身分別遮罩結束--- 


    // 身分驗證卡（共用版）
    (function () {

      const cards = document.querySelectorAll(
        '.lowIncome-card,.aboriginal-card, .comKindergarten-card, .manual-card'
      );

      if (!cards.length) return;

      // ---------- 全域：radio change → current toggle ----------
      document.querySelectorAll('input[name="separation"]').forEach(radio => {
        radio.addEventListener('change', () => {
          document
            .querySelectorAll('.btnOutlineRounded2, .btnOutlineRounded3')
            .forEach(c => {
              c.classList.remove('current');

              // 🔴 修改 3：fail 卡被取消選擇時，樣式回復
              if (c.dataset.status === 'fail' || c.classList.contains('manual-card')) {
                c.classList.remove('btn-warning');
                c.classList.add('btn-gray-200');

                  const msg = c.querySelector('.verify-fail-message');
                 msg?.classList.add('d-none');
              }
            });

          const card = radio.closest('.btnOutlineRounded2, .btnOutlineRounded3');
          card?.classList.add('current');
        });
      });

      // ===============================
      // 每一張卡的行為
      // ===============================
      cards.forEach(card => {

  const radio = card.querySelector('input[type="radio"]');
  const label = card.querySelector('.form-check-label');

  const btnVerify = card.querySelector('.btn-verify');
  const btnVerifying = card.querySelector('.btn-verifying');
  const btnSuccess = card.querySelector('.btn-success');
  const btnFail = card.querySelector('.btn-fail');

  const failInitial = card.querySelector('.verify-initial');
  const failReview = card.querySelector('.verify-review');

  const uploadBlocks = card.querySelectorAll('.upload-block');
  const idInput = card.querySelector('input[type="text"]');

  // ===============================
  // 狀態切換
  // ===============================
  function setStatus(status) {
    card.dataset.status = status;

    btnVerify?.classList.toggle('d-none', status !== 'idle');
    btnVerifying?.classList.toggle('d-none', status !== 'verifying');
    btnSuccess?.classList.toggle('d-none', status !== 'success');
    btnFail?.classList.toggle('d-none', status !== 'fail');

    card.classList.remove(
      'btnOutlineRounded2',
      'btnOutlineRounded3',
      'btn-gray-200',
      'btn-warning',
      'btn-special-100',
      'is-disabled',
      'is-selectable'
    );

    failInitial?.classList.add('d-none');
    failReview?.classList.add('d-none');

    if (status === 'success') {
      card.classList.add('btnOutlineRounded2', 'btn-special-100', 'is-selectable');
      radio.disabled = false;
      label?.classList.remove('text-gray-500');

    } else if (status === 'fail') {
      card.classList.add('btnOutlineRounded3', 'btn-warning', 'is-selectable');
      radio.disabled = false;
      label?.classList.remove('text-gray-500');
      failInitial?.classList.remove('d-none');

    } else if (status === 'review-fail') {
      card.classList.add('btnOutlineRounded3', 'btn-warning', 'is-selectable');
      radio.disabled = false;
      label?.classList.remove('text-gray-500');
      failReview?.classList.remove('d-none');

    } else {
      card.classList.add('btnOutlineRounded2', 'btn-gray-200', 'is-disabled');
      radio.disabled = true;
    }
  }

  // ===============================
  // 點卡片選擇
  // ===============================
  card.addEventListener('click', (e) => {
    if (
      e.target.closest('button') ||
      e.target.closest('input[type="file"]') ||
      e.target.closest('.bi-trash')
    ) return;

    if (radio.disabled || radio.checked) return;

    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));

    if (card.dataset.status === 'fail') {
      failInitial?.classList.remove('d-none');
    }

    if (card.dataset.status === 'review-fail') {
      failReview?.classList.remove('d-none');
    }
  });

  // ===============================
  // 驗證
  // ===============================
  btnVerify?.addEventListener('click', () => {

    if (idInput && !idInput.value.trim()) {
      idInput.focus();
      idInput.classList.add('is-invalid');
      return;
    }

    setStatus('verifying');

    setTimeout(() => {
      const rand = Math.random();

      if (rand > 0.66) {
        setStatus('success');
      } else if (rand > 0.33) {
        setStatus('fail');
      } else {
        setStatus('review-fail');
      }
    }, 1500);
  });

  // ===============================
  // 上傳邏輯（完整版）
  // ===============================
  uploadBlocks.forEach(block => {

    const fileInput = block.querySelector('.file-input');
    const uploadBtn = block.querySelector('.btn-upload');
    const fileNameEmpty = block.querySelector('.fileName.no-file');
    const fileList = block.querySelector('.file-list-group');
    const fileListOld = block.querySelector('.file-list-old');

    const mode = block.dataset.mode; // 🔥 single or undefined

    let files = [];
    let fileStatus = null;

    // 點擊上傳按鈕
    uploadBtn?.addEventListener('click', e => {
      e.stopPropagation();

      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));

      if (card.dataset.status === 'fail') {
        failInitial?.classList.remove('d-none');
      }

      if (card.dataset.status === 'review-fail') {
        failReview?.classList.remove('d-none');
      }
    });

    // 選擇檔案
    fileInput?.addEventListener('change', e => {
      const selectedFiles = Array.from(e.target.files);

      if (mode === 'single') {
        // 🔥 單檔覆蓋
        files = selectedFiles.slice(0, 1);
      } else {
        // 🔥 多檔最多3個
        for (const file of selectedFiles) {
          if (files.length >= 3) break;
          files.push(file);
        }
      }

      renderFiles();
      fileInput.value = '';
    });

    // 渲染檔案
    function renderFiles() {
      if (!fileList) return;

      fileList.innerHTML = '';

      // 沒檔案
      if (files.length === 0) {
        fileStatus?.remove();
        fileStatus = null;
        fileNameEmpty?.classList.remove('d-none');
        return;

      }

      fileNameEmpty?.classList.add('d-none');

      // 建立狀態文字
      if (!fileStatus) {
        fileStatus = document.createElement('p');
        fileStatus.className = 'file-count';
        fileStatus.setAttribute('aria-live', 'polite');
        fileList.before(fileStatus);
      }

      // 🔥 不同模式顯示不同
      if (mode === 'single') {
        fileStatus.textContent = `已補件檔案（只能上傳一個）`;
      } else {
        fileStatus.textContent = `已選擇檔案（${files.length}/3）`;
      }

      // render
      files.forEach((file, index) => {
        const li = document.createElement('li');
        li.className = 'file-list flex-row-center gap-3';

        li.innerHTML = `
          <button type="button" class="btnOutlineRounded-small btn-gray-500 flex-row-center gap-5">
            <img src="img/icon/填寫報名資料/迴紋針.svg">
            <span>${file.name}</span>
          </button>
          <button type="button" class="delBtn text-danger">
            <i class="bi bi-trash"></i>
          </button>
        `;

        li.querySelector('.delBtn').addEventListener('click', () => {
          files.splice(index, 1);
          renderFiles();
        });

        fileList.appendChild(li);
      });
    }

  });

  // ===============================
  // 人工審核
  // ===============================
  if (card.classList.contains('manual-card')) {

    const btnManual = card.querySelector('.btn-manual');
    const failMessage = card.querySelector('.verify-fail-message');

    function activateManual() {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));

      card.dataset.status = 'fail';
      card.classList.remove('btnOutlineRounded2', 'btn-gray-200');
      card.classList.add('btnOutlineRounded3', 'btn-warning');

      failMessage?.classList.remove('d-none');
    }

    btnManual?.addEventListener('click', e => {
      e.stopPropagation();
      activateManual();
    });

    card.addEventListener('click', e => {
      if (
        e.target.closest('button') ||
        e.target.closest('input[type="file"]') ||
        e.target.closest('.bi-trash')
      ) return;

      activateManual();
    });
  }

});

      
    })();


    //新增綁籤幼兒互動
    (function () {
          const container = document.getElementById('bindKidsContainer');
          const addBtn = document.querySelector('.btnDashRounded');

          if (!container || !addBtn) return;
          function updateNumbers() {
            const cards = container.querySelectorAll('.bind-kid-card');
            cards.forEach((card, index) => {
              const number = index + 2;
              card.querySelector('.bind-kid-number').textContent = number;
              card.querySelector('.bind-kid-text').textContent = number;
            });
          }

          addBtn.addEventListener('click', () => {
            const firstCard = container.querySelector('.bind-kid-card');
            if (!firstCard) return;

            const newCard = firstCard.cloneNode(true);

            newCard.querySelectorAll('input').forEach(input => {
              if (input.type === 'checkbox') {
                input.checked = false;
              } else {
                input.value = '';
              }
            });

            newCard.querySelectorAll('select').forEach(select => {
              select.selectedIndex = 0;
            });

            container.appendChild(newCard);
            updateNumbers();
          });

          container.addEventListener('click', (e) => {
            const trash = e.target.closest('.trash-icon');
            if (!trash) return;

            const card = trash.closest('.bind-kid-card');
            if (!card) return;

            if (container.querySelectorAll('.bind-kid-card').length === 1) return;

            card.remove();
            updateNumbers();
          });
      })();
    

    /* =========================
       審核 button 狀態 + 補件顯示
    ========================= */
    const radios = document.querySelectorAll('input[name="reviewResult"]');
    const btn = document.querySelector('.btn-gray-400');
    const returnSection = document.querySelector('.return-extra');

    if (radios.length && btn && returnSection) {
        radios.forEach(radio => {
            radio.addEventListener('change', function () {
                btn.classList.add('current');
                btn.removeAttribute('disabled');

                if (this.value === 'return') {
                    returnSection.style.display = 'block';
                } else {
                    returnSection.style.display = 'none';
                }
            });
        });
    }

    /* =========================
       退回補件預覽文字生成
    ========================= */
    const textarea = document.querySelector('.preview-textarea');
    const checkboxes = document.querySelectorAll('.return-extra input[type="checkbox"]');

    if (textarea && checkboxes.length) {

        function generatePreview() {
            let result = [];

            // 缺漏文件（自動抓）
            const missingDocs = document.querySelectorAll('.btnOutlineRounded2.btn-red');

            missingDocs.forEach(item => {
                const text = item.previousElementSibling?.innerText;
                if (text) {
                    result.push(`【缺漏】 ${text}`);
                }
            });

            checkboxes.forEach(cb => {
                if (cb.checked) {
                    const name = cb.dataset.name;
                    result.push(`【需重傳】 ${name}(請輸入具體錯誤原因，ex.模糊不清、檔案不符)`);
                }
            });

            textarea.value = result.join('\n');
        }

        checkboxes.forEach(cb => {
            cb.addEventListener('change', generatePreview);
        });

        generatePreview();
    }

    /* =========================
       Modal 關閉後滾動錨點
    ========================= */
    const anchorBtns = document.querySelectorAll('.go-anchor');

    if (anchorBtns.length) {
       anchorBtns.forEach(btn => {
          btn.addEventListener('click', function (e) {
              e.preventDefault();

              const targetId = this.getAttribute('href')?.split('#')[1];
              const target = targetId ? document.getElementById(targetId) : null;

              const modalEl = document.querySelector('.modal.show');

              if (!modalEl) {
                  if (target) {
                      target.scrollIntoView({ behavior: 'smooth' });
                  } else {
                      window.location.href = this.href;
                  }
                  return;
              }

              const modal = bootstrap.Modal.getInstance(modalEl);

              if (!modal) return;

              document.activeElement.blur();

              modal.hide();

              modalEl.addEventListener('hidden.bs.modal', () => {

                  if (target) {
                      target.scrollIntoView({ behavior: 'smooth' });

                      target.setAttribute('tabindex', '-1');
                      target.focus();
                  } else {
                      window.location.href = this.href;
                  }

              }, { once: true });
          });
      });
    }


// 訊息發送功能（支援 Enter 送出、時間戳記、AI 回覆）
    let isInit = false;

    function initChatbot() {
        // 每次都重新抓 DOM，不用 isInit 擋掉
        const chatInput = document.getElementById("chatInput");
        const sendBtn = document.getElementById("sendBtn");
        const chatMessages = document.getElementById("chatMessages");

        if (!chatInput || !sendBtn || !chatMessages) return;
        if (isInit) return; 
        isInit = true;

        chatInput.addEventListener("input", function () {
            const hasText = chatInput.value.trim().length > 0;
            sendBtn.disabled = !hasText;
            sendBtn.classList.toggle("active", hasText);
        });

        function getNowTime() {
            const now = new Date();
            const h = now.getHours();
            const m = String(now.getMinutes()).padStart(2, "0");
            const period = h >= 12 ? "下午" : "上午";
            const h12 = h % 12 || 12;
            return `${period}${h12}:${m}`;
        }

        // --- 新增訊息 ---
        function appendMessage({ text, isUser, time }) {
            const wrapper = document.createElement("div");
            wrapper.className = isUser ? "message-end" : "message-start";
            wrapper.setAttribute("role", "log");
            wrapper.setAttribute("aria-live", isUser ? "off" : "polite");

            const bubble = document.createElement("p");
            bubble.className = `chat-message ${isUser ? "chat-primary-100" : "chat-white"}`;
            bubble.textContent = text;

            const timeEl = document.createElement("time");
            timeEl.className = "ChatMessageTime";
            timeEl.innerHTML = `<i class="bi bi-clock" aria-hidden="true"></i><span>${time}</span>`;

            wrapper.appendChild(bubble);
            wrapper.appendChild(timeEl);
            chatMessages.appendChild(wrapper);

            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        // --- 模擬 AI 回覆（可日後串接真實 API）---
        function simulateReply() {
            const time = getNowTime();
            const typingWrapper = document.createElement("div");
            typingWrapper.className = "message-start";
            typingWrapper.id = "typing-indicator";
            typingWrapper.setAttribute("aria-live", "polite");
            typingWrapper.setAttribute("aria-label", "AI 客服回覆中");
            typingWrapper.innerHTML = `<p class="chat-message chat-white" style="color:#aaa;">種子小夥伴正在輸入中…</p>`;
            chatMessages.appendChild(typingWrapper);
            chatMessages.scrollTop = chatMessages.scrollHeight;

            setTimeout(() => {
                const indicator = document.getElementById("typing-indicator");
                if (indicator) indicator.remove();

                appendMessage({
                    text: "感謝您的詢問！我們會盡快為您確認相關資訊，請稍候。如需即時協助，也可直接聯繫公立、非營利 - 林小姐：請洽(03) 542-7974# 202。",
                    isUser: false,
                    time,
                });
            }, 1500);
        }

        // --- 送出動作 ---
        function sendMessage() {
            const text = chatInput.value.trim();
            if (!text) return;

            const time = getNowTime();
            appendMessage({ text, isUser: true, time });

            chatInput.value = "";
            sendBtn.disabled = true;
            sendBtn.classList.remove("active");
            chatInput.focus(); 

            simulateReply();
        }

        sendBtn.addEventListener("click", sendMessage);

        chatInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!sendBtn.disabled) sendMessage();
            }
        });
    }

    // 用 MutationObserver 監聽 chatbot-toggle 出現
    const fixedEl = document.getElementById("fixed");

    if (fixedEl) {
        const observer = new MutationObserver(() => {
            const chatToggle = document.getElementById("chatbot-toggle");
            if (!chatToggle) return;

            observer.disconnect();

            chatToggle.addEventListener("shown.bs.collapse", function () {
                initChatbot();
            });

            // --- Tab 移到置頂按鈕時，自動關閉聊天視窗 ---
            let redirectNextTabToSkipLink = false;

            document.addEventListener("focusin", function (e) {
                if (!e.target.closest(".scroll-top-btn")) return;

                const collapse = bootstrap.Collapse.getInstance(chatToggle);
                if (collapse && chatToggle.classList.contains("show")) {
                    collapse.hide();
                }
            });

            document.addEventListener("keydown", function (e) {
                const scrollBtn = document.querySelector(".scroll-top-btn");
                if (!scrollBtn || document.activeElement !== scrollBtn) return;

                if (e.key === "Enter") {
                    redirectNextTabToSkipLink = true;
                    return;
                }

                if (e.key === "Tab" && redirectNextTabToSkipLink) {
                    e.preventDefault();
                    redirectNextTabToSkipLink = false;
                    const skipLink = document.querySelector('a[accesskey="C"]');
                    if (skipLink) skipLink.focus();
                }
            });

            // 焦點離開置頂按鈕 → 重置旗標
            document.addEventListener("focusout", function (e) {
                const scrollBtn = document.querySelector(".scroll-top-btn");
                if (e.target === scrollBtn) {
                    redirectNextTabToSkipLink = false;
                }
            });


           



        });

        observer.observe(fixedEl, { childList: true, subtree: true });
    }




});

//--- 當按鈕被點擊時滾動到頁面頂部 --- 
document.addEventListener("click", function (e) {
    const btn = e.target.closest(".scroll-top-btn");
    if (!btn) return;

    const duration = 600;
    const start = window.scrollY;
    const startTime = performance.now();

    function easeOutQuad(t) {
        return t *(2-t);
    }

    function animateScroll(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutQuad(progress);
        const scrollTo = start * (1 - easedProgress);

        window.scrollTo(0, scrollTo);

        if (progress < 1) {
            requestAnimationFrame(animateScroll);
        }
    }

    requestAnimationFrame(animateScroll);



    
});
 
  