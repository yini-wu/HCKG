
document.addEventListener("DOMContentLoaded", function () {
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

      // 初始化時不要自動 focus
      var $initTab = $tabs.filter('[aria-selected="true"]').first();
      if (!$initTab.length) $initTab = $tabs.eq(0);
      activateTab($initTab, false);
    });
  });
})(jQuery);

//--- 鑑定評估作業表單下一步上一步等等切換--- 
$(function () {
  // 下一步
    $('.nextBtn').on('click', function () {
    var $currentTab = $('.tabNav [aria-selected="true"]'); // 找目前的 tab
    var $tabs = $currentTab.closest('.tabNav').find('[role="tab"]');
    var index = $tabs.index($currentTab);
      var $panel = $('#' + $currentTab.attr('aria-controls'));
      var status = $("#completed").prop('checked');
      
      if (status == 1) {
          if (validatePanel($panel)) {
              if (index < $tabs.length - 1) {
                  $tabs.eq(index + 1).trigger('click'); // 用 click 呼叫 activateTab
              }
          }
      } else {
          if (index < $tabs.length - 1) {
              $tabs.eq(index + 1).trigger('click'); // 用 click 呼叫 activateTab
          }
      }
   
  });

  // 上一步
  $('.prevBtn').on('click', function () {
    var $currentTab = $('.tabNav [aria-selected="true"]');
    var $tabs = $currentTab.closest('.tabNav').find('[role="tab"]');
    var index = $tabs.index($currentTab);

    if (index > 0) {
      $tabs.eq(index - 1).trigger('click');
    }
  });
});

function validatePanel($panel) {
  var valid = true;

  // 清掉舊提示
  $panel.find('.is-invalid').removeClass('is-invalid').attr('aria-invalid', 'false');
  $panel.find('.invalid-feedback').remove();

  // 一般必填 input/select
  $panel.find('[required]').each(function () {
    var $el = $(this);
    if ($el.is(':radio') || $el.is(':checkbox')) return; // radio 群組另外處理
    if (!$el.val()) {
      valid = false;
      $el.addClass('is-invalid').attr('aria-invalid', 'true')
            .after('<div class="invalid-feedback">請填寫此欄位</div>');
        $el.focus();
    }
  });

  // radio 群組必填
  var radioGroups = {};
  $panel.find('input[type="radio"]').each(function () {
    var name = $(this).attr('name');
    if (!name || radioGroups[name]) return;
    radioGroups[name] = true;

    var $group = $panel.find('[name="' + name + '"]');
    if ($group.filter('[required]').length && !$group.is(':checked')) {
      valid = false;
      $group.first().addClass('is-invalid').attr('aria-invalid', 'true')
        .closest('.form-check').append('<div class="invalid-feedback">請選擇一個選項</div>');
    }
  });

  // 檔案上傳必填（只有 radio=有 的時候才要）
  $panel.find('.file-upload-group').each(function () {
    var $group = $(this);
    var $radio = $group.closest('.form-check').find('input[type="radio"]');
    if ($radio.is(':checked') && $radio.val() === 'yes') {
      if ($group.find('input[type="file"]').length === 0) {
        valid = false;
        $group.addClass('is-invalid').attr('aria-invalid', 'true')
          .append('<div class="invalid-feedback">請上傳至少一個檔案</div>');
      }
    }
  });

  return valid;
}



  
  // --- 密碼顯示切換功能 ---
  $('.toggle-password').on('click', function () {
    const targetId = $(this).attr('data-target');
    const $passwordInput = $(`#${targetId}`);
    const $toggleIcon = $(this).find('i');

    // 切換密碼可見性
    if ($passwordInput.attr('type') === 'password') {
        $passwordInput.attr('type', 'text');
        $toggleIcon.removeClass('bi-eye-slash').addClass('bi-eye');
    } else {
        $passwordInput.attr('type', 'password');
        $toggleIcon.removeClass('bi-eye').addClass('bi-eye-slash');
    }
});
  
  
     // --- 驗證碼功能 ---
  const $captchaImage = $('#captcha-image');
  const $refreshCaptchaButton = $('#refresh-captcha');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = 100;
  canvas.height = 40;
  $captchaImage.replaceWith(canvas); // 替換 img 為 canvas
  
  function generateCaptcha() {
    const randomCaptcha = Math.random().toString(36).substring(2, 8).toUpperCase();
    drawCaptcha(randomCaptcha);
    return randomCaptcha;
  }
  
  function drawCaptcha(text) {
    // 清空畫布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  
    // 設定背景顏色
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  
    // 設定文字樣式
    ctx.font = '20px Arial'; 
    ctx.fillStyle = '#000000'; 
    ctx.fillText(text, 10, 30); // 在畫布上繪製文字
  }
  
  // 初始化驗證碼
  let currentCaptcha = generateCaptcha();
  
  // 點擊重新產生驗證碼
  $refreshCaptchaButton.on('click', function () {
    currentCaptcha = generateCaptcha();
  });

  //--- 新增檔案上傳--- 
  // 建立檔案輸入列（含刪除按鈕）
  function createFileInput() {
    return `
      <div class="input-group mb-2">
        <input type="file" name="files[]" class="form-control">
        <button class="btn text-danger removeFileBtn" type="button" title="刪除">
          <i class="bi bi-trash3"></i>
        </button>
      </div>
    `;
  }

  // 監聽整個文件，通用事件代理
  document.body.addEventListener("click", function (e) {
    // 新增檔案
    if (e.target.closest(".addFileBtn")) {
      const group = e.target.closest(".file-upload-group");
      const fileInputs = group.querySelector(".file-inputs");
      fileInputs.insertAdjacentHTML("beforeend", createFileInput());
    }

    // 刪除檔案
    if (e.target.closest(".removeFileBtn")) {
      const inputGroup = e.target.closest(".input-group");
      inputGroup.remove();
    }
  });

  //--- 當按鈕被點擊時滾動到頁面頂部 --- 
    const scrollTopBtn = document.querySelector(".scroll-top-btn");

    scrollTopBtn.addEventListener("click", function () {
            const duration = 600; // 總共花多久滾動（毫秒）
            const start = window.scrollY;
            const startTime = performance.now();

            function easeInQuad(t) {
                return t * t; // 前慢後快（加速）
            }

            function animateScroll(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easedProgress = easeInQuad(progress);
                const scrollTo = start * (1 - easedProgress);

                window.scrollTo(0, scrollTo);

                if (progress < 1) {
                    requestAnimationFrame(animateScroll);
                }
            }

            requestAnimationFrame(animateScroll);
        });

  // --- 審查調整為跳出 --- 
  //const sections = document.querySelectorAll('.review-section');

  //sections.forEach(section => {
  //  const radios = section.querySelectorAll('.toggle-review');
  //    const reviewInputs = section.querySelector('.review-inputs');
  //  radios.forEach(radio => {
  //    radio.addEventListener('change', function () {
  //        if (this.value == 'False') {
  //        reviewInputs.classList.remove('d-none');
  //      } else {
  //        reviewInputs.classList.add('d-none');
  //      }
  //    });
  //  });
  //});
    const sections = document.querySelectorAll('.review-section');

    sections.forEach(function (section) {
        const radios = section.querySelectorAll('.toggle-review');
        const reviewInputs = section.querySelector('.review-inputs');
        radios.forEach(function (radio) {
            radio.addEventListener('change', function () {
                if (this.value == 'False') {
                    reviewInputs.classList.remove('d-none');
                } else {
                    reviewInputs.classList.add('d-none');
                }
            });
        });

        // 頁面載入時自動判斷
        const checkedRadio = section.querySelector('.toggle-review:checked');
        if (checkedRadio && checkedRadio.value == 'False') {
            reviewInputs.classList.remove('d-none');
        } else {
            reviewInputs.classList.add('d-none');
        }
    });

  //--- 志願卡片新增刪除移動 --- 

    //const container = document.getElementById("cardContainer");
    ////const container = document.getElementById("cardContainer");

    //if (container) {

    //    // 重新編號
    //    function renumberCards() {
    //        container.querySelectorAll(".card-white").forEach((card, i) => {
    //            const h3 = card.querySelector("h3");
    //            // 清空標題內容
    //            h3.innerHTML = `志願${i + 1}`;
    //            // 如果是第一個，補上必填標籤
    //            if (i === 0) {
    //                h3.innerHTML += ' <span class="badge bg-special-100">必填</span>';
    //            }
    //        });
    //    }

    //    // 新增卡片
    //    function addCard(afterCard) {
    //        const newCard = afterCard.cloneNode(true);
    //        // 清空表單內容
    //        newCard.querySelectorAll("select").forEach(sel => sel.value = "");
    //        newCard.querySelector("input[type='text']").value = "";
    //        container.insertBefore(newCard, afterCard.nextSibling);
    //        bindEvents(newCard);
    //        renumberCards();
    //    }

    //    // 刪除卡片
    //    function deleteCard(card) {
    //        if (container.querySelectorAll(".card-white").length > 1) {
    //            card.remove();
    //            renumberCards();
    //        } else {
    //            alert("至少要填寫一個志願");
    //        }
    //    }

    //    // 綁定事件
    //    function bindEvents(card) {
    //        card.querySelector(".btn-add").addEventListener("click", () => addCard(card));
    //        card.querySelector(".btn-delete").addEventListener("click", () => deleteCard(card));
    //    }

    //    // 初始化
    //    container.querySelectorAll(".card-white").forEach(bindEvents);
    //    renumberCards();

    //    // 啟用 SortableJS
    //    Sortable.create(container, {
    //        animation: 150,
    //        handle: ".handle",
    //        ghostClass: 'dragging',
    //        onEnd: () => renumberCards()
    //    });
    //}

  

 


});


//--- header滾動 --- 
document.addEventListener("scroll", function () {
  const header = document.querySelector(".bg-header");

  if (window.scrollY > 0) {
    header.classList.add("color");
  } else {
    header.classList.remove("color");
  }
});


// 設定 jQuery UI Datepicker 為繁體中文
$.datepicker.setDefaults($.datepicker.regional["zh-TW"]);
// 設定 jQuery UI Timepicker 為繁體中文
$.timepicker.setDefaults($.timepicker.regional["zh-TW"]);
// 共用日期欄位初始化
function initTWDatepicker(selector, withTime) {
    appendTarget = /*appendTarget || */'body';
    if (withTime) {
        $(selector).datetimepicker({
            changeYear: true,
            changeMonth: true,
            dateFormat: 'yy/mm/dd',
            timeFormat: 'HH:mm',
            controlType: 'select',
            stepMinute: 5,
            appendTo: appendTarget, // ★★★ 這行是關鍵
            timepickerPosition: 'right',
            //position: { my: "left top", at: "right top" }, 
            beforeShow: function (input) {
                // 只設定 datepicker 的預設值，不要動 input
                var val = $(input).val();
                if (val) {
                    var datePart = val.split(' ')[0];
                    var timePart = val.split(' ')[1] || '00:00';
                    var parts = datePart.split('/');
                    var timeParts = timePart.split(':');
                    if (parts.length === 3) {
                        var year = parseInt(parts[0], 10) + 1911;
                        var month = parseInt(parts[1], 10) - 1;
                        var day = parseInt(parts[2], 10);
                        var hour = timeParts[0] ? parseInt(timeParts[0], 10) : 0;
                        var minute = timeParts[1] ? parseInt(timeParts[1], 10) : 0;
                        $(this).datetimepicker('setDate', new Date(year, month, day, hour, minute));
                    }
                }
                setTimeout(replaceYearText, 0);
                // 修正：強制還原民國年格式
                setTimeout(function () {
                    var d = $(input).datetimepicker('getDate');
                    if (d) {
                        var yearTW = d.getFullYear() - 1911;
                        var month = leftPad(d.getMonth() + 1, 2);
                        var day = leftPad(d.getDate(), 2);
                        var hour = leftPad(d.getHours(), 2);
                        var minute = leftPad(d.getMinutes(), 2);
                        $(input).val(`${yearTW}/${month}/${day} ${hour}:${minute}`);
                    }
                }, 10);
                setTimeout(function () {
                    // 置中 datetimepicker 視窗
                    var $dp = $('#ui-datepicker-div');
                    var win = $(window);
                    var left = (win.width() - $dp.outerWidth()) / 2 + win.scrollLeft();
                    var top = (win.height() - $dp.outerHeight()) / 2 + win.scrollTop();
                    $dp.css({ position: 'absolute', left: left + 'px', top: top + 'px', zIndex: 9999 });
                }, 0);
                // ★★★ 這裡加 position 設定
                //return {
                //    my: "left top",
                //    at: "right top",
                //    of: input,
                //    collision: "flip"
                //};
            },
            onChangeMonthYear: function () { setTimeout(replaceYearText, 0); },
            onSelect: function (dateText, inst) {
                setTimeout(() => {
                    let d = $(this).datetimepicker('getDate');
                    if (d) {
                        let yearTW = d.getFullYear() - 1911;
                        let month = leftPad(d.getMonth() + 1, 2);
                        let day = leftPad(d.getDate(), 2);
                        let hour = leftPad(d.getHours(), 2);
                        let minute = leftPad(d.getMinutes(), 2);
                        $(this).val(`${yearTW}/${month}/${day} ${hour}:${minute}`);
                    }
                }, 0);
            },
            onClose: function (dateText, inst) {
                setTimeout(() => {
                    let d = $(this).datetimepicker('getDate');
                    if (d) {
                        let yearTW = d.getFullYear() - 1911;
                        let month = leftPad(d.getMonth() + 1, 2);
                        let day = leftPad(d.getDate(), 2);
                        let hour = leftPad(d.getHours(), 2);
                        let minute = leftPad(d.getMinutes(), 2);
                        $(this).val(`${yearTW}/${month}/${day} ${hour}:${minute}`);
                    }
                }, 0);
            }
        });
    } else {
        $(selector).datepicker({
            changeYear: true,
            changeMonth: true,
            dateFormat: 'yy/mm/dd',
            defaultDate: null, // 不預設今天
            appendTo: appendTarget, // ★★★ 這行是關鍵
            beforeShow: function (input) {
                var val = $(input).val();
                // 只有有值時才 setDate，否則不設定
                if (val) {
                    var parts = val.split('/');
                    if (parts.length === 3) {
                        var year = parseInt(parts[0], 10) + 1911;
                        var month = parseInt(parts[1], 10) - 1;
                        var day = parseInt(parts[2], 10);
                        $(this).datepicker('setDate', new Date(year, month, day));
                    }
                }
                setTimeout(replaceYearText, 0);
                // 修正：強制還原民國年格式
                setTimeout(function () {
                    if (val) {
                        var inst = $.datepicker._getInst(input);
                        if (inst && inst.selectedYear && inst.selectedMonth != null && inst.selectedDay) {
                            var yearTW = inst.selectedYear - 1911;
                            var month = leftPad(inst.selectedMonth + 1, 2);
                            var day = leftPad(inst.selectedDay, 2);
                            $(input).val(`${yearTW}/${month}/${day}`);
                        }
                    }
                   
                }, 10);
                setTimeout(function () {
                    // 置中 datepicker 視窗
                    var $dp = $('#ui-datepicker-div');
                    var win = $(window);
                    var left = (win.width() - $dp.outerWidth()) / 2 + win.scrollLeft();
                    var top = (win.height() - $dp.outerHeight()) / 2 + win.scrollTop();
                    $dp.css({ position: 'absolute', left: left + 'px', top: top + 'px', zIndex: 9999 });
                }, 0);
                //// ★★★ 這裡加 position 設定
                //return {
                //    my: "left bottom",
                //    at: "left top",
                //    collision: "flip"
                //};
            },
            onChangeMonthYear: function () { setTimeout(replaceYearText, 0); },
            onSelect: function (dateText, inst) {
                var yearAD = inst.selectedYear;
                var yearTW = yearAD - 1911;
                var month = leftPad(inst.selectedMonth + 1, 2);
                var day = leftPad(inst.selectedDay, 2);
                $(this).val(`${yearTW}/${month}/${day}`);
            },
            onClose: function (dateText, inst) {
                if (!dateText) {
                    $(this).val('');
                    return;
                }
                if (inst.selectedYear && inst.selectedMonth != null && inst.selectedDay) {
                    var yearTW = inst.selectedYear - 1911;
                    var month = leftPad(inst.selectedMonth + 1, 2);
                    var day = leftPad(inst.selectedDay, 2);
                    $(this).val(`${yearTW}/${month}/${day}`);
                }
            }
        });
    }
   
    setTimeout(replaceYearText, 0);

}



// 日曆 icon 點擊觸發
$(document).on('click', '.calendar-trigger', function () {
    var target = $(this).data('target');
    $(target).datepicker('show');
});

// 左側補零
//function leftPad(num, len) {
//    return num.toString().padStart(len, '0');
//}
function leftPad(num, len) {
    if (num === undefined || num === null || isNaN(num)) return ''.padStart(len, '0');
    return num.toString().padStart(len, '0');
}

// 民國年顯示
function replaceYearText() {
    $('.ui-datepicker-year option').each(function () {
        var adYear = parseInt($(this).val(), 10);
        if (!isNaN(adYear)) {
            $(this).text((adYear - 1911));
        }
    });
}

// 民國年轉西元年
function twToAd(dateStr) {
    // 支援格式：113/06/01 或 113-06-01
    if (!dateStr) return "";
    var parts = dateStr.split(/[\/\-]/);
    if (parts.length !== 3) return dateStr;
    var year = parseInt(parts[0], 10) + 1911;
    return year + "/" + parts[1] + "/" + parts[2];
}

//檢查市話 正確：true
function CheckTel(v) {
    var reg = /^[0-9]{8}$/;
    if (!reg.test(v)) {
        return false;
    } else {
        return true;
    }
}

//檢查手機 正確：true
function ValidateMobileNumber(number) {
    var regex = /^09\d{8}$/;
    return regex.test(number);
}

//檢查Email 正確：true
function CkEmail(email) {
    var regex = /^[A-Za-z0-9]+([._\-\+]*[A-Za-z0-9]+)*@([A-Za-z0-9\-]+\.)+[A-Za-z]{2,}$/;
    return regex.test(email);
}

//檢查輸入時間
function CheckTime(e, value, Type) {
    //Type=>1：(小時) 2：(分鐘)
    value = (parseInt(value = value.replace(/\D/g, ''), 10))
    if (Type === 1 && (value > 23 || value < 0)) {
        value = 0;
    } else if (Type === 2 && (value > 59 || value < 0)) {
        value = 0;
    }
    $(e).val(value);
    return false;
}

//只能輸入數字
//function ValidateNumber(e, pnumber) {
//    if (!/^\d+$/.test(pnumber)) {
//        $(e).val(/^\d+/.exec($(e).val()));
//    }
//    return false;
//}
function ValidateNumber(input) {
    // input 是原生 DOM 元素
    var value = input.value;
    // 只允許數字
    input.value = value.replace(/[^0-9]/g, '');
    return true;
}
