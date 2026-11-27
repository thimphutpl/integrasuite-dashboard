frappe.pages["integra-hr"].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper, title: "HR", single_column: true
    });
    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const icon = name => frappe.utils.icon(name, "md");
    const links = [
        ["Employee", "employee"], ["Attendance", "attendance"],
        ["Leave", "leave-application"], ["Payroll", "payroll-entry"],
        ["Recruitment", "job-opening"], ["Appraisal", "appraisal"],
        ["Training", "training-event"], ["Settings", "hr-settings"]
    ];
    const actions = [
        ["Add Employee", "Create new employee", "employee", "users", "blue"],
        ["Mark Attendance", "Daily attendance", "attendance", "check", "green"],
        ["Apply Leave", "Request leave", "leave-application", "heart", "orange"],
        ["Process Payroll", "Create payroll entry", "payroll-entry", "income", "teal"],
        ["HR Reports", "Monthly attendance", "report", "chart", "purple"]
    ];
    const root = $(`
      <div class="ihr">
        <aside class="ihr-nav">
          <div class="ihr-nav-title">HR Home</div>
          <div class="ihr-selected">HR Dashboard</div>
          ${links.map(([label, route]) => `<a href="/desk/${route}">${esc(label)}</a>`).join("")}
        </aside>
        <main class="ihr-main">
          <section class="ihr-banner">
            <div class="ihr-brand">⬡</div>
            <div><div class="ihr-eyebrow">IntegraSuite Next ERP</div>
              <h1>HR Module</h1>
              <p>Manage employees, attendance, leave, payroll and workforce performance</p>
            </div>
            <div class="ihr-banner-art">${icon("users")}</div>
          </section>
          <div class="ihr-message">Loading HR data…</div>
          <section class="ihr-kpis"></section>
          <div class="ihr-middle">
            <section class="ihr-panel">
              <h3>⚡ Quick Actions</h3>
              <div class="ihr-actions">
                ${actions.map(([label, sub, route, symbol, color]) => `
                  <button class="ihr-action ${color}" data-route="${route}">
                    ${icon(symbol)}<strong>${label}</strong><small>${sub}</small>
                  </button>`).join("")}
              </div>
            </section>
            <section class="ihr-panel">
              <h3>Module Navigation</h3>
              ${links.slice(0, 6).map(([label, route]) =>
                `<a class="ihr-module" href="/desk/${route}">${esc(label)} <span>›</span></a>`
              ).join("")}
            </section>
          </div>
          <div class="ihr-bottom">
            <section class="ihr-panel">
              <h3>Attendance Trend <small>Last 30 days · present employees</small></h3>
              <div class="ihr-chart"></div>
            </section>
            <section class="ihr-panel">
              <h3>Key HR Summary</h3>
              <div class="ihr-summary"></div>
            </section>
            <section class="ihr-panel">
              <h3>Recent Leave Applications
                <a href="/desk/leave-application">View all</a>
              </h3>
              <div class="ihr-leaves"></div>
            </section>
          </div>
        </main>
      </div>`).appendTo(page.main);

    $(`<style>
      .ihr{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px;color:var(--text-color)}
      .ihr-nav{padding:16px 10px;border-right:1px solid var(--border-color)}
      .ihr-nav-title{font-weight:750;margin-bottom:20px}
      .ihr-nav a,.ihr-selected{display:block;padding:10px 12px;margin:3px 0;border-radius:8px;font-size:13px}
      .ihr-selected{background:#e2f3fb;color:#145675;font-weight:700}
      .ihr-main{min-width:0}
      .ihr-banner{display:flex;align-items:center;gap:18px;padding:24px;background:linear-gradient(115deg,#f6fbff 65%,#e5f3e5 65%);border:1px solid #e4eaf0;border-radius:15px;color:#14283c}
      .ihr-brand{font-size:58px;color:#13a8b4;line-height:1}
      .ihr-eyebrow{font-weight:700;font-size:14px}
      .ihr-banner h1{font-size:30px;font-weight:800;margin:3px 0}
      .ihr-banner p{font-size:12px;margin:0}
      .ihr-banner-art{margin-left:auto;padding:15px 28px;color:#39975a}
      .ihr-banner-art .icon{width:65px;height:65px}
      .ihr-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0}
      .ihr-card,.ihr-panel{background:var(--card-bg);border:1px solid var(--border-color);border-radius:13px;box-shadow:0 2px 4px #172b4d06}
      .ihr-card{display:flex;align-items:center;gap:12px;padding:18px 14px}
      .ihr-card .icon{width:27px;height:27px}
      .ihr-card label{font-size:11px;font-weight:700;margin:0}
      .ihr-value{font-size:23px;font-weight:800;line-height:1.4;overflow-wrap:anywhere}
      .ihr-card small{display:block;font-size:10px;color:var(--text-muted)}
      .ihr-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
      .ihr-panel{padding:15px;min-width:0}
      .ihr-panel h3{font-size:14px;font-weight:750;margin:0 0 14px}
      .ihr-panel h3 small{display:block;font-size:10px;font-weight:400;color:var(--text-muted);margin-top:5px}
      .ihr-panel h3 a{float:right;font-size:11px;color:#367ace}
      .ihr-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
      .ihr-action{border:0;border-radius:10px;padding:14px 5px;cursor:pointer;display:flex;align-items:center;flex-direction:column;gap:7px}
      .ihr-action:hover{filter:brightness(.97);transform:translateY(-1px)}
      .ihr-action strong{font-size:11px}.ihr-action small{font-size:10px}
      .ihr-action .icon{width:24px;height:24px}
      .blue{background:#edf5ff;color:#3658a8}.green{background:#edf8ef;color:#298248}
      .orange{background:#fff5e9;color:#c17a27}.teal{background:#edf8f7;color:#258477}
      .purple{background:#f3efff;color:#7151bb}
      .ihr-module{display:block;font-size:12px;margin:7px 0}.ihr-module span{float:right;color:var(--text-muted)}
      .ihr-bottom{display:grid;grid-template-columns:1.2fr .8fr 1.2fr;gap:12px}
      .ihr-summary div{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--border-color);font-size:12px}
      .ihr-leaves{overflow:auto}.ihr-leaves table{width:100%;font-size:11px}
      .ihr-leaves th,.ihr-leaves td{padding:9px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
      .ihr-badge{padding:3px 7px;border-radius:20px;background:#f2f3f5;color:#56616b}
      .ihr-badge.approved{background:#e6f7e9;color:#278345}
      .ihr-badge.open{background:#fff4cc;color:#90720c}
      .ihr-badge.rejected{background:#ffe8e8;color:#b33e3e}
      .ihr-empty{padding:28px 5px;text-align:center;color:var(--text-muted);font-size:12px}
      .ihr-message{font-size:12px;margin:10px 0;color:var(--text-muted)}
      @media(max-width:1200px){.ihr-bottom{grid-template-columns:1fr 1fr}.ihr-bottom>section:last-child{grid-column:1/-1}.ihr-kpis{grid-template-columns:repeat(2,1fr)}}
      @media(max-width:800px){.ihr{grid-template-columns:1fr}.ihr-nav{display:none}.ihr-middle,.ihr-bottom{grid-template-columns:1fr}.ihr-actions{grid-template-columns:repeat(2,1fr)}.ihr-banner-art{display:none}.ihr-banner{padding:18px}.ihr-brand{font-size:40px}}
    </style>`).appendTo(root);

    root.on("click", "[data-route]", function() {
        const route = this.dataset.route;
        if (route === "report") {
            frappe.set_route("query-report", "Monthly Attendance Sheet");
        } else {
            frappe.new_doc(frappe.model.unscrub(route.replaceAll("-", "_")));
        }
    });

    async function refresh() {
        root.find(".ihr-message").text("Loading HR data…");
        try {
            const response = await frappe.call({
                method: "integrasuite_dashboard.hr_dashboard.get_data"
            });
            const d = response.message;
            const money = d.payroll === null ? "Restricted" :
                d.payroll.length ? d.payroll.map(x => esc(format_currency(x.total, x.currency))).join("<br>") : "0";
            const cards = [
                ["Total Employees", d.employees, "Active employees", "users", "#3aa357"],
                ["On Leave Today", d.leave, "Approved leave", "calendar", "#e99b31"],
                ["Attendance Today", d.attendance === null ? "—" : d.attendance + "%", `Present: ${d.present} / ${d.employees}`, "check", "#3aa357"],
                ["Payroll This Month", money, "Submitted slips · net pay · start date in this month", "income", "#e99b31"]
            ];
            root.find(".ihr-kpis").html(cards.map(([label, value, sub, symbol, color]) =>
                `<div class="ihr-card"><span style="color:${color}">${icon(symbol)}</span>
                <div><label>${label}</label><div class="ihr-value">${value}</div><small>${esc(sub)}</small></div></div>`
            ).join(""));
            root.find(".ihr-summary").html([
                ["New Joins This Month", d.joins],
                ["Relieving This Month", d.exits],
                ["Leave Applications This Month", d.applications],
                ["Open Leave Applications", d.pending],
                ["Training Events This Month", d.training]
            ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join(""));
            root.find(".ihr-leaves").html(d.recent.length ? `
                <table><thead><tr><th>Leave ID</th><th>Employee</th><th>Leave Type</th><th>Status</th></tr></thead>
                <tbody>${d.recent.map(r => `<tr>
                  <td><a href="/desk/leave-application/${encodeURIComponent(r.name)}">${esc(r.name)}</a></td>
                  <td>${esc(r.employee_name)}</td><td>${esc(r.leave_type)}</td>
                  <td><span class="ihr-badge ${["Approved","Open","Rejected"].includes(r.status) ? r.status.toLowerCase() : ""}">${esc(r.status)}</span></td>
                </tr>`).join("")}</tbody></table>` :
                '<div class="ihr-empty">No leave applications yet</div>');
            const chart = root.find(".ihr-chart").empty();
            if (d.trend.length) {
                await frappe.require("frappe-charts.bundle.js");
                new frappe.Chart(chart[0], {
                    type: "line", height: 210, colors: ["#36ad6a"],
                    data: {
                        labels: d.trend.map(r => frappe.datetime.str_to_user(r.attendance_date)),
                        datasets: [{name: "Present employees", values: d.trend.map(r => r.total)}]
                    },
                    lineOptions: {hideDots: 0, dotSize: 5, regionFill: 0}
                });
            } else {
                chart.html('<div class="ihr-empty">Attendance chart will appear after attendance is recorded</div>');
            }
            root.find(".ihr-message").text("Live data · Records available to your user · Refresh to update");
        } catch (error) {
            root.find(".ihr-message").text("Could not load HR data. Check the error message and confirm HRMS installation completed.");
            console.error(error);
        }
    }
    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};
