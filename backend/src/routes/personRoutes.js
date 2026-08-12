const requireAdminUser = require("../middleware/requireAdminUser");

function buildPersonRouter(controller) {
  const router = require("express").Router();
  router.get("/", controller.list);
  router.get("/:id", controller.getOne);
  router.post("/", requireAdminUser, controller.create);
  router.put("/:id", requireAdminUser, controller.update);
  router.delete("/:id", requireAdminUser, controller.remove);
  return router;
}

module.exports = buildPersonRouter;
