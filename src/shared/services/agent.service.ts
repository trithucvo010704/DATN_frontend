import { HttpService } from "./http.service";

export type AgentSlotValue = string | number | boolean | null | string[] | number[];
export type AgentSlots = Record<string, AgentSlotValue>;
export type AgentPayload = Record<string, unknown>;

export interface ManagerChatRequest {
  conversationId?: string | null;
  missionId?: string | null;
  message: string;
  slots?: AgentSlots;
}

export interface ManagerChatResponse {
  conversationId: string;
  missionId: string | null;
  intent: string;
  status: string | null;
  reply: string;
  waitingForUser: boolean;
  filledSlots: AgentPayload;
  missingSlots: string[];
  toolPayload: AgentPayload;
}

export interface ManagerMissionEvent {
  id: string;
  eventType: string;
  payload: AgentPayload;
  createdAt: string | null;
}

export interface ManagerMissionTimeline {
  missionId: string;
  conversationId: string;
  missionType: string;
  status: string;
  currentStep: string | null;
  pendingQuestion: string | null;
  filledSlots: AgentPayload;
  missingSlots: string[];
  createdAt: string | null;
  updatedAt: string | null;
  events: ManagerMissionEvent[];
}

export class AgentService {
  static async chat(payload: ManagerChatRequest): Promise<ManagerChatResponse> {
    return await HttpService.post("/api/agent/chat", payload);
  }

  static async listMissions(conversationId: string): Promise<ManagerMissionTimeline[]> {
    return await HttpService.get(`/api/agent/conversations/${conversationId}/missions`);
  }

  static async getMissionTimeline(missionId: string): Promise<ManagerMissionTimeline> {
    return await HttpService.get(`/api/agent/missions/${missionId}/timeline`);
  }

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
