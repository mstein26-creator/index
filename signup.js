/* Commonwealth Cards email signup
 *
 * Change the recipient in this file only. Every signup form on the site
 * posts to https://formsubmit.co/ plus this address.
 *
 * FormSubmit sends a one-time activation email to this address the first
 * time someone submits the form. Mail does not go to the inbox until that
 * activation email is confirmed. FormSubmit holds submissions until then.
 */
(function () {
  var SIGNUP_EMAIL = "bstein@micropieces.com";
  var endpoint = "https://formsubmit.co/" + SIGNUP_EMAIL;
  var forms = document.querySelectorAll("form.signup-form");

  Array.prototype.forEach.call(forms, function (form) {
    form.action = endpoint;
    form.method = "post";
  });
})();
