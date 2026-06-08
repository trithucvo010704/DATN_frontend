export class UserDto {
  id: string;
  email: string;
  companyName: string;
  avatarUrl: string;
  businessId: string | null;

  constructor(data: any = {}) {
    this.id = data.id || '';
    this.email = data.email || '';
    this.companyName = data.companyName || 'Doanh nghiệp Demo';
    this.avatarUrl = data.avatarUrl || '';
    this.businessId = data.businessId || null;
  }
}