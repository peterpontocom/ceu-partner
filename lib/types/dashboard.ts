export interface CurrentTotalMetric {
	current: number;
	total: number;
}

export interface ConversionRate {
	percentage: number;
	trend: number;
}

export interface EstimatedRevenue {
	current: number;
	formatted: string;
	trend: number;
	trendText: string;
}

export interface ProductsSummary {
	total: number;
}

export interface PerformanceScore {
	percentage: number;
	label: string;
}

export interface Summary {
	cards_sold: CurrentTotalMetric;
	active_users: CurrentTotalMetric;
	conversion_rate: ConversionRate;
	estimated_revenue: EstimatedRevenue;
	products: ProductsSummary;
	overall_performance_score: PerformanceScore;
}

export interface DashboardResponse {
	summary: Summary;
}
