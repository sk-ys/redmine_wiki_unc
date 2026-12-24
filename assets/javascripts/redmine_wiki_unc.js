// Redmine Wiki UNC plugin JavaScript functions

// Paste handler with modal for UNC paths in wiki editor
(function () {
  if(typeof jsToolBar === 'undefined') return false;
  const uncMacroRegex = /\{\{unc\(([^\s,]+)(?:,\s*([^)]+))?\)\}\}/i;
    
  // Create button
  var modalHtml = '<h3 class="title">' + WikiUnc.context.labelInsertLink + '</h3>'
                + '<p>'
                +   WikiUnc.context.labelAddress + '<br>'
                +   '<input type="text" name="address" style="width:100%" id="js-redmine-wiki-unc-input-address"><br>'
                +   '<span style="float:right"><a href="javascript:void(0)" id="js-redmine-wiki-unc-a-try-link">' + WikiUnc.context.labelTryLink + '</a></span>'
                + '</p>'
                + '<p>'
                +   '<span>' + WikiUnc.context.labelTextToDisplay + '</span>'
                +   '<span '
                +     'id="js-redmine-wiki-unc-regenerate-link-title" '
                +     'class="ui-icon ui-icon-refresh"'
                +     'title="' + WikiUnc.context.labelRegenerateTextToDisplay +'"'
                +   '></span>'
                +   '<input id="js-redmine-wiki-unc-decode" type="checkbox" checked>'
                +   '<label for="js-redmine-wiki-unc-decode">' + WikiUnc.context.labelDecode + '</label>'
                +   '<br>'
                +   '<input type="text" name="address" style="width:100%" id="js-redmine-wiki-unc-input-text">'
                + '</p>'
                + '<p class="buttons">'
                +   '<input type="button" value="OK"     id="js-redmine-wiki-unc-button-ok" disabled> '
                +   '<input type="button" value="' + WikiUnc.context.buttonCancel + '" id="js-redmine-wiki-unc-button-cancel">'
                + '</p>';
                  
  var getCleanedAddress = function(inputAddress) {
    return inputAddress.val().replace(/"/g, '').trim();
  };
  var getEncodedAddress = function(inputAddress) {
    return getCleanedAddress(inputAddress).replace(/ /g,  '%20')
                                          .replace(/\(/g, '%28')
                                          .replace(/\)/g, '%29');
  };
  var isInputValid = function(inputAddress) {
    return getCleanedAddress(inputAddress) != '';
  };
  var getBasename = function(path) {
    try {
      return path.replace(/[\\\/]$/, '').replace(/^.*[\\\/]/, '');
    }
    catch(err) {
      return "";
    }
  };
  var autoInputBasename = function(inputText, inputAddress, decode = false) {
    if (inputText.val() == "") {
      var basename = getBasename(getCleanedAddress(inputAddress));
      if (basename != "") {
        inputText.val(decode ? decodeURIComponent(basename) : basename);
      }
    }
  }

  function typeOfText(str) {
    const httpRegex = /^https?:\/\//i;
    const fileRegex = /^file:\/\//i;
    const uncRegex = /^\\\\/;

    if (uncMacroRegex.test(str)) {
      return "UncMacro";
    } else if (httpRegex.test(str)) {
      return "HttpScheme";
    } else if (fileRegex.test(str)) {
      return "FileScheme";
    } else if (uncRegex.test(str)) {
      return "UncPath";
    } else {
      return "OtherString";
    }
  }
  
  function parseUncMacro(macro) {
    const match = macro.match(uncMacroRegex);

    if (match) {
        return {
            address: match[1].trim(),
            title: match[2] ? match[2].trim() : ""
        };
    } else {
        return null;
    }
  }

  function findUncMacroInLine(left, right, selectedText) {
    const leftAfterLastNewline = left.substring(left.lastIndexOf("\n") + 1);
    const rightBeforeNextNewline = right.substring(
      0,
      right.indexOf("\n") !== -1 ? right.indexOf("\n") : undefined,
    );
    const lineText =
      leftAfterLastNewline + selectedText + rightBeforeNextNewline;
    const uncMacroMatch = lineText.match(uncMacroRegex);

    if (!uncMacroMatch) return null;

    const uncMacroStart =
      left.length - leftAfterLastNewline.length + uncMacroMatch.index;
    const uncMacroEnd = uncMacroStart + uncMacroMatch[0].length;

    return {
      start: uncMacroStart,
      end: uncMacroEnd,
      text: uncMacroMatch[0],
    };
  }

  var button = {
    title: WikiUnc.context.labelInsertLink,
    type:  'button',
    name:  'wiki_unc',
    class: 'jstb_wiki_unc',
    fn: {
      wiki: function() {
        const textarea = this.textarea;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const scroll = textarea.scrollTop;
        const left   = textarea.value.substring(0, start);
        const right  = textarea.value.substring(end);
        const selectedText = textarea.value.substring(start, end);

        $('#ajax-modal').html(modalHtml);
        var that = this;
        var inputAddress = $('#js-redmine-wiki-unc-input-address');
        var inputText    = $('#js-redmine-wiki-unc-input-text');
        var tryLink      = $('#js-redmine-wiki-unc-a-try-link');
        var buttonOk     = $('#js-redmine-wiki-unc-button-ok');
        var buttonCancel = $('#js-redmine-wiki-unc-button-cancel');
        var buttonRegenerateLinkTitle = $('#js-redmine-wiki-unc-regenerate-link-title');
        var checkboxDecode = $('#js-redmine-wiki-unc-decode');

        function updateInputAddress(){
          if (isInputValid(inputAddress)) {
            buttonOk.prop('disabled', false);
            tryLink.attr('href', getCleanedAddress(inputAddress));
            tryLink.attr('target', '_blank');
            autoInputBasename(inputText, inputAddress, checkboxDecode.is(':checked'));
          } else {
            buttonOk.prop('disabled', true);
            tryLink.attr('href', 'javascript:void(0)');
            tryLink.removeAttr('target');
          }
        }

        // Show selected text into input text
        const textType = typeOfText(selectedText);
        if (textType === "UncMacro") {
          const ret = parseUncMacro(selectedText);
          if (ret) {
            inputAddress.val(ret.address);
            inputText.val(ret.title);
          }
        } else if (textType === "OtherString") {
          if (!selectedText.includes("\n")) {
            const uncMacroMatch = findUncMacroInLine(left, right, selectedText);
            if (uncMacroMatch) {
              const { start: uncMacroStart, end: uncMacroEnd } = uncMacroMatch;
              // Reselect the unc macro text and trigger the wiki_unc button
              // click when cursor is within the unc macro
              if (uncMacroStart <= start && end <= uncMacroEnd) {
                setTimeout(() => {
                  textarea.focus();
                  textarea.setSelectionRange(uncMacroStart, uncMacroEnd);
                  this.toolNodes.wiki_unc.click();
                });
                return;  // Return early to avoid further processing
              }
            }
          }
          inputText.val(selectedText);
        } else {
          inputAddress.val(selectedText);
        }
        updateInputAddress();

        inputAddress.keyup(updateInputAddress);
        inputAddress.on('paste', function(e){
          if (e.originalEvent.clipboardData && e.originalEvent.clipboardData.getData) {
            const html = e.originalEvent.clipboardData.getData('text/html');
            const $anchor = $('<dummy/>').html(html).find('a').eq(0);
            if ($anchor.length > 0)
            {
              e.preventDefault();
              inputAddress.val($anchor.attr("href"));
              inputText.val($anchor.text());
            }
          }
          setTimeout(updateInputAddress, 100);  // Failed if no delay
        });
        inputAddress.keypress(function(e){
          if (e.keyCode === 13) { // 13 is enter
            if (isInputValid(inputAddress)) {
              buttonOk.trigger('click');
              return false; // Return false to prevent to insert new line
            }
          }
        });
        inputText.keypress(function(e){
          if (e.keyCode === 13) { // 13 is enter
            if (isInputValid(inputAddress)) {
              buttonOk.trigger('click');
              return false; // Return false to prevent to insert new line
            }
          }
        });
        buttonOk.click(function(){
          if (!isInputValid(inputAddress)) {
            return;
          }
          hideModal(this);
          
          var address = getCleanedAddress(inputAddress);
          var text    = inputText.val().trim();
          if (text == '') {
            text = address;
          }
          
          var link;
          if (/^\\\\/.test(address)) {
            if (address == text) {
              link = '{{unc(' + address + ')}}';
            } else {
              link = '{{unc(' + address + ', ' + text + ')}}';
            }
          } else {
            var encoded = getEncodedAddress(inputAddress);
            if (encoded == text) {
              link = encoded;
            } else {
              var textFormatting = $('#js-redmine-wiki-unc-script-tag').data('text-formatting');
              if (textFormatting == 'markdown' || textFormatting == 'common_mark') {
                link = '[' + text + '](' + encoded + ')';
              } else {
                link = '"' + text + '":' + encoded;
              }
            }
          }
          
          // Insert spaces to match the left and right strings
          if (left !== "" && !/[ |\n|\t]$/.test(left)) {
            link = " " + link
          }
          if (right !== "" && !/^[ |\n|\t]/.test(right)) {
            link = link + " "
          }
          
          textarea.value     = left + link + right;
          textarea.scrollTop = scroll;
          textarea.selectionStart = textarea.selectionEnd = (left + link).length;
        });
        buttonCancel.click(function(){
          hideModal(this);
        });
        buttonRegenerateLinkTitle.click(function(){
          // Clear input area
          inputText.val("");
          updateInputAddress();
        })

        $('#ajax-modal').off('dialogclose'); // If "off" is not executed, the event is added many times.
        showModal('ajax-modal', '60%');
        $('#ajax-modal').on('dialogclose', function(event) {
          that.textarea.focus();
        });
      }
    }
  };

  // Recreate toolbar
  var elements_new = {};
  for (var i in jsToolBar.prototype.elements) {
    elements_new[i] = jsToolBar.prototype.elements[i];
    if (i == 'img') { // Insert new button after the image button.
      elements_new['wiki_unc'] = button;
    }
  }
  jsToolBar.prototype.elements = elements_new;


  if (typeof WikiUnc !== "undefined") {
    WikiUnc.fn = WikiUnc.fn || {};
    WikiUnc.fn.copyTextToClipboard = function (target, event) {
      event.preventDefault();

      const jQueryUiTooltip = document.querySelector(".ui-tooltip-content");

      try {
        if (window.copyToClipboard) {
          // Redmine 6 and later
          const text = target.getAttribute("data-clipboard-text");
          copyToClipboard(text);
        } else if (window.copyTextToClipboard) {
          // Redmine 5 and earlier
          copyTextToClipboard(target);
        }
        if (jQueryUiTooltip) {
          if (jQueryUiTooltip.innerHTML == WikiUnc.context.messageCopyPath) {
            jQueryUiTooltip.innerHTML = WikiUnc.context.messageCopied;
          }
        } else {
          $(target).attr("title", WikiUnc.context.messageCopied);
        }
      } catch (err) {
        console.error("Failed to copy text: ", err);
        if (jQueryUiTooltip) {
          if (jQueryUiTooltip.innerHTML == WikiUnc.context.messageCopyPath) {
            jQueryUiTooltip.innerHTML = WikiUnc.context.messageFailedToCopy;
          }
        } else {
          $(target).attr("title", WikiUnc.context.messageFailedToCopy);
        }
        return false;
      }
      return true;
    };
  }

  function setupPasteHandler() {
    const jsToolBarDrawOrg = jsToolBar.prototype.draw;
    jsToolBar.prototype.draw = function () {
      const jsToolBarInstance = this;
      jsToolBarDrawOrg.call(jsToolBarInstance);

      // Remove any existing paste handler to avoid duplicates
      if (jsToolBarInstance.textarea._uncPathPasteHandler) {
        jsToolBarInstance.textarea.removeEventListener(
          "paste",
          jsToolBarInstance.textarea._uncPathPasteHandler,
        );
      }

      // Create the paste handler
      const pasteHandler = (e) => {
        // Get clipboard data
        const clipboardData = e.clipboardData || window.clipboardData;
        if (!clipboardData) return;

        // Check if HTML data is available
        const textData = clipboardData.getData("text/plain");
        if (!textData || typeOfText(textData) !== "UncPath") return;

        // Prevent default paste behavior
        e.preventDefault();

        // Insert the UNC path as a macro
        const textarea = jsToolBarInstance.textarea;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;

        // Insert the text
        textarea.value =
          textarea.value.substring(0, start) +
          textData +
          textarea.value.substring(end);

        // Set cursor position after inserted text
        const newPosition = start + textData.length;
        textarea.setSelectionRange(start, newPosition);

        // Trigger input event for any listeners
        textarea.dispatchEvent(new Event("input", { bubbles: true }));

        // Trigger the wiki_unc button click to open the modal
        if (jsToolBarInstance?.toolNodes?.wiki_unc?.click) {
          jsToolBarInstance.toolNodes.wiki_unc.click();
        }
      };

      // Store reference and add listener
      jsToolBarInstance.textarea._uncPathPasteHandler = pasteHandler;
      jsToolBarInstance.textarea.addEventListener("paste", pasteHandler);
    };
  }
  setupPasteHandler();
}());


// Paste handler for custom fields with UNC paths
(function() {
  const customFieldPasteElements = new WeakSet();
  let customFieldPasteObserver = null;

  function setupCustomFieldPasteHandler() {
    const inputs = Array.from(document.querySelectorAll("input.path_unc_cf"));

    inputs.forEach((input) => {
      if (customFieldPasteElements.has(input)) return;
      if (input.dataset.uncPathPasteHandler) return;

      // Duplicate handler prevention
      input.dataset.uncPathPasteHandler = true;

      input.addEventListener("paste", (e) => {
        const isAllSelected =
          input.selectionStart === 0 &&
          input.selectionEnd === input.value.length;
        if (input.value.trim() !== "" && !isAllSelected) return;

        const clipboardData = e.clipboardData || window.clipboardData;
        if (!clipboardData || !clipboardData.getData) return;

        const html = clipboardData.getData("text/html");
        if (!html) return;

        const documentFragment = $('<dummy/>').html(html);
        const anchor = documentFragment.find("a").eq(0);
        if (!anchor.length) return;

        const url = anchor.attr("href");
        const text = anchor.text().trim();
        if (!url) return;

        e.preventDefault();

        // const link = '"' + (text || url) + '":' + url;  // Textile style
        const link = `[${text || url}](${url})`;  // Markdown style
        const start = input.selectionStart;
        const end = input.selectionEnd;

        input.value =
          input.value.substring(0, start) +
          link +
          input.value.substring(end);

        const newPosition = start + link.length;
        input.setSelectionRange(newPosition, newPosition);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      customFieldPasteElements.add(input);
    });
  }

  function startCustomFieldPasteHandler() {
    setupCustomFieldPasteHandler();

    const target = document.getElementById("all_attributes");
    if (!target) return;

    if (!customFieldPasteObserver) {
      customFieldPasteObserver = new MutationObserver(
        setupCustomFieldPasteHandler,
      );
      customFieldPasteObserver.observe(target, {
        childList: true,
        subtree: true,
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startCustomFieldPasteHandler);
  } else {
    startCustomFieldPasteHandler();
  }
}());
