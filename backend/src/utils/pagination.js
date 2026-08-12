function getPagination(query, defaultLimit = 20, maxLimit = 100) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function buildPageMeta({ page, limit, count }) {
  return { page, limit, totalItems: count, totalPages: Math.max(Math.ceil(count / limit), 1) };
}

module.exports = { getPagination, buildPageMeta };
