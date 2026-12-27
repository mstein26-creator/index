/* Google Ads click conversions for phone and directions links.
 * The Google tag snippet stays inline in each page head.
 * This listener never blocks or redirects the original link.
 */
(function () {
  var PHONE_SEND_TO = "AW-18531876142/HYxZCNG6ntYdEK7614RF";
  var DIRECTIONS_SEND_TO = "AW-18531876142/6qM9CNS6ntYdEK7614RF";

  function reportConversion(sendTo) {
    if (typeof gtag !== "function") {
      return;
    }

    gtag("event", "conversion", {
      send_to: sendTo,
      value: 1.0,
      currency: "USD",
    });
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target) {
      return;
    }

    if (target.nodeType !== 1) {
      target = target.parentElement;
    }

    if (!target || typeof target.closest !== "function") {
      return;
    }

    var link = target.closest("a");
    if (!link) {
      return;
    }

    var href = link.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) {
      reportConversion(PHONE_SEND_TO);
      return;
    }

    if (href.indexOf("google.com/maps/dir") !== -1) {
      reportConversion(DIRECTIONS_SEND_TO);
    }
  });
})();
