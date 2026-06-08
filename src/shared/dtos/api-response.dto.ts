export class ApiResponseDto<T = any> {
  status: number;
  message: string;
  payload: T | null;
  errors: Record<string, string> | null;

  constructor(json: any = {}) {
    this.status = json.status !== undefined ? json.status : 0;
    this.message = json.message || '';
    this.payload = json.payload !== undefined ? json.payload : null;
    this.errors = json.errors || null;
  }

  get isSuccess(): boolean {
    return this.status === 1;
  }
}

export class PaginationDto<T> {
  currentPage: number;
  lastPage: number;
  total: number;
  data: T[];

  constructor(payload: any = {}, mapFn: (item: any) => T = (item) => item) {
    if (payload && typeof payload === 'object') {
      this.currentPage = payload.current_page || 1;
      this.lastPage = payload.last_page || 1;
      this.total = payload.total || 0;
      
      const rawData = Array.isArray(payload.data)
        ? payload.data
        : (Array.isArray(payload.content) ? payload.content : (Array.isArray(payload) ? payload : []));
        
      this.data = rawData.map(mapFn);
    } else {
      this.currentPage = 1;
      this.lastPage = 1;
      this.total = 0;
      this.data = [];
    }
  }
}
