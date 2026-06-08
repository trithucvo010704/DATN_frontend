import { HttpService } from "./http.service";
import { CategoryDto } from "../dtos/category.dto";

export class CategoryService {
  /**
   * Fetch public categories list (unauthenticated)
   */
  static async getPublicCategories(): Promise<CategoryDto[]> {
    const res = await HttpService.get("/base/categories/public", { auth: false });
    const items = Array.isArray(res) ? res : (res?.data || []);
    return items.map((item: any) => new CategoryDto(item));
  }

  /**
   * Fetch categories list (authenticated)
   */
  static async getCategories(): Promise<CategoryDto[]> {
    const res = await HttpService.get("/base/categories");
    const items = Array.isArray(res) ? res : (res?.data || []);
    return items.map((item: any) => new CategoryDto(item));
  }
}
