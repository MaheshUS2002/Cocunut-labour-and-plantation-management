import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import monkeyCoconutLogo from "../assets/monkey-coconut-logo.jpeg";

function AdminDashboard() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [labours, setLabours] = useState([]);
  const [loadingLabours, setLoadingLabours] = useState(false);
  const [labourError, setLabourError] = useState("");
  const [workForm, setWorkForm] = useState({ email: "", work_type: "Tree Climber", work_date: new Date().toISOString().slice(0, 10), location: "" });
  const [salaryForm, setSalaryForm] = useState({ email: "", amount: "", payment_date: new Date().toISOString().slice(0, 10), status: "Today Salary", note: "" });
  const [labourAccountForm, setLabourAccountForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [labourAccountMessage, setLabourAccountMessage] = useState("");
  const [editingLabour, setEditingLabour] = useState(null);
  const [adminMessage, setAdminMessage] = useState("");
  const [farms, setFarms] = useState([]);
  const [loadingFarms, setLoadingFarms] = useState(false);
  const [farmError, setFarmError] = useState("");
  const [editingFarm, setEditingFarm] = useState(null);
  const [farmForm, setFarmForm] = useState({
    farm_name: "",
    owner_name: "",
    place: "",
    advance_amount: "",
    advance_date: new Date().toISOString().slice(0, 10),
    farm_picture: ""
  });
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendancePage, setAttendancePage] = useState(1);
  const [selectedAttendanceLabour, setSelectedAttendanceLabour] = useState("All Labours");
  const attendancePageSize = 10;
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [paymentPage, setPaymentPage] = useState(1);
  const [selectedLabourName, setSelectedLabourName] = useState("All Labours");
  const paymentPageSize = 10;
  const [reports, setReports] = useState(null);
  const [recordError, setRecordError] = useState("");
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [advanceRecords, setAdvanceRecords] = useState([]);
  const [advanceForm, setAdvanceForm] = useState({
    email: "",
    amount: "",
    advance_date: new Date().toISOString().slice(0, 10),
    advance_time: new Date().toTimeString().slice(0, 5),
    note: ""
  });
  const name = localStorage.getItem("admin_name") || "Admin";

  useEffect(() => {
    if (activeSection === "Labour Advance") {
      const loadAdvances = async () => {
        setLoadingRecords(true);
        setRecordError("");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/admin/advances");
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || "Unable to load labour advances");
          setAdvanceRecords(data);
        } catch (error) {
          setRecordError(error.message);
        } finally {
          setLoadingRecords(false);
        }
      };
      loadAdvances();
    }

    if (activeSection === "Dashboard") {
      const loadDashboardRecords = async () => {
        setDashboardLoading(true);
        try {
          const [labourResponse, farmResponse, attendanceResponse, paymentResponse, reportResponse] =
            await Promise.all([
              fetch("http://127.0.0.1:8000/api/admin/labours"),
              fetch("http://127.0.0.1:8000/api/admin/farms"),
              fetch("http://127.0.0.1:8000/api/admin/attendance"),
              fetch("http://127.0.0.1:8000/api/admin/payments"),
              fetch("http://127.0.0.1:8000/api/admin/reports")
            ]);
          const [labourData, farmData, attendanceData, paymentData, reportData] =
            await Promise.all([
              labourResponse.json(),
              farmResponse.json(),
              attendanceResponse.json(),
              paymentResponse.json(),
              reportResponse.json()
            ]);
          setLabours(Array.isArray(labourData) ? labourData : []);
          setFarms(Array.isArray(farmData) ? farmData : []);
          setAttendanceRecords(Array.isArray(attendanceData) ? attendanceData : []);
          setPaymentRecords(Array.isArray(paymentData) ? paymentData : []);
          setReports(reportData);
        } catch {
          setRecordError("Unable to load dashboard charts");
        } finally {
          setDashboardLoading(false);
        }
      };
      loadDashboardRecords();
    }

    if (["Attendance", "Payments", "Reports"].includes(activeSection)) {
      const loadAdminRecords = async () => {
        setLoadingRecords(true);
        setRecordError("");
        const endpoint = activeSection === "Attendance"
          ? "attendance"
          : activeSection === "Payments"
            ? "payments"
            : "reports";
        try {
          const response = await fetch(`http://127.0.0.1:8000/api/admin/${endpoint}`);
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || `Unable to load ${activeSection.toLowerCase()}`);
          if (activeSection === "Attendance") setAttendanceRecords(data);
          if (activeSection === "Payments") setPaymentRecords(data);
          if (activeSection === "Reports") setReports(data);
        } catch (error) {
          setRecordError(error.message);
        } finally {
          setLoadingRecords(false);
        }
      };
      loadAdminRecords();
    }

    if (activeSection === "Farms") {
      const loadFarms = async () => {
        setLoadingFarms(true);
        setFarmError("");
        try {
          const response = await fetch("http://127.0.0.1:8000/api/admin/farms");
          const data = await response.json();
          if (!response.ok) throw new Error(data.detail || "Unable to load farms");
          setFarms(data);
        } catch (error) {
          setFarmError(error.message);
        } finally {
          setLoadingFarms(false);
        }
      };
      loadFarms();
    }

    if (!["Labours", "Labour Advance"].includes(activeSection)) return;

    const loadLabours = async () => {
      setLoadingLabours(true);
      setLabourError("");
      try {
        const response = await fetch("http://127.0.0.1:8000/api/admin/labours");
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Unable to load labours");
        setLabours(data);
      } catch (error) {
        setLabourError(error.message);
      } finally {
        setLoadingLabours(false);
      }
    };

    loadLabours();
  }, [activeSection]);

  const assignWork = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to assign work");
      setAdminMessage("Work assigned successfully.");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const addSalary = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/salary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...salaryForm, amount: Number(salaryForm.amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add salary");
      setAdminMessage("Salary added successfully.");
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const createLabourAccount = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setLabourAccountMessage("");
    try {
      const generatedName = labourAccountForm.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.+|\.+$/g, "");
      const generatedPhone = labourAccountForm.phone.replace(/\D/g, "");
      const accountData = {
        ...labourAccountForm,
        email: `${generatedName || "labour"}.${generatedPhone || "worker"}@plantation.local`
      };
      const response = await fetch("http://127.0.0.1:8000/api/admin/labours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(accountData)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to create labour account");
      setLabourAccountMessage("Labour account created successfully.");
      setLabourAccountForm({ name: "", email: "", phone: "", password: "" });
      const laboursResponse = await fetch("http://127.0.0.1:8000/api/admin/labours");
      const laboursData = await laboursResponse.json();
      if (laboursResponse.ok) setLabours(laboursData);
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const editLabour = async (event) => {
    event.preventDefault();
    setLabourAccountMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/labours/${editingLabour.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingLabour.name,
          phone: editingLabour.phone,
          password: editingLabour.password
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to edit labour");
      setLabourAccountMessage("Labour account updated successfully.");
      setEditingLabour(null);
      const laboursResponse = await fetch("http://127.0.0.1:8000/api/admin/labours");
      const laboursData = await laboursResponse.json();
      if (laboursResponse.ok) setLabours(laboursData);
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const deleteLabour = async (labour) => {
    if (!window.confirm(`Delete ${labour.name}?`)) return;
    setLabourAccountMessage("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/labours/${labour.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete labour");
      setLabourAccountMessage("Labour account deleted successfully.");
      setLabours((current) => current.filter((item) => item.id !== labour.id));
    } catch (error) {
      setLabourAccountMessage(error.message);
    }
  };

  const addAdvance = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/advances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...advanceForm, amount: Number(advanceForm.amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add labour advance");
      setAdminMessage("Labour advance added successfully.");
      setAdvanceForm({
        email: "",
        amount: "",
        advance_date: new Date().toISOString().slice(0, 10),
        advance_time: new Date().toTimeString().slice(0, 5),
        note: ""
      });
      const advancesResponse = await fetch("http://127.0.0.1:8000/api/admin/advances");
      const advancesData = await advancesResponse.json();
      if (advancesResponse.ok) setAdvanceRecords(advancesData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const selectFarmPicture = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFarmForm((current) => ({ ...current, farm_picture: reader.result }));
    reader.readAsDataURL(file);
  };

  const selectEditingFarmPicture = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEditingFarm((current) => ({ ...current, farm_picture: reader.result }));
    reader.readAsDataURL(file);
  };

  const addFarm = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/api/admin/farms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...farmForm, advance_amount: Number(farmForm.advance_amount) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to add farm");
      setAdminMessage("Farm added successfully.");
      setFarmForm({
        farm_name: "",
        owner_name: "",
        place: "",
        advance_amount: "",
        advance_date: new Date().toISOString().slice(0, 10),
        farm_picture: ""
      });
      const farmsResponse = await fetch("http://127.0.0.1:8000/api/admin/farms");
      const farmsData = await farmsResponse.json();
      if (farmsResponse.ok) setFarms(farmsData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const editFarm = async (event) => {
    event.preventDefault();
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/farms/${editingFarm.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingFarm,
          advance_amount: Number(editingFarm.advance_amount)
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to edit farm");
      setAdminMessage("Farm updated successfully.");
      setEditingFarm(null);
      const farmsResponse = await fetch("http://127.0.0.1:8000/api/admin/farms");
      const farmsData = await farmsResponse.json();
      if (farmsResponse.ok) setFarms(farmsData);
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const deleteFarm = async (farm) => {
    if (!window.confirm(`Delete ${farm.farm_name}?`)) return;
    setAdminMessage("");
    setFarmError("");
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/admin/farms/${farm.id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Unable to delete farm");
      setAdminMessage("Farm deleted successfully.");
      setFarms((current) => current.filter((item) => item.id !== farm.id));
    } catch (error) {
      setAdminMessage(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    navigate("/admin-login");
  };

  const attendanceByWork = ["Tree Climber", "Coconut Loader"].map((workType) => ({
    name: workType,
    count: attendanceRecords.filter((record) => record.work_type === workType).length
  }));
  const maxAttendanceCount = Math.max(...attendanceByWork.map((item) => item.count), 1);
  const attendanceLabourNames = [...new Set(attendanceRecords.map((record) => record.labour_name || record.labour_email).filter(Boolean))]
    .sort((nameA, nameB) => nameA.localeCompare(nameB));
  const filteredAttendanceRecords = selectedAttendanceLabour === "All Labours"
    ? attendanceRecords
    : attendanceRecords.filter((record) => (record.labour_name || record.labour_email) === selectedAttendanceLabour);
  const attendanceTotalPages = Math.max(1, Math.ceil(filteredAttendanceRecords.length / attendancePageSize));
  const paginatedAttendanceRecords = filteredAttendanceRecords.slice(
    (attendancePage - 1) * attendancePageSize,
    attendancePage * attendancePageSize
  );
  const paidCount = paymentRecords.filter((record) => record.status === "Paid" || record.status === "Paid Salary").length;
  const pendingCount = paymentRecords.filter((record) => record.status === "Pending" || record.status === "Expense").length;
  const totalPaymentRecords = paidCount + pendingCount;
  const paidPercent = totalPaymentRecords ? (paidCount / totalPaymentRecords) * 100 : 0;
  const paymentPieBackground = totalPaymentRecords
    ? `conic-gradient(#198348 0% ${paidPercent}%, #e6a23c ${paidPercent}% 100%)`
    : "conic-gradient(#dfe8df 0% 100%)";
  const paymentTotalsByDate = paymentRecords.reduce((totals, record) => {
    const date = record.payment_date || "Unknown";
    totals[date] = (totals[date] || 0) + Number(record.amount || 0);
    return totals;
  }, {});
  const paymentTrend = Object.entries(paymentTotalsByDate)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-7);
  const maxPaymentAmount = Math.max(...paymentTrend.map(([, amount]) => amount), 1);
  const paymentTotalPages = Math.max(1, Math.ceil(paymentRecords.length / paymentPageSize));
  const paginatedPaymentRecords = paymentRecords.slice(
    (paymentPage - 1) * paymentPageSize,
    paymentPage * paymentPageSize
  );
  const paymentsByLabour = paymentRecords.reduce((totals, record) => {
    const name = record.labour_name || record.labour_email || "Unknown Labour";
    const amount = Number(record.amount || 0);
    const isTakenMoney = record.status === "Taken The Money" || record.status === "Taking Money";
    totals[name] = (totals[name] || 0) + (isTakenMoney ? -amount : amount);
    return totals;
  }, {});
  const labourPaymentEntries = Object.entries(paymentsByLabour);
  const filteredLabourPaymentEntries = selectedLabourName === "All Labours"
    ? labourPaymentEntries
    : labourPaymentEntries.filter(([labourName]) => labourName === selectedLabourName);
  const totalLabourPayments = filteredLabourPaymentEntries.reduce((total, [, balance]) => total + balance, 0);
  const labourPieColours = ["#198348", "#e6a23c", "#4f87d8", "#8a63d2", "#d85c70", "#20a4a8"];
  let labourPieOffset = 0;
  const labourPieTotal = filteredLabourPaymentEntries.reduce((total, [, balance]) => total + Math.abs(balance), 0);
  const labourPieBackground = labourPieTotal
    ? `conic-gradient(${filteredLabourPaymentEntries.map(([, balance], index) => {
      const start = labourPieOffset;
      labourPieOffset += (Math.abs(balance) / labourPieTotal) * 100;
      return `${labourPieColours[index % labourPieColours.length]} ${start}% ${labourPieOffset}%`;
    }).join(", ")})`
    : "conic-gradient(#dfe8df 0% 100%)";

  useEffect(() => {
    if (paymentPage > paymentTotalPages) {
      setPaymentPage(paymentTotalPages);
    }
  }, [paymentPage, paymentTotalPages]);

  useEffect(() => {
    if (attendancePage > attendanceTotalPages) {
      setAttendancePage(attendanceTotalPages);
    }
  }, [attendancePage, attendanceTotalPages]);

  useEffect(() => {
    if (
      selectedLabourName !== "All Labours"
      && !labourPaymentEntries.some(([labourName]) => labourName === selectedLabourName)
    ) {
      setSelectedLabourName("All Labours");
    }
  }, [labourPaymentEntries, selectedLabourName]);

  useEffect(() => {
    setPaymentPage(1);
  }, [activeSection]);

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <div className="dashboard-brand">
          <button
            type="button"
            className="hamburger-button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <h2 className="dashboard-brand-title">
            <img src={monkeyCoconutLogo} alt="Monkey Coconut Traders" />
            <span>Monkey Cocunut Traders</span>
          </h2>
        </div>
        <div className="dashboard-actions">
          <button type="button" className="dashboard-back" onClick={() => navigate(-1)}>← Back</button>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      </nav>

      <aside className={`dashboard-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h3>Admin Menu</h3>
          <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        </div>
        <ul>
          {["Dashboard", "Labours", "Farms", "Vehicle", "Payments", "Labour Advance", "Reports"].map((section) => (
            <li
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => {
                setActiveSection(section);
                setMenuOpen(false);
              }}
            >
              {section}
            </li>
          ))}
        </ul>
      </aside>
      {menuOpen && <button type="button" className="sidebar-overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)}></button>}

      <main className="dashboard-content">
        {activeSection === "Dashboard" ? (
          <>
            <h1>Welcome, {name}</h1>
            <p>Manage your plantation operations.</p>
            <div className="dashboard-cards">
              <section><strong>Labours</strong><p>Manage labour profiles</p></section>
              <section><strong>Farms</strong><p>View plantation records</p></section>
              <section><strong>Payments</strong><p>Manage salary records</p></section>
            </div>
            {dashboardLoading && <p className="table-status">Loading dashboard charts...</p>}
            <div className="admin-dashboard-charts">
              <section className="admin-chart-card">
                <div className="chart-card-heading">
                  <h3>Payment Status</h3>
                  <span>{totalPaymentRecords} payments</span>
                </div>
                <div className="admin-pie-content">
                  <div
                    className="admin-pie-chart"
                    style={{ background: paymentPieBackground }}
                    role="img"
                    aria-label={`Paid ${paidCount}, Pending ${pendingCount}`}
                  >
                    <div className="admin-pie-center">
                      <strong>{totalPaymentRecords}</strong>
                      <span>Payments</span>
                    </div>
                  </div>
                  <div className="admin-pie-legend">
                    <p><span className="admin-legend-dot paid"></span><strong>Paid</strong><b>{paidCount}</b></p>
                    <p><span className="admin-legend-dot pending"></span><strong>Pending</strong><b>{pendingCount}</b></p>
                  </div>
                </div>
              </section>
            </div>
          </>
        ) : activeSection === "Labours" ? (
          <>
            <h1>Labours Profiles </h1>
            <p>Registered labour credentials and profile details.</p>
            <form className="labour-account-form" onSubmit={createLabourAccount}>
              <h3>Create Labour Login</h3>
              <input
                type="text"
                placeholder="Full Name"
                value={labourAccountForm.name}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, name: event.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={labourAccountForm.phone}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, phone: event.target.value })}
                required
              />
              <input
                type="password"
                placeholder="Create Password"
                value={labourAccountForm.password}
                onChange={(event) => setLabourAccountForm({ ...labourAccountForm, password: event.target.value })}
                minLength={8}
                required
              />
              <button type="submit">Create Account</button>
            </form>
            {labourAccountMessage && (
              <p className={labourAccountMessage.toLowerCase().includes("unable") || labourAccountMessage.toLowerCase().includes("required") ? "error-message" : "success-message"}>
                {labourAccountMessage}
              </p>
            )}
            <div className="admin-labour-actions">
              <form className="admin-action-card" onSubmit={assignWork}>
                <h3>Assign Work</h3>
                <select value={workForm.email} onChange={(event) => setWorkForm({ ...workForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
                <select value={workForm.work_type} onChange={(event) => setWorkForm({ ...workForm, work_type: event.target.value })}>
                  <option>Tree Climber</option>
                  <option>Coconut Loader</option>
                </select>
                <input type="date" value={workForm.work_date} onChange={(event) => setWorkForm({ ...workForm, work_date: event.target.value })} required />
                <input type="text" placeholder="Work location" value={workForm.location} onChange={(event) => setWorkForm({ ...workForm, location: event.target.value })} />
                <button type="submit">Assign Work</button>
              </form>
              <form className="admin-action-card salary-action-card" onSubmit={addSalary}>
                <h3>Add Amount</h3>
                <select value={salaryForm.email} onChange={(event) => setSalaryForm({ ...salaryForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
                <label className="salary-amount-field">
                  <span>Amount</span>
                  <input type="number" min="0" step="0.01" value={salaryForm.amount} onChange={(event) => setSalaryForm({ ...salaryForm, amount: event.target.value })} required />
                </label>
                <input type="date" value={salaryForm.payment_date} onChange={(event) => setSalaryForm({ ...salaryForm, payment_date: event.target.value })} required />
                <select value={salaryForm.status} onChange={(event) => setSalaryForm({ ...salaryForm, status: event.target.value })}>
                  <option value="Today Salary">Today Salary (+)</option>
                  <option value="Taken The Money">Taken The Money (-)</option>
                </select>
                <input type="text" placeholder="Note" value={salaryForm.note} onChange={(event) => setSalaryForm({ ...salaryForm, note: event.target.value })} />
                <button type="submit">Add Amount</button>
              </form>
            </div>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {loadingLabours && <p className="table-status">Loading labours...</p>}
            {labourError && <p className="error-message">{labourError}</p>}
            {!loadingLabours && !labourError && (
              <div className="labour-table-wrap">
                <table className="labour-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Phone Number</th>
                      <th>Password</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labours.length === 0 ? (
                      <tr><td colSpan="5" className="empty-table">No registered labours found.</td></tr>
                    ) : (
                      labours.map((labour) => (
                        <tr key={labour.id}>
                          <td>{labour.id}</td>
                          <td>{labour.name}</td>
                          <td>{labour.phone}</td>
                          <td>{labour.password || "Not available"}</td>
                          <td>
                            <div className="labour-profile-actions">
                              <button type="button" onClick={() => setEditingLabour({ ...labour })}>Edit</button>
                              <button type="button" className="labour-delete-button" onClick={() => deleteLabour(labour)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {editingLabour && (
              <div className="labour-edit-overlay" role="dialog" aria-modal="true" aria-label="Edit labour">
                <form className="labour-edit-modal" onSubmit={editLabour}>
                  <h3>Edit Labour</h3>
                  <label>Full Name
                    <input
                      type="text"
                      value={editingLabour.name}
                      onChange={(event) => setEditingLabour({ ...editingLabour, name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Phone Number
                    <input
                      type="tel"
                      value={editingLabour.phone}
                      onChange={(event) => setEditingLabour({ ...editingLabour, phone: event.target.value })}
                      required
                    />
                  </label>
                  <label>Password
                    <input
                      type="text"
                      value={editingLabour.password === "Not available" ? "" : editingLabour.password}
                      onChange={(event) => setEditingLabour({ ...editingLabour, password: event.target.value })}
                      minLength={8}
                      required
                    />
                  </label>
                  <div className="labour-edit-actions">
                    <button type="button" onClick={() => setEditingLabour(null)}>Cancel</button>
                    <button type="submit">Save Changes</button>
                  </div>
                </form>
              </div>
            )}
          </>
        ) : activeSection === "Farms" ? (
          <>
            <h1>Farms</h1>
            <p>Add and view coconut farm records.</p>
            <form className="farm-admin-form" onSubmit={addFarm}>
              <div className="farm-form-fields">
                <label>Farm Name
                  <input
                    type="text"
                    value={farmForm.farm_name}
                    onChange={(event) => setFarmForm({ ...farmForm, farm_name: event.target.value })}
                    placeholder="Enter farm name"
                    required
                  />
                </label>
                <label>Owner Name
                  <input
                    type="text"
                    value={farmForm.owner_name}
                    onChange={(event) => setFarmForm({ ...farmForm, owner_name: event.target.value })}
                    placeholder="Enter owner name"
                    required
                  />
                </label>
                <label>Place
                  <input
                    type="text"
                    value={farmForm.place}
                    onChange={(event) => setFarmForm({ ...farmForm, place: event.target.value })}
                    placeholder="Enter place"
                  />
                </label>
                <label>Advance Amount
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={farmForm.advance_amount}
                    onChange={(event) => setFarmForm({ ...farmForm, advance_amount: event.target.value })}
                    placeholder="Enter advance amount"
                    required
                  />
                </label>
                <label>Advance Date
                  <input
                    type="date"
                    value={farmForm.advance_date}
                    onChange={(event) => setFarmForm({ ...farmForm, advance_date: event.target.value })}
                    required
                  />
                </label>
              </div>
              <label className="farm-picture-upload">
                {farmForm.farm_picture
                  ? <img src={farmForm.farm_picture} alt="Farm preview" />
                  : <span>🌴<b>Add Farm Picture</b></span>}
                <input type="file" accept="image/*" onChange={selectFarmPicture} />
              </label>
              <button type="submit" className="farm-submit-button">Add Farm</button>
            </form>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {farmError && <p className="error-message">{farmError}</p>}
            {loadingFarms ? (
              <p className="table-status">Loading farms...</p>
            ) : (
              <div className="farm-record-grid">
                {farms.length === 0 ? (
                  <p className="empty-table farm-empty">No farms added yet.</p>
                ) : farms.map((farm) => (
                  <article className="farm-record-card" key={farm.id}>
                    {farm.farm_picture
                      ? <img src={farm.farm_picture} alt={farm.farm_name} className="farm-record-image" />
                      : <div className="farm-record-placeholder">🌴</div>}
                    <div className="farm-record-details">
                      <h3>{farm.farm_name}</h3>
                      <p><span>Owner</span><strong>{farm.owner_name}</strong></p>
                      <p><span>Place</span><strong>{farm.place || "-"}</strong></p>
                      <p><span>Advance Taken</span><strong>Rs. {Number(farm.advance_amount).toFixed(2)}</strong></p>
                      <p><span>Date</span><strong>{farm.advance_date}</strong></p>
                    </div>
                    <div className="farm-record-actions">
                      <button type="button" onClick={() => setEditingFarm({ ...farm })}>Edit</button>
                      <button type="button" className="farm-delete-button" onClick={() => deleteFarm(farm)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {editingFarm && (
              <div className="farm-edit-overlay" role="dialog" aria-modal="true" aria-label="Edit farm">
                <form className="farm-edit-modal" onSubmit={editFarm}>
                  <h3>Edit Farm</h3>
                  <label>Farm Name
                    <input
                      type="text"
                      value={editingFarm.farm_name}
                      onChange={(event) => setEditingFarm({ ...editingFarm, farm_name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Owner Name
                    <input
                      type="text"
                      value={editingFarm.owner_name}
                      onChange={(event) => setEditingFarm({ ...editingFarm, owner_name: event.target.value })}
                      required
                    />
                  </label>
                  <label>Place
                    <input
                      type="text"
                      value={editingFarm.place || ""}
                      onChange={(event) => setEditingFarm({ ...editingFarm, place: event.target.value })}
                    />
                  </label>
                  <label>Advance Amount
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingFarm.advance_amount}
                      onChange={(event) => setEditingFarm({ ...editingFarm, advance_amount: event.target.value })}
                      required
                    />
                  </label>
                  <label>Advance Date
                    <input
                      type="date"
                      value={editingFarm.advance_date}
                      onChange={(event) => setEditingFarm({ ...editingFarm, advance_date: event.target.value })}
                      required
                    />
                  </label>
                  <label className="farm-edit-picture">
                    Farm Picture
                    <input type="file" accept="image/*" onChange={selectEditingFarmPicture} />
                  </label>
                  <div className="farm-edit-actions">
                    <button type="button" onClick={() => setEditingFarm(null)}>Cancel</button>
                    <button type="submit">Save Changes</button>
                  </div>
                </form>
              </div>
            )}
          </>
        ) : activeSection === "Vehicle" ? (
          <>
            <h1>Vehicle</h1>
            <p>Manage vehicle records.</p>
          </>
        ) : activeSection === "Payments" ? (
          <>
            <h1>Labour Payments</h1>
            <p>View salary and payment records.</p>
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading payment records...</p>
            ) : (
              <>
                <div className="labour-table-wrap">
                  <table className="labour-table">
                  <thead>
                    <tr>
                      <th>Labour</th>
                      <th>Payment Date</th>
                      <th>Amount</th>
                      <th>Note</th>
                      <th>Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentRecords.length === 0 ? (
                      <tr><td colSpan="6" className="empty-table">No payment records found.</td></tr>
                    ) : paginatedPaymentRecords.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <div className="payment-labour-cell">
                            {record.labour_profile_picture
                              ? <img src={record.labour_profile_picture} alt={record.labour_name || "Labour"} />
                              : <span className="payment-labour-placeholder">👷</span>}
                            <span>{record.labour_name || record.labour_email}</span>
                          </div>
                        </td>
                        <td>{record.payment_date}</td>
                        <td>Rs. {Number(record.amount).toFixed(2)}</td>
                        <td>{record.note || "-"}</td>
                        <td>
                          <span className={`balance-badge ${(record.status === "Taken The Money" || record.status === "Taking Money") ? "balance-minus" : "balance-plus"}`}>
                            {(record.status === "Taken The Money" || record.status === "Taking Money") ? "-" : "+"} Rs. {Number(record.amount).toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${record.status === "Paid" || record.status === "Paid Salary" ? "paid" : "pending"}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                {paymentRecords.length > 0 && (
                  <div className="payment-pagination">
                  <button
                    type="button"
                    onClick={() => setPaymentPage((page) => Math.max(1, page - 1))}
                    disabled={paymentPage === 1}
                  >
                    Previous
                  </button>
                  <span>Page {paymentPage} of {paymentTotalPages}</span>
                  <button
                    type="button"
                    onClick={() => setPaymentPage((page) => Math.min(paymentTotalPages, page + 1))}
                    disabled={paymentPage === paymentTotalPages}
                  >
                    Next
                  </button>
                  </div>
                )}
                {labourPaymentEntries.length > 0 && (
                  <section className="labour-payment-pie-card">
                    <div className="labour-payment-pie-heading">
                      <h3>Labours Payment Distribution chart </h3>
                      <select
                        value={selectedLabourName}
                        onChange={(event) => setSelectedLabourName(event.target.value)}
                        aria-label="Select labour name"
                      >
                        <option>All Labours</option>
                        {labourPaymentEntries.map(([labourName]) => (
                          <option key={labourName}>{labourName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="labour-payment-pie-content">
                      <div
                        className="labour-payment-pie"
                        style={{ background: labourPieBackground }}
                        role="img"
                        aria-label="Pie chart of payment amounts by labour name"
                      >
                        <div className="labour-payment-pie-center">
                          <strong>Rs. {Math.round(totalLabourPayments)}</strong>
                          <span>Balance</span>
                        </div>
                      </div>
                      <div className="labour-payment-pie-legend">
                        {filteredLabourPaymentEntries.map(([labourName, balance], index) => {
                          const labourSalary = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Today Salary" || record.status === "Paid Salary")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          const labourGivenMoney = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Given The Money")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          const labourTakenMoney = paymentRecords
                            .filter((record) => (record.labour_name || record.labour_email || "Unknown Labour") === labourName)
                            .filter((record) => record.status === "Taken The Money" || record.status === "Taking Money")
                            .reduce((total, record) => total + Number(record.amount || 0), 0);
                          return (
                          <div className="labour-payment-breakdown" key={labourName}>
                          <p>
                            <span
                              className="labour-payment-legend-dot"
                              style={{ background: labourPieColours[index % labourPieColours.length] }}
                            ></span>
                            <strong>{labourName}</strong>
                            <b>{balance < 0 ? "-" : "+"} Rs. {Math.abs(balance).toFixed(2)}</b>
                          </p>
                          <span className="labour-payment-breakdown-values">
                            Today Salary: Rs. {labourSalary.toFixed(2)} | Given Money: Rs. {labourGivenMoney.toFixed(2)} | Taken Money: Rs. {labourTakenMoney.toFixed(2)}
                          </span>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                )}
              </>
            )}
          </>
        ) : activeSection === "Labour Advance" ? (
          <>
            <h1>Labour Advance</h1>
            <p>Add and view advance payments given to labours.</p>
            <form className="advance-admin-form" onSubmit={addAdvance}>
              <label>Labour
                <select value={advanceForm.email} onChange={(event) => setAdvanceForm({ ...advanceForm, email: event.target.value })} required>
                  <option value="">Select Labour</option>
                  {labours.map((labour) => <option key={labour.id} value={labour.email}>{labour.name}</option>)}
                </select>
              </label>
              <label>Advance Amount
                <input type="number" min="0" step="0.01" placeholder="Enter amount" value={advanceForm.amount} onChange={(event) => setAdvanceForm({ ...advanceForm, amount: event.target.value })} required />
              </label>
              <label>Date
                <input type="date" value={advanceForm.advance_date} onChange={(event) => setAdvanceForm({ ...advanceForm, advance_date: event.target.value })} required />
              </label>
              <label>Time
                <input type="time" value={advanceForm.advance_time} onChange={(event) => setAdvanceForm({ ...advanceForm, advance_time: event.target.value })} required />
              </label>
              <label className="advance-note-field">Note
                <input type="text" placeholder="Optional note" value={advanceForm.note} onChange={(event) => setAdvanceForm({ ...advanceForm, note: event.target.value })} />
              </label>
              <button type="submit">Add Advance</button>
            </form>
            {adminMessage && <p className={adminMessage.toLowerCase().includes("unable") ? "error-message" : "success-message"}>{adminMessage}</p>}
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading labour advances...</p>
            ) : (
              <div className="labour-table-wrap">
                <table className="labour-table">
                  <thead>
                    <tr><th>Labour</th><th>Amount</th><th>Date</th><th>Time</th><th>Note</th></tr>
                  </thead>
                  <tbody>
                    {advanceRecords.length === 0 ? (
                      <tr><td colSpan="5" className="empty-table">No labour advances found.</td></tr>
                    ) : advanceRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.labour_name || record.labour_email}</td>
                        <td>Rs. {Number(record.amount).toFixed(2)}</td>
                        <td>{record.advance_date}</td>
                        <td>{record.advance_time}</td>
                        <td>{record.note || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : activeSection === "Reports" ? (
          <>
            <h1>Reports</h1>
            <p>Summary of labour, farm, attendance and payment records.</p>
            {recordError && <p className="error-message">{recordError}</p>}
            {loadingRecords ? (
              <p className="table-status">Loading reports...</p>
            ) : reports ? (
              <div className="admin-report-grid">
                <section><span>Total Labours</span><strong>{reports.total_labours}</strong></section>
                <section><span>Total Farms</span><strong>{reports.total_farms}</strong></section>
                <section><span>Attendance Records</span><strong>{reports.attendance_records}</strong></section>
                <section><span>Present Records</span><strong>{reports.present_records}</strong></section>
                <section><span>Total Payments</span><strong>Rs. {Number(reports.total_payments).toFixed(2)}</strong></section>
                <section><span>Paid Payments</span><strong>{reports.paid_payments}</strong></section>
                <section><span>Pending Payments</span><strong>{reports.pending_payments}</strong></section>
              </div>
            ) : (
              <p className="empty-table">No report data available.</p>
            )}
          </>
        ) : (
          <>
            <h1>{activeSection}</h1>
            <p>This section is not changed.</p>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
