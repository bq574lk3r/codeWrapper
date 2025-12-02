chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "wrap-code",
        title: "Обернуть в <pre><code>",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "wrap-code" && info.selectionText) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            args: [info.selectionText],
            function: wrapTextInTextarea
        });
    }
});

function wrapTextInTextarea() {
    const activeElement = document.activeElement;

    if (activeElement.tagName !== 'TEXTAREA') {
        alert('Выделите текст в textarea');
        return;
    }

    const textarea = activeElement;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;


    const exactText = textarea.value.substring(start, end);
    const escapedText = exactText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');


    const wrappedText = `<pre><code>\n${escapedText}\n</code></pre>`;

    textarea.value =
        textarea.value.substring(0, start) +
        wrappedText +
        textarea.value.substring(end);


    textarea.selectionStart = textarea.selectionEnd = start + wrappedText.length;
    textarea.focus();

    const event = new Event('input', { bubbles: true });
    textarea.dispatchEvent(event);
}