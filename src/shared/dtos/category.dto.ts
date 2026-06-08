export class CategoryDto {
  id: string;
  name: string;
  active: boolean;

  constructor(data: any = {}) {
    this.id = data.id || '';
    this.name = data.name || 'Chưa phân loại';
    this.active = data.active !== undefined ? data.active : true;
  }
}