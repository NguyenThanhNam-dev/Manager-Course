import renderService from "../../services/renderService/render.service.js";

class RenderController {
  render = async (req, res) => {
    try {
      const result = await renderService.page(req);
      res.status(200).send(result);
    } catch (error) {
      res.status(500).json({ status: false, message: "Có lỗi xảy ra!" });
    }
  };
}

export default new RenderController();
