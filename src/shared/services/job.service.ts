import { HttpService } from "./http.service";
import { JobDto } from "../dtos/job.dto";
import { PaginationDto } from "../dtos/api-response.dto";

export class JobService {
  /**
   * Fetch public jobs for candidates (unauthenticated)
   */
  static async getPublicJobs(params: Record<string, any> = {}): Promise<PaginationDto<JobDto>> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        query.set(key, String(val));
      }
    });
    
    const endpoint = `/base/jobs/public?${query.toString()}`;
    const res = await HttpService.get(endpoint, { auth: false });
    return new PaginationDto<JobDto>(res, (item) => new JobDto(item));
  }

  /**
   * Fetch public job details by slug (unauthenticated)
   */
  static async getPublicJobBySlug(applyUrl: string): Promise<JobDto> {
    const res = await HttpService.get(`/base/jobs/public/${applyUrl}`, { auth: false });
    return new JobDto(res);
  }

  /**
   * Fetch business jobs (authenticated)
   */
  static async getJobs(params: Record<string, any> = {}): Promise<PaginationDto<JobDto>> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        query.set(key, String(val));
      }
    });

    const endpoint = `/base/jobs?${query.toString()}`;
    const res = await HttpService.get(endpoint);
    return new PaginationDto<JobDto>(res, (item) => new JobDto(item));
  }

  /**
   * Fetch detailed job data by ID (authenticated)
   */
  static async getJobById(id: string): Promise<JobDto> {
    const res = await HttpService.get(`/base/jobs/${id}`);
    return new JobDto(res);
  }

  /**
   * Create a new job listing
   */
  static async createJob(data: any): Promise<JobDto> {
    const res = await HttpService.post("/base/jobs", data);
    return new JobDto(res);
  }

  /**
   * Update an existing job listing
   */
  static async updateJob(id: string, data: any): Promise<JobDto> {
    const res = await HttpService.put(`/base/jobs/${id}`, data);
    return new JobDto(res);
  }

  /**
   * Delete a job listing
   */
  static async deleteJob(id: string): Promise<void> {
    await HttpService.delete(`/base/jobs/${id}`);
  }

  /**
   * Publish a job listing (sets state to ACTIVE)
   */
  static async publishJob(id: string): Promise<JobDto> {
    const res = await HttpService.post(`/base/jobs/${id}/publish`);
    return new JobDto(res);
  }
}
