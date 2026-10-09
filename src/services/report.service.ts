export interface OccupancyReport {
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
  totalRevenueLKR: number;
}

export class ReportService {
  async getOccupancyReport(startDate: Date, endDate: Date): Promise<OccupancyReport> {
    throw new Error("Method not implemented.");
  }

  async getRevenueReport(startDate: Date, endDate: Date) {
    throw new Error("Method not implemented.");
  }
}
