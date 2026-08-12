const { Movie } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const slugify = require("../utils/slugify");
const { getPagination, buildPageMeta } = require("../utils/pagination");

function buildPersonController(Model, filmographyAs) {
  const list = asyncHandler(async (req, res) => {
    const { search } = req.query;
    const { page, limit, offset } = getPagination(req.query, 50);
    const { Op } = require("sequelize");

    const where = search ? { name: { [Op.like]: `%${search}%` } } : {};
    const { rows, count } = await Model.findAndCountAll({ where, limit, offset, order: [["name", "ASC"]] });

    res.json({ data: rows, meta: buildPageMeta({ page, limit, count }) });
  });

  const getOne = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const where = /^\d+$/.test(id) ? { id } : { slug: id };
    const person = await Model.findOne({
      where,
      include: [{ model: Movie, as: filmographyAs, through: { attributes: [] } }],
    });
    if (!person) return res.status(404).json({ message: "Not found." });
    res.json({ data: person });
  });

  const create = asyncHandler(async (req, res) => {
    const { name, bio, image, ...rest } = req.body;
    if (!name || !name.toString().trim()) {
      return res.status(400).json({ message: "name is required." });
    }
    const person = await Model.create({ name, bio, image, slug: slugify(name), ...rest });
    res.status(201).json({ data: person });
  });

  const update = asyncHandler(async (req, res) => {
    const person = await Model.findByPk(req.params.id);
    if (!person) return res.status(404).json({ message: "Not found." });
    const { name, ...rest } = req.body;
    const updates = { ...rest };
    if (name) {
      updates.name = name;
      updates.slug = slugify(name);
    }
    await person.update(updates);
    res.json({ data: person });
  });

  const remove = asyncHandler(async (req, res) => {
    const person = await Model.findByPk(req.params.id);
    if (!person) return res.status(404).json({ message: "Not found." });
    await person.destroy();
    res.status(204).send();
  });

  return { list, getOne, create, update, remove };
}

module.exports = buildPersonController;
