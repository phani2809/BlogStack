const slugify = require("slugify");

const createBaseSlug = (title) =>
  slugify(title || "", {
    lower: true,
    strict: true,
    trim: true,
  });

const generateUniqueSlug = async (Model, title, excludeId = null) => {
  const baseSlug = createBaseSlug(title) || `post-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const exists = await Model.exists(query);
    if (!exists) {
      return slug;
    }

    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }
};

module.exports = {
  createBaseSlug,
  generateUniqueSlug,
};
