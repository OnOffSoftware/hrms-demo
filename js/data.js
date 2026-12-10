/* OnOff.Software HRMS — deterministic sample data for the product preview.
 *
 * Invariants (keep these true when editing):
 *   active 200 = present 186 + on leave 6 + not marked 8
 *   departments sum to 200; contract mix sums to 200; gender split sums to 200
 *   payroll gross 68,42,300 − deductions 6,57,580 = net 61,84,720
 *   payslip gross 75,500 − deductions 8,648 = net 66,852
 *   PF (employee) = 12% of (Basic 45,000 + DA 4,500) = 5,940
 *   HRA = 40% of Basic; DA = 10% of Basic
 *   attendance marks: 33 present, 2 absent, 1 not processed, plus Sunday off
 *   pending leave on the dashboard equals Pending rows in leave.requests
 *
 * Everything is pinned to Thursday 10 December 2026, 09:42 IST. No randomness,
 * no current-time reads.
 */
(function () {
  "use strict";

  const COMPANY = {
    name: "Kovai Textiles Pvt Ltd",
    unitName: "Mettupalayam Unit",
    code: "MET-01",
    address: ["14/3 Sirumugai Road", "Mettupalayam, Coimbatore", "Tamil Nadu - 641301"],
    statutory: {
      pf: "KN/CBE/0000000",
      esi: "00000000000000",
      pt: "PT/CBE/000000",
      lwf: "LWF/CBE/000000",
      tan: "CBEC00000A",
      pan: "AABCK0000K"
    }
  };

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function addDays(iso, days) {
    const d = new Date(iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function addMonths(iso, months) {
    const d = new Date(iso + "T00:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + months);
    return d.toISOString().slice(0, 10);
  }

  const BLOOD = ["O+", "B+", "A+", "AB+"];
  const BANKS = ["State Bank of India", "Indian Bank", "HDFC Bank", "Canara Bank"];
  const QUALIFICATIONS = ["B.E. Mechanical", "B.Com", "M.A. English", "B.Sc. Mathematics", "Diploma in Textile Technology", "ITI Fitter", "B.B.A."];
  const LOCALITIES = ["Bharathi Nagar", "Kamaraj Nagar", "Gandhi Nagar", "Anna Nagar", "Sri Ram Nagar", "Periyar Nagar"];

  function initials(name) {
    return name
      .split(/\s+/)
      .filter(function (w) { return /^[A-Za-z]/.test(w); })
      .map(function (w) { return w[0]; })
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  function makeEmployee(base, index) {
    const married = index < 9;
    const surname = base.name.split(" ").slice(-1)[0];
    const profile = {
      father: base.father || surname + " K.",
      dob: base.dob,
      maritalStatus: married ? "Married" : "Single",
      spouse: base.spouse || (married ? "On file" : "—"),
      mobile: "••••• " + (4800 + index * 7),
      email: "On file",
      address: (10 + index) + ", " + LOCALITIES[index % LOCALITIES.length] + ", " + base.location,
      bank: BANKS[index % BANKS.length],
      account: "••••• " + (4400 + index * 13),
      ifsc: "On file",
      pf: "KN/CBE/" + String(100001 + index).padStart(7, "0"),
      esi: "0000000000" + String(10 + index),
      pan: "••••• " + (4820 + index) + "K",
      bloodGroup: BLOOD[index % BLOOD.length],
      qualification: QUALIFICATIONS[index % QUALIFICATIONS.length],
      languages: index % 3 === 1 ? ["Tamil", "English", "Hindi"] : index % 4 === 2 ? ["Tamil", "English", "Kannada"] : ["Tamil", "English"]
    };

    return {
      id: base.id,
      name: base.name,
      monogram: initials(base.name),
      department: base.department,
      designation: base.designation,
      joined: base.joined,
      relieved: base.relieved || null,
      status: base.status,
      employmentType: base.employmentType,
      managerId: base.managerId,
      gender: base.gender,
      category: base.category,
      grade: base.grade,
      team: base.team,
      location: base.location,
      shift: "General shift, 09:00–18:00",
      weeklyOff: "Sunday",
      applied: addDays(base.joined, -21),
      confirmed: base.employmentType === "Permanent" ? addMonths(base.joined, 6) : "—",
      profile: profile,
      family: married
        ? [{ relation: "Spouse", name: profile.spouse }, { relation: "Child", name: "On file" }]
        : [{ relation: "Father", name: profile.father }, { relation: "Mother", name: "On file" }],
      education: [{ qualification: profile.qualification, institution: "Government College of Technology, Coimbatore", year: String(2004 + (index % 14)) }],
      experience: index === 0
        ? [{ employer: "Sri Lakshmi Mills", role: "Production Engineer", from: "2012-06-01", to: "2018-02-28" }]
        : [{ employer: "Kovai Spinners", role: "Associate", from: "2016-04-01", to: "2018-12-31" }],
      nominees: married
        ? [{ name: profile.spouse, relation: "Spouse", share: "100%" }]
        : [{ name: profile.father, relation: "Father", share: "100%" }]
    };
  }

  const employeeBases = [
    { id: "IRD26-0001", name: "Arun Kumar Murugesan", department: "Production", designation: "General Manager – Production", joined: "2018-03-12", status: "Active", employmentType: "Permanent", managerId: null, gender: "Male", category: "Staff", grade: "M1", team: "Operations", location: "Mettupalayam", dob: "1986-07-14", spouse: "Kavitha A", father: "Murugesan K." },
    { id: "IRD26-0002", name: "Priya Kandasamy", department: "Quality", designation: "Quality Manager", joined: "2019-06-03", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Female", category: "Staff", grade: "M2", team: "Quality", location: "Mettupalayam", dob: "1990-02-21", father: "Kandasamy R." },
    { id: "IRD26-0003", name: "Vignesh Selvaraj", department: "Production", designation: "Production Supervisor", joined: "2020-01-20", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Male", category: "Staff", grade: "M3", team: "Spinning", location: "Mettupalayam", dob: "1992-11-03", father: "Selvaraj M." },
    { id: "IRD26-0004", name: "Karthik Rajendran", department: "Maintenance", designation: "Maintenance Supervisor", joined: "2021-12-09", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Male", category: "Staff", grade: "M3", team: "Maintenance", location: "Mettupalayam", dob: "1988-05-19", father: "Rajendran P." },
    { id: "IRD26-0005", name: "Suresh Palanisamy", department: "Stores", designation: "Store Keeper", joined: "2022-08-16", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Male", category: "Staff", grade: "M4", team: "Stores", location: "Mettupalayam", dob: "1994-09-08", father: "Palanisamy S." },
    { id: "IRD26-0006", name: "Mohan Raj Selvaraj", department: "Finance", designation: "Accounts Executive", joined: "2023-12-02", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Male", category: "Staff", grade: "M4", team: "Finance", location: "Coimbatore", dob: "1993-01-27", father: "Selvaraj K." },
    { id: "IRD26-0007", name: "Kavitha Murugesan", department: "HR", designation: "HR Executive", joined: "2023-09-11", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Female", category: "Staff", grade: "M2", team: "Human resources", location: "Mettupalayam", dob: "1991-06-30", spouse: "Arun Kumar Murugesan", father: "Murugesan K." },
    { id: "IRD26-0008", name: "Lakshmi Kandasamy", department: "Despatch", designation: "Despatch Coordinator", joined: "2024-12-27", status: "Active", employmentType: "Permanent", managerId: "IRD26-0001", gender: "Female", category: "Staff", grade: "M5", team: "Despatch", location: "Tirupur", dob: "1996-03-12", father: "Kandasamy N." },
    { id: "IRD26-0009", name: "Meena Rajendran", department: "Quality", designation: "Quality Inspector", joined: "2025-07-14", status: "Active", employmentType: "Permanent", managerId: "IRD26-0002", gender: "Female", category: "Worker", grade: "W1", team: "Quality", location: "Mettupalayam", dob: "1998-08-05", father: "Rajendran M." },
    { id: "IRD26-0010", name: "Divya Palanisamy", department: "Administration", designation: "Admin Assistant", joined: "2026-02-09", status: "Probation", employmentType: "Probation", managerId: "IRD26-0007", gender: "Female", category: "Worker", grade: "W2", team: "Administration", location: "Mettupalayam", dob: "1999-12-17", father: "Palanisamy K." },
    { id: "IRD26-0011", name: "R. Ravichandran", department: "Production", designation: "Spinning Operator", joined: "2026-12-01", status: "Active", employmentType: "Probation", managerId: "IRD26-0003", gender: "Male", category: "Worker", grade: "W3", team: "Spinning", location: "Mettupalayam", dob: "1997-04-23", father: "Ravichandran R." },
    { id: "IRD26-0012", name: "Deepa Venkatesan", department: "Quality", designation: "Checking Assistant", joined: "2025-11-20", relieved: "2026-11-30", status: "Exited", employmentType: "Permanent", managerId: "IRD26-0002", gender: "Female", category: "Worker", grade: "W2", team: "Quality", location: "Mettupalayam", dob: "1996-10-11", father: "Venkatesan S." },
    { id: "IRD26-0013", name: "Praveen Kumar", department: "Maintenance", designation: "Fitter", joined: "2024-10-07", status: "Active", employmentType: "Permanent", managerId: "IRD26-0004", gender: "Male", category: "Worker", grade: "W3", team: "Maintenance", location: "Mettupalayam", dob: "1995-10-02", father: "Kumar V." }
  ];

  const employees = employeeBases.map(makeEmployee);

  const dashboard = {
    asOfLabel: "Thursday 10 December 2026",
    headcount: { active: 200, newThisMonth: 7, leftThisMonth: 3, averageTenureYears: 3.6 },
    today: { present: 186, onLeave: 6, notMarked: 8 },
    attention: [
      { label: "leave requests to decide", count: 4, target: { type: "screen", key: "leave" } },
      { label: "salary revisions to decide", count: 2, target: { type: "screen", key: "salary" } },
      { label: "attendance corrections", count: 3, target: { type: "gate", key: "regularization" } },
      { label: "exits in progress", count: 1, target: { type: "gate", key: "exits" } },
      { label: "statutory filings due", count: 2, target: { type: "gate", key: "compliance" } }
    ],
    departments: [
      { name: "Production", count: 70 },
      { name: "Quality", count: 30 },
      { name: "Stores", count: 22 },
      { name: "Maintenance", count: 20 },
      { name: "Administration", count: 18 },
      { name: "Human resources", count: 12 },
      { name: "Finance", count: 10 },
      { name: "Despatch", count: 10 },
      { name: "Operations", count: 8 }
    ],
    contractMix: [
      { name: "Permanent", count: 164, tone: "ink" },
      { name: "Probation", count: 22, tone: "blue" },
      { name: "Fixed term", count: 14, tone: "unmarked" }
    ],
    genderMix: [
      { name: "Men", count: 104, tone: "ink" },
      { name: "Women", count: 96, tone: "blue" }
    ],
    sevenDay: [
      { label: "Fri 4", value: 193 },
      { label: "Sat 5", value: 188 },
      { label: "Sun 6", value: 0 },
      { label: "Mon 7", value: 190 },
      { label: "Tue 8", value: 194 },
      { label: "Wed 9", value: 192 },
      { label: "Thu 10", value: 186, today: true }
    ],
    latestPayroll: {
      periodStart: "2026-11-01",
      periodEnd: "2026-11-30",
      status: "Locked",
      gross: 6842300,
      deductions: 657580,
      net: 6184720,
      payslipCount: 186
    },
    leaveRequests: [
      { employee: "Kavitha Murugesan", type: "Casual leave", from: "2026-12-15", to: "2026-12-16", days: 2 },
      { employee: "Vignesh Selvaraj", type: "Sick leave", from: "2026-12-11", to: "2026-12-12", days: 2 },
      { employee: "Lakshmi Kandasamy", type: "Earned leave", from: "2026-12-22", to: "2026-12-24", days: 3 },
      { employee: "Meena Rajendran", type: "Loss of pay", from: "2026-12-18", to: "2026-12-18", days: 1 }
    ],
    joiners: [
      { name: "R. Ravichandran", meta: "Spinning Operator, Production", date: "2026-12-01" },
      { name: "Sneha Venkatesan", meta: "Checking Assistant, Quality", date: "2026-12-03" },
      { name: "Vijay Anand", meta: "Loader, Despatch", date: "2026-12-08" }
    ],
    exits: [
      { name: "Deepa Venkatesan", meta: "2 of 5 clearances pending", date: "2026-11-30" }
    ],
    headcountMonths: [
      { label: "Jul", joined: 5, left: 1 },
      { label: "Aug", joined: 4, left: 2 },
      { label: "Sep", joined: 3, left: 0 },
      { label: "Oct", joined: 4, left: 1 },
      { label: "Nov", joined: 5, left: 1 },
      { label: "Dec", joined: 3, left: 1 }
    ],
    anniversaries: [
      { name: "Karthik Rajendran", meta: "Maintenance", date: "2026-12-09", years: 5 },
      { name: "Mohan Raj Selvaraj", meta: "Finance", date: "2026-12-02", years: 4 },
      { name: "Lakshmi Kandasamy", meta: "Despatch", date: "2026-12-27", years: 2 }
    ],
    holidays: [
      { name: "Christmas", date: "2026-12-25", isPublic: true },
      { name: "New Year's Day", date: "2027-01-01", isPublic: true }
    ],
    filings: [
      { name: "PF ECR", period: "November 2026", due: "2026-12-15", status: "Due", overdue: false },
      { name: "ESI return", period: "November 2026", due: "2026-12-15", status: "Due", overdue: false }
    ]
  };

  const leave = {
    year: 2026,
    daysAway: 138,
    holidaysCount: 6,
    pendingCount: 4,
    approvedThisYear: 38,
    months: [
      { name: "Jan", away: 12, holidays: 0 },
      { name: "Feb", away: 9, holidays: 0 },
      { name: "Mar", away: 14, holidays: 0 },
      { name: "Apr", away: 8, holidays: 0 },
      { name: "May", away: 11, holidays: 0 },
      { name: "Jun", away: 10, holidays: 0 },
      { name: "Jul", away: 13, holidays: 0 },
      { name: "Aug", away: 9, holidays: 0 },
      { name: "Sep", away: 14, holidays: 1 },
      { name: "Oct", away: 15, holidays: 2 },
      { name: "Nov", away: 12, holidays: 1 },
      { name: "Dec", away: 11, holidays: 2, current: true }
    ],
    nextHolidays: [
      { name: "Christmas", date: "2026-12-25", note: "Public holiday", paid: true },
      { name: "New Year's Day", date: "2027-01-01", note: "Public holiday", paid: true }
    ],
    requests: [
      { code: "IRD26-0007", employee: "Kavitha Murugesan", type: "Casual leave", applied: "2026-12-02", from: "2026-12-15", to: "2026-12-16", days: 2, status: "Pending", appliedBy: "Kavitha Murugesan" },
      { code: "IRD26-0003", employee: "Vignesh Selvaraj", type: "Sick leave", applied: "2026-12-09", from: "2026-12-11", to: "2026-12-12", days: 2, status: "Pending", appliedBy: "Vignesh Selvaraj" },
      { code: "IRD26-0008", employee: "Lakshmi Kandasamy", type: "Earned leave", applied: "2026-12-01", from: "2026-12-22", to: "2026-12-24", days: 3, status: "Pending", appliedBy: "Lakshmi Kandasamy" },
      { code: "IRD26-0009", employee: "Meena Rajendran", type: "Loss of pay", applied: "2026-12-08", from: "2026-12-18", to: "2026-12-18", days: 1, status: "Pending", appliedBy: "Meena Rajendran" },
      { code: "IRD26-0002", employee: "Priya Kandasamy", type: "Sick leave", applied: "2026-11-20", from: "2026-11-24", to: "2026-11-25", days: 2, status: "Approved", appliedBy: "Priya Kandasamy" },
      { code: "IRD26-0005", employee: "Suresh Palanisamy", type: "Casual leave", applied: "2026-11-18", from: "2026-11-19", to: "2026-11-19", days: 1, status: "Rejected", appliedBy: "Suresh Palanisamy" }
    ],
    balances: {
      employee: "Kavitha Murugesan",
      role: "HR Executive",
      items: [
        { type: "Casual leave", opening: 2, accrued: 10, consumed: 7, available: 5, allocated: 12 },
        { type: "Sick leave", opening: 3, accrued: 9, consumed: 4, available: 8, allocated: 12 },
        { type: "Earned leave", opening: 1, accrued: 14, consumed: 6, available: 9, allocated: 15 }
      ]
    }
  };

  const attendance = {
    week: [
      { label: "Mon", day: "7", today: false, off: false },
      { label: "Tue", day: "8", today: false, off: false },
      { label: "Wed", day: "9", today: false, off: false },
      { label: "Thu", day: "10", today: true, off: false },
      { label: "Fri", day: "11", today: false, off: false },
      { label: "Sat", day: "12", today: false, off: false },
      { label: "Sun", day: "13", today: false, off: true }
    ],
    period: { start: "2026-12-04", end: "2026-12-10", label: "4–10 December 2026" },
    days: [
      { key: "2026-12-04", label: "Fri", day: "4", month: "Dec" },
      { key: "2026-12-05", label: "Sat", day: "5", month: "Dec" },
      { key: "2026-12-06", label: "Sun", day: "6", month: "Dec", off: true },
      { key: "2026-12-07", label: "Mon", day: "7", month: "Dec", today: false },
      { key: "2026-12-08", label: "Tue", day: "8", month: "Dec" },
      { key: "2026-12-09", label: "Wed", day: "9", month: "Dec" },
      { key: "2026-12-10", label: "Thu", day: "10", month: "Dec", today: true }
    ],
    defaultDetail: { employeeId: "IRD26-0002", dayKey: "2026-12-10" },
    employees: [
      { id: "IRD26-0001", name: "Arun Kumar Murugesan", monogram: "AM", times: { in: "09:02", out: "18:11", worked: "9h 09m" }, marks: ["present", "present", "off", "present", "present", "present", "present"] },
      { id: "IRD26-0002", name: "Priya Kandasamy", monogram: "PK", times: { in: "09:01", out: "18:04", worked: "9h 03m" }, marks: ["present", "present", "off", "present", "present", "present", "present"] },
      { id: "IRD26-0003", name: "Vignesh Selvaraj", monogram: "VS", times: { in: "09:06", out: "18:17", worked: "9h 11m" }, marks: ["present", "present", "off", "absent", "present", "present", "present"] },
      { id: "IRD26-0004", name: "Karthik Rajendran", monogram: "KR", times: { in: "08:58", out: "18:06", worked: "9h 08m" }, marks: ["present", "present", "off", "present", "present", "present", "present"] },
      { id: "IRD26-0005", name: "Suresh Palanisamy", monogram: "SP", times: { in: "09:04", out: "18:02", worked: "8h 58m" }, marks: ["present", "present", "off", "present", "present", "present", "unprocessed"] },
      { id: "IRD26-0007", name: "Kavitha Murugesan", monogram: "KM", times: { in: "09:00", out: "18:09", worked: "9h 09m" }, marks: ["present", "present", "off", "present", "absent", "present", "present"] }
    ]
  };

  const salary = {
    action: "2026 Annual Revision",
    slabCount: 5,
    componentCount: 10,
    directions: [
      { name: "Earnings", count: 6, tone: "present", note: "Basic, HRA, DA, conveyance, special allowance and overtime." },
      { name: "Deductions", count: 3, tone: "danger", note: "Provident fund, ESI and professional tax." },
      { name: "Employer contributions", count: 1, tone: "blue", note: "Employer provident fund." }
    ],
    structures: [
      { name: "Staff – Manager", action: "2026 Annual Revision", components: 9, mix: "5 earning, 3 deduction, 1 employer", perDay: false },
      { name: "Staff – Supervisor", action: "2026 Annual Revision", components: 8, mix: "5 earning, 2 deduction, 1 employer", perDay: false },
      { name: "Staff – Assistant", action: "2026 Annual Revision", components: 7, mix: "4 earning, 2 deduction, 1 employer", perDay: false },
      { name: "Worker – Skilled", action: "2026 Annual Revision", components: 7, mix: "4 earning, 2 deduction, 1 employer", perDay: true },
      { name: "Worker – Helper", action: "2026 Annual Revision", components: 7, mix: "4 earning, 2 deduction, 1 employer", perDay: true }
    ],
    buildSteps: [
      { title: "Name the action", note: "2026 Annual Revision." },
      { title: "Define the components", note: "10 salary types, 7 fixed and 3 variable." },
      { title: "Compose the slab", note: "5 structures across staff and worker grades." }
    ],
    managerSlab: {
      name: "Staff – Manager",
      components: [
        { name: "Basic", value: "₹45,000" },
        { name: "House rent allowance", value: "40% of basic" },
        { name: "Dearness allowance", value: "10% of basic" },
        { name: "Conveyance allowance", value: "₹2,000" },
        { name: "Special allowance", value: "₹6,000" },
        { name: "Provident fund (employee)", value: "12%" },
        { name: "ESI (employee)", value: "0.75%" },
        { name: "Professional tax", value: "₹208" },
        { name: "Employer provident fund", value: "12%" }
      ]
    }
  };

  const payroll = {
    lifecycle: ["Draft", "Processed", "Approved", "Locked", "Paid", "Closed"],
    activeStage: "Locked",
    runs: [
      { period: "December 2026", short: "Dec 2026", establishment: "MET-01", type: "Regular", payslips: 0, net: null, run: "Run 2026-12", status: "Draft", actions: ["Process"] },
      { period: "November 2026", short: "Nov 2026", establishment: "MET-01", type: "Regular", payslips: 186, net: 6184720, run: "Run 2026-11", status: "Locked", actions: ["Pay", "Files"] },
      { period: "October 2026", short: "Oct 2026", establishment: "MET-01", type: "Regular", payslips: 186, net: 6142180, run: "Run 2026-10", status: "Paid", actions: ["Close", "Files"] },
      { period: "September 2026", short: "Sep 2026", establishment: "MET-01", type: "Regular", payslips: 186, net: 6098540, run: "Run 2026-09", status: "Closed", actions: ["View"] },
      { period: "August 2026", short: "Aug 2026", establishment: "MET-01", type: "Regular", payslips: 184, net: 6021300, run: "Run 2026-08", status: "Closed", actions: ["View"] }
    ],
    statutoryFiles: [
      { name: "PF ECR", period: "November 2026", due: "15 Dec 2026", status: "Prepared" },
      { name: "ESI return", period: "November 2026", due: "15 Dec 2026", status: "Prepared" },
      { name: "Professional tax", period: "October 2026 – March 2027", due: "31 Mar 2027", status: "Upcoming" },
      { name: "Form 138", period: "Q2 FY 2026-27", due: "15 Jan 2027", status: "Filed" },
      { name: "Bank file", period: "November 2026, 186 credits", due: "Ready", status: "Prepared" }
    ]
  };

  const payslip = {
    number: "KT/2026-27/000186",
    employeeId: "IRD26-0001",
    periodLabel: "1–30 November 2026",
    workingDays: 26,
    paidDays: 26,
    lopDays: 0,
    monthlySalary: 75500,
    earnings: [
      { name: "Basic", amount: 45000 },
      { name: "House rent allowance", amount: 18000 },
      { name: "Dearness allowance", amount: 4500 },
      { name: "Conveyance allowance", amount: 2000 },
      { name: "Special allowance", amount: 6000 }
    ],
    deductions: [
      { name: "Provident fund (employee)", amount: 5940 },
      { name: "Professional tax", amount: 208 },
      { name: "Tax deducted at source", amount: 2500 }
    ],
    gross: 75500,
    deductionsTotal: 8648,
    net: 66852,
    employer: [
      { name: "Employer PF", amount: 5940 },
      { name: "EDLI", amount: 125 },
      { name: "EPF admin charges", amount: 125 }
    ]
  };

  const candidates = {
    total: 24,
    scopes: [
      { key: "all", label: "All", count: 24 },
      { key: "today", label: "Today", count: 2 },
      { key: "week", label: "This week", count: 6 },
      { key: "month", label: "This month", count: 14 }
    ],
    rows: [
      { id: "CAND-0041", name: "Nandhini Subramanian", monogram: "NS", role: "Quality Engineer", date: "2026-12-11", relative: "Tomorrow", experience: "4 years", stage: "Scheduled", scopes: ["week", "month"] },
      { id: "CAND-0042", name: "Gokul Prasad", monogram: "GP", role: "Maintenance Technician", date: "2026-12-11", relative: "Tomorrow", experience: "6 years", stage: "Scheduled", scopes: ["week", "month"] },
      { id: "CAND-0038", name: "Aravind Kumar", monogram: "AK", role: "Desk Operator", date: "2026-12-10", relative: "Today", experience: "3 years", stage: "Final", scopes: ["today", "week", "month"] },
      { id: "CAND-0035", name: "Keerthana S", monogram: "KS", role: "Quality Inspector", date: "2026-12-10", relative: "Today", experience: "2 years", stage: "Completed", scopes: ["today", "week", "month"] },
      { id: "CAND-0031", name: "Manikandan R", monogram: "MR", role: "Despatch Assistant", date: "2026-12-04", relative: "Last week", experience: "5 years", stage: "Offered", scopes: ["month"] },
      { id: "CAND-0028", name: "Sowmya Devi", monogram: "SD", role: "Admin Assistant", date: "2026-12-01", relative: "Earlier", experience: "3 years", stage: "Hired", scopes: ["month"] }
    ],
    week: [
      { date: "2026-12-10", time: "15:30", name: "Aravind Kumar", meta: "Final round · Desk Operator" },
      { date: "2026-12-11", time: "10:00", name: "Nandhini Subramanian", meta: "Technical round · Quality Engineer" },
      { date: "2026-12-11", time: "14:00", name: "Gokul Prasad", meta: "HR round · Maintenance Technician" }
    ],
    rounds: [
      { name: "Screening", count: 8 },
      { name: "Technical", count: 5 },
      { name: "HR", count: 3 },
      { name: "Final", count: 2 }
    ]
  };

  const gates = {
    documents: {
      module: "people",
      title: "Document vault",
      lede: "A register of every document held against an employee file, with expiry dates, verification state and a verifier on record.",
      features: ["Document types with required and optional flags", "Expiry alerts at 30 days and after expiry", "Verification state and verifier", "Uploads held beside the employee file", "Permissioned access to restricted documents"],
      closest: "employee",
      closestLabel: "Open the employee file"
    },
    exits: {
      module: "people",
      title: "Exits and clearance",
      lede: "Record a resignation, track the notice period and last working date, and close the clearance checklist before the full-and-final settlement.",
      features: ["Resignation and exit register", "Notice period and last working date", "Department clearance checklist", "Exit interview notes", "Hand-off to the full-and-final settlement"],
      closest: "employees",
      closestLabel: "Open the employee register"
    },
    approvals: {
      module: "people",
      title: "Approvals",
      lede: "One inbox for leave, attendance corrections and settlements, with the ordered approval chain and the request payload on one screen.",
      features: ["Entity and status filters", "Ordered approval chain", "Approve, reject or delegate", "Request payload before deciding", "Decision history per request"],
      closest: "leave",
      closestLabel: "Open leave requests"
    },
    shift: {
      module: "time",
      title: "Shift allocation",
      lede: "Choose a period and the people, then set the shift for any day that needs one. A standing shift is shown apart from a day-level change.",
      features: ["Period and people picker", "One shift applied across a range", "Single-day overrides", "Standing shift versus changed day", "Printable allocation board"],
      closest: "attendance",
      closestLabel: "Open attendance"
    },
    regularization: {
      module: "time",
      title: "Attendance regularization",
      lede: "Correction requests keep the reason, the requested times and the approver, without overwriting the original punch.",
      features: ["Requested in and out times", "Reason on every request", "Pending, approved and rejected states", "Approver recorded per decision", "Filter by employee"],
      closest: "attendance",
      closestLabel: "Open attendance"
    },
    checkinout: {
      module: "time",
      title: "Check in and check out",
      lede: "Every device and manual punch in the period, grouped by employee, with the gap since the previous punch.",
      features: ["Device punches and manual entries", "Grouped by employee and date", "In and out tokens", "Gap since the previous punch", "Add a missed punch"],
      closest: "attendance",
      closestLabel: "Open attendance"
    },
    salarytypes: {
      module: "pay",
      title: "Salary types",
      lede: "The components pay is built from: basic pay, allowances, deductions and employer contributions, each marked fixed or variable.",
      features: ["Component name and description", "Fixed or variable", "Earning, deduction or employer direction", "Used across every slab", "Component count per structure"],
      closest: "salary",
      closestLabel: "Open salary"
    },
    tax: {
      module: "pay",
      title: "Tax declarations",
      lede: "Employee declarations by financial year, regime and section, with proofs and a section summary beside them.",
      features: ["Financial year and regime", "Declarations by section", "Proof status", "Section-wise summary", "Approval by the payroll team"],
      closest: "payroll",
      closestLabel: "Open payroll"
    },
    fullfinal: {
      module: "pay",
      title: "Full and final",
      lede: "Create and read a full-and-final settlement, with an approval gate before the settlement run is created.",
      features: ["Settlement statement", "Earnings, recoveries and dues", "Approval before the run", "Payslip and statutory files", "Linked to the exit record"],
      closest: "payroll",
      closestLabel: "Open payroll"
    },
    compliance: {
      module: "pay",
      title: "Compliance calendar",
      lede: "Scheduled statutory filings with open, overdue, due-soon and filed states, so the payroll month has a closing checklist.",
      features: ["PF ECR and ESI due dates", "Professional tax and LWF periods", "Form 138 quarterly return", "Overdue and due-soon states", "Filing status with a decision note"],
      closest: "payroll",
      closestLabel: "Open payroll"
    },
    schedule: {
      module: "hire",
      title: "Interview schedule",
      lede: "Scheduled interviews by date, candidate and round, with the interviewer and the stage the candidate is moving into.",
      features: ["Day and week views", "Candidate and round", "Interviewer assignment", "Stage movement", "Notes from each round"],
      closest: "candidates",
      closestLabel: "Open candidates"
    },
    selfservice: {
      module: "more",
      title: "Self service",
      lede: "The same record from the employee's side: own profile, payslips, leave, attendance and tax, plus the manager's team and approval queue.",
      features: ["My profile and reporting line", "My payslips", "My leave and attendance", "My tax declarations", "Team attendance and approvals"],
      closest: "payslip",
      closestLabel: "Open a payslip"
    },
    masters: {
      module: "more",
      title: "Master registers",
      lede: "Seventeen shared registers — department, designation, grade, shift, location, team and more — plus the single company record.",
      features: ["Agency, agent and contractor", "Branch, unit and location", "Department, sub-department and team", "Category, grade and group", "Shift, designation and employment type"],
      closest: "employees",
      closestLabel: "Open the employee register"
    },
    admin: {
      module: "more",
      title: "Admin",
      lede: "The rules underneath the product: accounts, roles, permission claims, the audit log, tenants and custom fields.",
      features: ["Users and role assignment", "Roles bundle permission claims", "Permission vocabulary", "Audit log with before-and-after values", "Tenants and custom fields"],
      closest: "dashboard",
      closestLabel: "Back to the dashboard"
    },
    assets: {
      module: "more",
      title: "Articles and files",
      lede: "A Markdown article manager with live preview, a knowledgebase reading mode, and a company file manager with folders and previews.",
      features: ["Markdown draft and live preview", "Categories and folders", "Knowledgebase reading mode", "Drag-and-drop file upload", "Register and gallery views"],
      closest: "dashboard",
      closestLabel: "Back to the dashboard"
    },
    settings: {
      module: "more",
      title: "Settings",
      lede: "Account profile, establishment statutory identities, documents, and the visual theme: five shells, preset palettes and dark mode.",
      features: ["Profile and password", "Establishments with PF, ESI, PT, LWF, TAN and PAN", "Five layout shells", "Preset and custom palettes", "Light and dark mode"],
      closest: "dashboard",
      closestLabel: "Back to the dashboard"
    }
  };

  const nav = [
    {
      key: "home", label: "Home", icon: "i-home", defaultScreen: "dashboard",
      screens: [{ key: "dashboard", label: "Dashboard", built: true }]
    },
    {
      key: "people", label: "People", icon: "i-users", defaultScreen: "employees",
      screens: [
        { key: "employees", label: "Employees", built: true },
        { key: "org", label: "Org chart", built: true },
        { key: "documents", label: "Document vault", gate: "documents" },
        { key: "exits", label: "Exits and clearance", gate: "exits" },
        { key: "approvals", label: "Approvals", gate: "approvals" }
      ]
    },
    {
      key: "time", label: "Time", icon: "i-clock", defaultScreen: "attendance",
      screens: [
        { key: "attendance", label: "Attendance", built: true },
        { key: "leave", label: "Leave", built: true },
        { key: "shift", label: "Shift allocation", gate: "shift" },
        { key: "regularization", label: "Regularization", gate: "regularization" },
        { key: "checkinout", label: "Check in / out", gate: "checkinout" }
      ]
    },
    {
      key: "pay", label: "Pay", icon: "i-wallet", defaultScreen: "salary",
      screens: [
        { key: "salary", label: "Salary", built: true },
        { key: "payroll", label: "Payroll", built: true },
        { key: "payslip", label: "Payslip", built: true },
        { key: "salarytypes", label: "Salary types", gate: "salarytypes" },
        { key: "tax", label: "Tax declarations", gate: "tax" },
        { key: "fullfinal", label: "Full and final", gate: "fullfinal" },
        { key: "compliance", label: "Compliance calendar", gate: "compliance" }
      ]
    },
    {
      key: "hire", label: "Hire", icon: "i-briefcase", defaultScreen: "candidates",
      screens: [
        { key: "candidates", label: "Candidates", built: true },
        { key: "schedule", label: "Interview schedule", gate: "schedule" }
      ]
    },
    {
      key: "more", label: "More", icon: "i-grid", defaultScreen: "masters",
      screens: [
        { key: "selfservice", label: "Self service", gate: "selfservice" },
        { key: "masters", label: "Master registers", gate: "masters" },
        { key: "admin", label: "Admin", gate: "admin" },
        { key: "assets", label: "Articles and files", gate: "assets" },
        { key: "settings", label: "Settings", gate: "settings" }
      ]
    }
  ];

  const screenMeta = {
    dashboard: { label: "Dashboard", module: "home", summary: "Today's attendance, decisions and workforce movement." },
    employees: { label: "Employees", module: "people", summary: "The employee register, first page of 200." },
    employee: { label: "Employee file", module: "people", summary: "One person's employment, personal, official and reporting record." },
    org: { label: "Org chart", module: "people", summary: "The reporting tree, read from the manager field." },
    leave: { label: "Leave", module: "time", summary: "Four requests waiting, and the 2026 leave year." },
    attendance: { label: "Attendance", module: "time", summary: "The processed register for 4 to 10 December." },
    salary: { label: "Salary", module: "pay", summary: "Five slabs built from ten components." },
    payroll: { label: "Payroll", module: "pay", summary: "Five runs, one locked." },
    payslip: { label: "Payslip", module: "pay", summary: "The November payslip for Arun Kumar Murugesan." },
    candidates: { label: "Candidates", module: "hire", summary: "Twenty-four candidates and their interview stages." },
    gate: { label: "Part of the full product", module: "more", summary: "A described screen from the full product." }
  };

  window.ONOFF_DEMO_DATA = Object.freeze({
    meta: {
      asOf: "2026-12-10T09:42:00+05:30",
      asOfLabel: "Thursday 10 December 2026",
      sample: true
    },
    company: COMPANY,
    employees: employees,
    dashboard: dashboard,
    leave: leave,
    attendance: attendance,
    salary: salary,
    payroll: payroll,
    payslip: payslip,
    candidates: candidates,
    gates: gates,
    nav: nav,
    screenMeta: screenMeta,
    months: MONTHS
  });
})();
