// Raphael Andera's CV site.
// What this file does:
//  - switches between the four pages when a menu button is clicked
//  - checks the contact form and opens the visitor's e-mail app
//  - copy e-mail and back-to-top buttons
(function () {
  "use strict";

  var PAGES = {
    home: "Home",
    experience: "Personal experience",
    contacts: "Contacts",
    hobbies: "Hobbies"
  };
  var MY_EMAIL = "raphaelandera50@gmail.com";

  /* ---------- Navigation ---------- */
  function pageFromHash() {
    var name = (location.hash || "").replace("#", "");
    return PAGES[name] ? name : "home";
  }

  function showPage(name) {
    if (!PAGES[name]) name = "home";

    document.querySelectorAll("[data-section]").forEach(function (sec) {
      sec.hidden = sec.getAttribute("data-section") !== name;
    });

    document.querySelectorAll(".menu a[data-page]").forEach(function (a) {
      var on = a.getAttribute("data-page") === name;
      a.classList.toggle("current", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    document.body.className = name;
    document.title = "Mambo Bad | " + PAGES[name];
    window.scrollTo(0, 0);
  }

  // The menu buttons are #links, so the browser changes the address and we just react to it.
  window.addEventListener("hashchange", function () { showPage(pageFromHash()); });

  // If you tap the page you are already on, just scroll back up.
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-page]") : null;
    if (a && a.getAttribute("data-page") === pageFromHash()) {
      e.preventDefault();
      window.scrollTo(0, 0);
    }
  });

  showPage(pageFromHash());

  /* ---------- Back to top ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Copy e-mail ---------- */
  var copyBtn = document.getElementById("copyEmail");
  var copyStatus = document.getElementById("copyStatus");
  function copyDone(ok) {
    copyStatus.textContent = ok ? "Copied!" : "Couldn't copy automatically. Please copy it here: " + MY_EMAIL;
    setTimeout(function () { copyStatus.textContent = ""; }, 3000);
  }
  if (copyBtn) copyBtn.addEventListener("click", function () {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MY_EMAIL).then(function () { copyDone(true); },
                                                    function () { copyDone(false); });
        return;
      }
    } catch (err) { /* fall through */ }
    copyDone(false);
  });

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var status = document.getElementById("formStatus");
    var fName = document.getElementById("n");
    var fEmail = document.getElementById("e");
    var fSubject = document.getElementById("s");
    var fMsg = document.getElementById("m");
    var fCopy = document.getElementById("copy");

    function setStatus(text, kind) { status.textContent = text; status.className = kind || ""; }
    function clearInvalid() { fEmail.classList.remove("invalid"); fMsg.classList.remove("invalid"); }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearInvalid();

      var email = fEmail.value.trim();
      var message = fMsg.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!emailOk) {
        fEmail.classList.add("invalid"); fEmail.focus();
        setStatus("That e-mail address doesn't look right. Please check it.", "error");
        return;
      }
      if (message === "") {
        fMsg.classList.add("invalid"); fMsg.focus();
        setStatus("Please write a message before sending.", "error");
        return;
      }

      var subject = fSubject.value.trim() || "Message from my CV website";
      var body = "Name: " + (fName.value.trim() || "(not given)") + "\n" +
                 "E-mail: " + email + "\n\n" + message;
      var link = "mailto:" + MY_EMAIL +
                 "?subject=" + encodeURIComponent(subject) +
                 "&body=" + encodeURIComponent(body);
      if (fCopy.checked) link += "&cc=" + encodeURIComponent(email);

      setStatus("Thanks! Your e-mail app should open now. If it doesn't, just write to me at " + MY_EMAIL + ".", "ok");
      window.location.href = link;
    });

    form.addEventListener("reset", function () { clearInvalid(); setStatus("", ""); });
  }
})();
