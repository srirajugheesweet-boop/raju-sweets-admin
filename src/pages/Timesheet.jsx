import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  User,
  Clock,
  IndianRupee,
  AlertCircle,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Timesheet.css';

const Timesheet = () => {
  const { authFetch } = useAuth();
  const [activeTab, setActiveTab] = useState('attendance');
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({}); // { employeeId: status }
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [reportData, setReportData] = useState([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeMonthlyAttendance, setEmployeeMonthlyAttendance] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empRes, attRes] = await Promise.all([
        authFetch('/collection/employees'),
        authFetch(`/collection/attendance`)
      ]);

      if (empRes.ok) {
        const empData = await empRes.json();
        setEmployees(empData || []);
      }

      if (attRes.ok) {
        const attData = await attRes.json();
        // Filter for selected date
        const todayAtt = attData.filter(a => a.date === selectedDate);
        const attMap = {};
        todayAtt.forEach(a => {
          attMap[a.employeeId] = a.status;
        });
        setAttendance(attMap);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [empRes, attRes] = await Promise.all([
        authFetch('/collection/employees'),
        authFetch(`/collection/attendance`)
      ]);

      if (empRes.ok && attRes.ok) {
        const emps = await empRes.json();
        const atts = await attRes.json();

        const reports = emps.map(emp => {
          const monthAtt = atts.filter(a => a.employeeId === emp.id && a.date.startsWith(selectedMonth));
          const absentDays = monthAtt.filter(a => a.status === 'absent').length;
          const availableLeaves = parseInt(emp.leaves) || 0;
          const lopDays = Math.max(0, absentDays - availableLeaves);
          
          const salary = parseFloat(emp.salary) || 0;
          const perDay = salary / 26;
          const lop = lopDays * perDay;
          const netSalary = salary - lop;

          return {
            ...emp,
            presentDays: monthAtt.filter(a => a.status === 'present').length,
            absentDays,
            lop,
            netSalary
          };
        });
        setReportData(reports);
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchData();
    } else {
      fetchReports();
    }
  }, [activeTab, selectedDate, selectedMonth]);

  const handleMarkAttendance = async (employeeId, status) => {
    try {
      const existingAtt = await authFetch(`/collection/attendance`);
      const attData = await existingAtt.json();
      const existingDoc = attData.find(a => a.employeeId === employeeId && a.date === selectedDate);

      const payload = {
        employeeId,
        date: selectedDate,
        status,
        updatedAt: new Date().toISOString()
      };

      if (existingDoc) {
        await authFetch(`/collection/attendance/${existingDoc.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      } else {
        await authFetch(`/collection/attendance`, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }

      setAttendance({ ...attendance, [employeeId]: status });
    } catch (err) {
      console.error('Error marking attendance:', err);
    }
  };

  const viewEmployeeDetails = async (emp) => {
    setSelectedEmployee(emp);
    try {
      const res = await authFetch(`/collection/attendance`);
      if (res.ok) {
        const data = await res.json();
        const monthAtt = data.filter(a => a.employeeId === emp.id && a.date.startsWith(selectedMonth));
        setEmployeeMonthlyAttendance(monthAtt);
        setShowDetailsModal(true);
      }
    } catch (err) {
      console.error('Error fetching employee details:', err);
    }
  };

  return (
    <div className="ts-container">
      <div className="ts-header">
        <div className="ts-title-section">
          <h1>Timesheet</h1>
          <p className="ts-breadcrumb">Human Resources &gt; Timesheet</p>
        </div>
      </div>

      <div className="ts-tabs">
        <button 
          className={`ts-tab ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          Daily Attendance
        </button>
        <button 
          className={`ts-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          Monthly Reports
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <>
          <div className="ts-date-picker">
            <Calendar size={18} color="#64748b" />
            <input 
              type="date" 
              className="ts-input" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ border: 'none', fontWeight: '600' }}
            />
          </div>

          <div className="ts-card">
            <table className="ts-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Unit</th>
                  <th>Mark Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading employees...</td></tr>
                ) : employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ fontWeight: '600' }}>{emp.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.mobile}</div>
                    </td>
                    <td>{emp.unitName}</td>
                    <td>
                      <div className="ts-attendance-actions">
                        <button 
                          className={`ts-btn ts-btn-present ${attendance[emp.id] === 'present' ? 'active' : ''}`}
                          onClick={() => handleMarkAttendance(emp.id, 'present')}
                        >
                          Present
                        </button>
                        <button 
                          className={`ts-btn ts-btn-absent ${attendance[emp.id] === 'absent' ? 'active' : ''}`}
                          onClick={() => handleMarkAttendance(emp.id, 'absent')}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                    <td>
                      {attendance[emp.id] ? (
                        <span className={`em-badge ${attendance[emp.id] === 'present' ? 'em-badge-active' : 'danger'}`} 
                          style={{ background: attendance[emp.id] === 'present' ? '#dcfce7' : '#fee2e2', color: attendance[emp.id] === 'present' ? '#166534' : '#991b1b' }}>
                          {attendance[emp.id].toUpperCase()}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Not Marked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="ts-date-picker">
            <Calendar size={18} color="#64748b" />
            <input 
              type="month" 
              className="ts-input" 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ border: 'none', fontWeight: '600' }}
            />
            <button className="om-secondary-btn" style={{ marginLeft: 'auto' }}>
              <Download size={16} />
              <span>Export Report</span>
            </button>
          </div>

          <div className="ts-card">
            <table className="ts-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Salary</th>
                  <th>Leaves</th>
                  <th>Absents</th>
                  <th>Loss of Pay</th>
                  <th>Net Credit</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Calculating reports...</td></tr>
                ) : reportData.map(data => (
                  <tr key={data.id}>
                    <td>
                      <div style={{ fontWeight: '600' }}>{data.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{data.unitName}</div>
                    </td>
                    <td>₹{data.salary?.toLocaleString()}</td>
                    <td>
                      <span className="em-badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                        {data.leaves} Days
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ color: data.absentDays > 0 ? '#ef4444' : '#10b981', fontWeight: '700' }}>
                          {data.absentDays} Days
                        </span>
                        {data.absentDays > data.leaves && (
                          <span style={{ fontSize: '0.7rem', color: '#991b1b', fontWeight: '600' }}>
                            ({data.absentDays - data.leaves} LOP Days)
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {data.lop > 0 ? (
                        <span className="ts-lop-badge">
                          - ₹{data.lop.toFixed(2)}
                        </span>
                      ) : '₹0'}
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: '#0f172a' }}>
                        ₹{data.netSalary.toFixed(2)}
                      </div>
                    </td>
                    <td>
                      <button className="ts-action-btn" onClick={() => viewEmployeeDetails(data)}>
                        <Clock size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showDetailsModal && selectedEmployee && (
        <div className="ts-modal-overlay">
          <div className="ts-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{selectedEmployee.name}'s Attendance</h2>
                <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Records for {selectedMonth}</p>
              </div>
              <button className="ts-action-btn" onClick={() => setShowDetailsModal(false)}><X size={24} /></button>
            </div>

            <div className="ts-report-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div className="ts-stat-card">
                <span className="ts-stat-label">Total Salary</span>
                <span className="ts-stat-value">₹{selectedEmployee.salary?.toLocaleString()}</span>
              </div>
              <div className="ts-stat-card">
                <span className="ts-stat-label">Leave Usage</span>
                <span className="ts-stat-value" style={{ fontSize: '1.25rem' }}>
                  {selectedEmployee.absentDays} / {selectedEmployee.leaves}
                  <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '4px' }}>Absents</span>
                </span>
              </div>
              <div className="ts-stat-card">
                <span className="ts-stat-label">Loss of Pay</span>
                <span className="ts-stat-value" style={{ color: '#ef4444' }}>₹{selectedEmployee.lop.toFixed(2)}</span>
              </div>
              <div className="ts-stat-card">
                <span className="ts-stat-label">Net Credit</span>
                <span className="ts-stat-value" style={{ color: '#10b981' }}>₹{selectedEmployee.netSalary.toFixed(2)}</span>
              </div>
            </div>

            <div className="ts-calendar-grid">
              {Array.from({ length: 31 }, (_, i) => {
                const day = i + 1;
                const dateStr = `${selectedMonth}-${day.toString().padStart(2, '0')}`;
                const att = employeeMonthlyAttendance.find(a => a.date === dateStr);
                return (
                  <div key={day} className={`ts-day-cell ${att ? (att.status === 'present' ? 'ts-day-present' : 'ts-day-absent') : ''}`}>
                    <span style={{ fontWeight: '700' }}>{day}</span>
                    <span style={{ fontSize: '0.6rem' }}>{att ? att.status.toUpperCase() : '-'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timesheet;
