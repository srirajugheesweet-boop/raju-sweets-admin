import React from 'react';
import { 
  ShoppingBag, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Download
} from 'lucide-react';
import '../css/Dashboard.css';

const Dashboard = () => {
  return (
    <div className="db-container">
      <div className="db-header">
        <div className="db-title-section">
          <h1>Dashboard</h1>
          <p className="db-breadcrumb">Overview &gt; Dashboard</p>
        </div>
        <div className="db-header-actions">
          <button className="om-secondary-btn">
            <Download size={16} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div className="db-stats-grid">
        <div className="db-stat-card">
          <div className="db-stat-header">
            <span className="db-stat-label">Total Orders</span>
            <div className="db-trend db-trend-up">
              <ArrowUpRight size={14} />
              <span>12%</span>
            </div>
          </div>
          <div className="db-stat-value">1,284</div>
          <div className="db-stat-footer">
            <ShoppingBag size={14} color="#64748b" />
            <span>vs last month</span>
          </div>
        </div>

        <div className="db-stat-card">
          <div className="db-stat-header">
            <span className="db-stat-label">Total Revenue</span>
            <div className="db-trend db-trend-up">
              <ArrowUpRight size={14} />
              <span>8.5%</span>
            </div>
          </div>
          <div className="db-stat-value">₹8,45,200</div>
          <div className="db-stat-footer">
            <TrendingUp size={14} color="#64748b" />
            <span>vs last month</span>
          </div>
        </div>

        <div className="db-stat-card">
          <div className="db-stat-header">
            <span className="db-stat-label">Total Customers</span>
            <div className="db-trend db-trend-up">
              <ArrowUpRight size={14} />
              <span>5%</span>
            </div>
          </div>
          <div className="db-stat-value">3,120</div>
          <div className="db-stat-footer">
            <Users size={14} color="#64748b" />
            <span>vs last month</span>
          </div>
        </div>

        <div className="db-stat-card">
          <div className="db-stat-header">
            <span className="db-stat-label">Pending Orders</span>
            <div className="db-trend db-trend-down">
              <ArrowDownRight size={14} />
              <span>2%</span>
            </div>
          </div>
          <div className="db-stat-value">45</div>
          <div className="db-stat-footer">
            <AlertCircle size={14} color="#64748b" />
            <span>vs yesterday</span>
          </div>
        </div>
      </div>

      <div className="db-charts-grid">
        <div className="db-chart-card">
          <div className="db-card-header">
            <h3 className="db-card-title">Recent Sales Overview</h3>
          </div>
          <div className="db-chart-placeholder">
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Detailed analytics and growth charts will appear here.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

