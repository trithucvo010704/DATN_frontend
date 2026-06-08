import { HttpService } from "./http.service";

export class AgentService {
  /**
   * AI Writer to automatically generate job descriptions
   */
  static async generateJd(payload: { title: string; category?: string; requirements?: string }): Promise<any> {
    return await HttpService.post("/api/agent/jd/generate", payload);
  }

  /**
   * AI RPA Social preview format before posting
   */
  static async previewSocialPost(payload: { jobId: string; channel?: string }): Promise<any> {
    return await HttpService.post("/api/agent/social/preview", payload);
  }

  /**
   * AI RPA Social post trigger to Facebook
   */
  static async postSocial(payload: { jobId: string; text?: string }): Promise<any> {
    return await HttpService.post("/api/agent/social/post", payload);
  }
}
