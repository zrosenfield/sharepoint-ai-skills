/* SVG logos are image resources, never active markup in the page document. */
window.SB_LOGO_HTML = function (value) {
  var svg = String(value || "");
  if (!/^\s*<svg[\s>]/i.test(svg)) return "";
  if (!/\bxmlns\s*=/.test(svg)) svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return '<img class="sb-logo" alt="" src="data:image/svg+xml;base64,' +
    btoa(unescape(encodeURIComponent(svg))) + '">';
};
