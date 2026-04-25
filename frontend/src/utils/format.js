export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export const stripHtml = (html = "") => {
  if (!html) return "";
  return html.replace(/<[^>]*>?/gm, "");
};

export const truncate = (value = "", max = 120) => {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
};
