import type { Enquiry } from "../schemas/contact";

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const pieceName = (id: string) =>
  id
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** Email clients ignore stylesheets and modern layout, hence the table and inline styles. */
export function renderEnquiry(enquiry: Enquiry) {
  const rows: [label: string, value: string][] = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Enquiry", enquiry.enquiryType],
    ["Piece", enquiry.productId ? pieceName(enquiry.productId) : "No particular piece"],
  ];

  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 24px 8px 0;color:#702a46;vertical-align:top">${label}</td>` +
        `<td style="padding:8px 0;color:#251b21">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en"><body style="margin:0;background:#f7f2ea;padding:24px">
<table role="presentation" width="100%" style="max-width:600px;margin:0 auto;border-collapse:collapse;font-family:Arial,sans-serif;font-size:15px;line-height:1.6">
<tr><td style="background:#301329;padding:28px 32px;color:#d9bd8c;font-family:Georgia,serif;font-size:26px;letter-spacing:5px">AURELIA</td></tr>
<tr><td style="background:#ffffff;padding:32px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;font-weight:normal;color:#301329">A new enquiry</h1>
<table role="presentation" style="border-collapse:collapse">${tableRows}</table>
<p style="margin:24px 0 8px;color:#702a46">Message</p>
<p style="margin:0;color:#251b21;white-space:pre-wrap">${escapeHtml(enquiry.message).replaceAll("\n", "<br>")}</p>
</td></tr>
<tr><td style="padding:20px 32px;color:#6b5a63;font-size:13px">Sent from the AURELIA contact form. Reply to this email to answer the visitor.</td></tr>
</table></body></html>`;

  const text = [
    "A new AURELIA enquiry",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Message:",
    enquiry.message,
  ].join("\n");

  return { subject: `${enquiry.enquiryType} from ${enquiry.name}`, text, html };
}
