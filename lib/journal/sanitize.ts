import "server-only";

import sanitizeHtml from "sanitize-html";

const JOURNAL_ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "caption",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "pre",
  "code",
  "sup",
  "sub",
];

const JOURNAL_SANITIZER_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: JOURNAL_ALLOWED_TAGS,

  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },

  allowedSchemes: ["http", "https", "mailto"],

  allowedSchemesByTag: {
    img: ["http", "https"],
  },

  allowedSchemesAppliedToAttributes: ["href", "src"],

  allowProtocolRelative: false,

  disallowedTagsMode: "discard",

  enforceHtmlBoundary: true,

  nestingLimit: 30,

  nonTextTags: [
    "script",
    "style",
    "textarea",
    "option",
    "iframe",
    "object",
    "embed",
    "noscript",
    "template",
    "form",
  ],

  transformTags: {
    a: (_tagName, attribs) => {
      const safeAttributes = { ...attribs };

      if (safeAttributes.target === "_blank") {
        safeAttributes.rel = "noopener noreferrer";
      } else {
        delete safeAttributes.target;
        delete safeAttributes.rel;
      }

      return {
        tagName: "a",
        attribs: safeAttributes,
      };
    },
  },
};

export function sanitizeJournalHtml(
  dirtyHtml: string | null | undefined
): string {
  if (typeof dirtyHtml !== "string" || !dirtyHtml.trim()) {
    return "";
  }

  return sanitizeHtml(dirtyHtml, JOURNAL_SANITIZER_OPTIONS);
}
