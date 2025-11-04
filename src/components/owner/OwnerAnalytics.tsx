import React, { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { useAuth } from "../../contexts/AuthContext";
import {
  getRevenueAnalytics,
  getTurfPerformanceAnalytics,
  getBookingTrends,
  getCustomerInsights,
  getBusinessSummary,
} from "../../services/analyticsService";
import "./OwnerAnalytics.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const OwnerAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [timePeriod, setTimePeriod] = useState<"week" | "month" | "year">(
    "month"
  );

  const businessSummary = useMemo(() => {
    if (!user?.id) return null;
    return getBusinessSummary(user.id);
  }, [user?.id]);

  const revenueData = useMemo(() => {
    if (!user?.id) return null;
    return getRevenueAnalytics(user.id, timePeriod);
  }, [user?.id, timePeriod]);

  const turfPerformance = useMemo(() => {
    if (!user?.id) return [];
    return getTurfPerformanceAnalytics(user.id);
  }, [user?.id]);

  const bookingTrends = useMemo(() => {
    if (!user?.id) return null;
    return getBookingTrends(user.id);
  }, [user?.id]);

  const customerInsights = useMemo(() => {
    if (!user?.id) return null;
    return getCustomerInsights(user.id);
  }, [user?.id]);

  // Chart configurations
  const revenueChartData = revenueData
    ? {
        labels: revenueData.labels,
        datasets: [
          {
            label: "Revenue (₹)",
            data: revenueData.revenue,
            borderColor: "rgb(29, 78, 216)",
            backgroundColor: "rgba(29, 78, 216, 0.1)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,
          },
        ],
      }
    : null;

  const bookingsChartData = revenueData
    ? {
        labels: revenueData.labels,
        datasets: [
          {
            label: "Bookings",
            data: revenueData.bookings,
            backgroundColor: "rgba(5, 150, 105, 0.8)",
            borderColor: "rgb(5, 150, 105)",
            borderWidth: 1,
          },
        ],
      }
    : null;

  const turfPerformanceChartData = {
    labels: turfPerformance.map((t) => t.turfName.substring(0, 15) + "..."),
    datasets: [
      {
        label: "Revenue (₹)",
        data: turfPerformance.map((t) => t.totalRevenue),
        backgroundColor: [
          "rgba(29, 78, 216, 0.8)",
          "rgba(5, 150, 105, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(239, 68, 68, 0.8)",
          "rgba(139, 92, 246, 0.8)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const peakHoursChartData = customerInsights
    ? {
        labels: customerInsights.peakHours.map((p) => p.hour),
        datasets: [
          {
            label: "Bookings",
            data: customerInsights.peakHours.map((p) => p.bookings),
            backgroundColor: "rgba(245, 158, 11, 0.8)",
            borderColor: "rgb(245, 158, 11)",
            borderWidth: 1,
          },
        ],
      }
    : null;

  const sportsChartData = customerInsights
    ? {
        labels: customerInsights.popularSports.map((s) => s.sport),
        datasets: [
          {
            data: customerInsights.popularSports.map((s) => s.bookings),
            backgroundColor: [
              "rgba(29, 78, 216, 0.8)",
              "rgba(5, 150, 105, 0.8)",
              "rgba(245, 158, 11, 0.8)",
              "rgba(239, 68, 68, 0.8)",
              "rgba(139, 92, 246, 0.8)",
            ],
            borderWidth: 2,
          },
        ],
      }
    : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
      },
    },
  };

  if (!businessSummary || !revenueData || !customerInsights) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      {/* Header */}
      <div className="analytics-header">
        <h1>Business Analytics</h1>
        <p>Comprehensive insights into your turf business performance</p>
      </div>

      {/* Key Metrics */}
      <div className="key-metrics">
        <div className="metric-card revenue">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <div className="metric-value">
              ₹{businessSummary.thisMonthRevenue.toLocaleString()}
            </div>
            <div className="metric-label">This Month Revenue</div>
            <div
              className={`metric-change ${
                businessSummary.revenueGrowth >= 0 ? "positive" : "negative"
              }`}
            >
              {businessSummary.revenueGrowth >= 0 ? "↗" : "↘"}{" "}
              {Math.abs(businessSummary.revenueGrowth).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="metric-card bookings">
          <div className="metric-icon">📅</div>
          <div className="metric-content">
            <div className="metric-value">
              {businessSummary.thisMonthBookings}
            </div>
            <div className="metric-label">This Month Bookings</div>
            <div
              className={`metric-change ${
                businessSummary.bookingGrowth >= 0 ? "positive" : "negative"
              }`}
            >
              {businessSummary.bookingGrowth >= 0 ? "↗" : "↘"}{" "}
              {Math.abs(businessSummary.bookingGrowth).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="metric-card customers">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <div className="metric-value">
              {customerInsights.repeatCustomers}
            </div>
            <div className="metric-label">Repeat Customers</div>
            <div className="metric-change positive">Growing customer base</div>
          </div>
        </div>

        <div className="metric-card average">
          <div className="metric-icon">💳</div>
          <div className="metric-content">
            <div className="metric-value">
              ₹{Math.round(customerInsights.averageBookingValue)}
            </div>
            <div className="metric-label">Avg. Booking Value</div>
            <div className="metric-change neutral">Per booking average</div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <h2>Revenue Trends</h2>
          <div className="time-period-selector">
            {(["week", "month", "year"] as const).map((period) => (
              <button
                key={period}
                className={`period-btn ${
                  timePeriod === period ? "active" : ""
                }`}
                onClick={() => setTimePeriod(period)}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="chart-container">
          {revenueChartData && (
            <Line data={revenueChartData} options={chartOptions} />
          )}
        </div>
      </div>

      <div className="charts-grid">
        {/* Bookings Chart */}
        <div className="chart-section">
          <div className="chart-header">
            <h2>Booking Volume</h2>
          </div>
          <div className="chart-container">
            {bookingsChartData && (
              <Bar data={bookingsChartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Peak Hours Chart */}
        <div className="chart-section">
          <div className="chart-header">
            <h2>Peak Hours</h2>
          </div>
          <div className="chart-container">
            {peakHoursChartData && (
              <Bar data={peakHoursChartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Popular Sports */}
        <div className="chart-section">
          <div className="chart-header">
            <h2>Popular Sports</h2>
          </div>
          <div className="chart-container">
            {sportsChartData && (
              <Doughnut data={sportsChartData} options={doughnutOptions} />
            )}
          </div>
        </div>

        {/* Turf Performance */}
        <div className="chart-section">
          <div className="chart-header">
            <h2>Turf Performance</h2>
          </div>
          <div className="chart-container">
            <Bar data={turfPerformanceChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Performance Table */}
      <div className="performance-section">
        <h2>Turf Performance Details</h2>
        <div className="performance-table">
          <table>
            <thead>
              <tr>
                <th>Turf Name</th>
                <th>Total Bookings</th>
                <th>Revenue</th>
                <th>Occupancy Rate</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {turfPerformance.map((turf) => (
                <tr key={turf.turfId}>
                  <td className="turf-name">{turf.turfName}</td>
                  <td>{turf.totalBookings}</td>
                  <td>₹{turf.totalRevenue.toLocaleString()}</td>
                  <td>
                    <div className="occupancy-bar">
                      <div
                        className="occupancy-fill"
                        style={{ width: `${turf.occupancyRate}%` }}
                      ></div>
                      <span>{turf.occupancyRate.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td>
                    <div className="rating-display">
                      <span className="stars">
                        {"★".repeat(Math.floor(turf.averageRating))}
                      </span>
                      <span>{turf.averageRating.toFixed(1)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights Summary */}
      <div className="insights-section">
        <h2>Business Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <h3>📈 Growth Trends</h3>
            <p>
              {businessSummary.revenueGrowth >= 0
                ? "Revenue is growing"
                : "Revenue needs attention"}{" "}
              with {Math.abs(businessSummary.revenueGrowth).toFixed(1)}% change
              this month.
            </p>
          </div>

          <div className="insight-card">
            <h3>⏰ Peak Performance</h3>
            <p>
              Most bookings occur at {customerInsights.peakHours[0]?.hour} with{" "}
              {customerInsights.peakHours[0]?.bookings} bookings. Optimize
              pricing for peak hours.
            </p>
          </div>

          <div className="insight-card">
            <h3>🏆 Top Sport</h3>
            <p>
              {customerInsights.popularSports[0]?.sport} is your most popular
              sport with {customerInsights.popularSports[0]?.bookings} bookings.
              Consider expanding facilities.
            </p>
          </div>

          <div className="insight-card">
            <h3>👥 Customer Loyalty</h3>
            <p>
              {customerInsights.repeatCustomers} customers have made multiple
              bookings. Focus on retention to grow this number.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerAnalytics;
