import { formatCurrency, timeAgo, formatDate } from "../utils";

export class JobRoundDto {
  id: string;
  roundIndex: number;
  roundName: string;
  passFormId: string | null;
  failFormId: string | null;

  constructor(data: any = {}) {
    this.id = data.id || '';
    this.roundIndex = data.roundIndex !== undefined ? data.roundIndex : 0;
    this.roundName = data.roundName || '';
    this.passFormId = data.passFormId || null;
    this.failFormId = data.failFormId || null;
  }
}

export class JobDto {
  id: string;
  title: string;
  description: string;
  location: string;
  salaryFrom: number | null;
  salaryTo: number | null;
  unit: string;
  workTime: string;
  status: string;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deadline: string | null;
  applyUrl: string;
  roundCount: number;
  facebookPostId: string;
  applyCount: number;
  yoe: number | null;
  categoryId: string | null;
  rounds: JobRoundDto[];

  constructor(data: any = {}) {
    this.id = data.id || '';
    this.title = data.title || 'Chưa có tiêu đề';
    this.description = data.description || '';
    this.location = data.location || 'Toàn quốc';
    this.salaryFrom = data.salaryFrom !== undefined ? data.salaryFrom : null;
    this.salaryTo = data.salaryTo !== undefined ? data.salaryTo : null;
    this.unit = data.unit || 'VND';
    this.workTime = data.workTime || 'Full-time';
    this.status = data.status || 'INACTIVE';
    this.publishedAt = data.publishedAt || null;
    this.createdAt = data.createdAt || null;
    this.updatedAt = data.updatedAt || null;
    this.deadline = data.deadline || null;
    this.applyUrl = data.applyUrl || '';
    this.roundCount = data.roundCount || 0;
    this.facebookPostId = data.facebookPostId || '';
    this.applyCount = data.applyCount || 0;
    this.yoe = data.yoe !== undefined ? data.yoe : null;
    this.categoryId = data.categoryId || null;
    
    this.rounds = Array.isArray(data.rounds)
      ? data.rounds.map(r => new JobRoundDto(r))
      : [];
  }

  /**
   * Automatically determine the icon representing the job field
   * @returns {string} Material icon name
   */
  get icon(): string {
    const title = this.title.toLowerCase();
    if (title.includes("code") || title.includes("developer") || title.includes("engineer") || title.includes("ai")) {
      return "terminal";
    }
    if (title.includes("design") || title.includes("ui") || title.includes("ux") || title.includes("creative")) {
      return "palette";
    }
    if (title.includes("marketing") || title.includes("seo") || title.includes("sale") || title.includes("social")) {
      return "campaign";
    }
    return "work";
  }

  /**
   * @returns {string}
   */
  get salaryLabel(): string {
    return formatCurrency(this.salaryFrom, this.salaryTo, this.unit);
  }

  /**
   * @returns {string}
   */
  get timeAgoLabel(): string {
    return timeAgo(this.publishedAt || this.createdAt);
  }

  /**
   * @returns {string}
   */
  get createdAtLabel(): string {
    return formatDate(this.createdAt);
  }

  /**
   * @returns {string}
   */
  get updatedAtLabel(): string {
    return this.updatedAt ? formatDate(this.updatedAt) : "--";
  }

  /**
   * @returns {string}
   */
  get deadlineLabel(): string {
    return this.deadline ? formatDate(this.deadline) : "--";
  }

  /**
   * Builds the query string params for detail page navigation
   * @returns {string}
   */
  get detailUrlParams(): string {
    const params = new URLSearchParams();
    if (this.applyUrl) params.set("slug", this.applyUrl);
    if (this.id) params.set("id", this.id);
    return params.toString();
  }
}
