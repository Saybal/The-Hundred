const asyncHandler = require("../utils/asyncHandler");

function buildLookupController(Model) {
  const list = asyncHandler(async (req, res) => {
    const items = await Model.findAll({ order: [["name", "ASC"]] });
    res.json({ data: items });
  });

  const getOne = asyncHandler(async (req, res) => {
    const item = await Model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found." });
    res.json({ data: item });
  });

  const create = asyncHandler(async (req, res) => {
    if (!req.body.name || !req.body.name.toString().trim()) {
      return res.status(400).json({ message: "name is required." });
    }
    const item = await Model.create(req.body);
    res.status(201).json({ data: item });
  });

  const update = asyncHandler(async (req, res) => {
    const item = await Model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found." });
    await item.update(req.body);
    res.json({ data: item });
  });

  const remove = asyncHandler(async (req, res) => {
    const item = await Model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: "Not found." });
    await item.destroy();
    res.status(204).send();
  });

  return { list, getOne, create, update, remove };
}

module.exports = buildLookupController;
