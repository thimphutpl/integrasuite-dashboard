frappe.pages["integra-fleet"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Fleet",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Equipment", "Equipment"],
        ["Vehicle Logbooks", "Vehicle Logbook"],
        ["Fuel Receipts", "POL Receive"],
        ["Repairs and Services", "Repair And Services"],
        ["Repair Invoices", "Repair And Service Invoice"],
        ["Hire Invoices", "Hire Charge Invoice"]
    ];

    const actions = [
        ["Equipment", "Register equipment", "Equipment", "package", "blue"],
        ["Vehicle Logbook", "Record usage", "Vehicle Logbook", "file", "green"],
        ["Fuel Receipt", "Record fuel received", "POL Receive", "income", "orange"],
        ["Repair and Service", "Create repair job", "Repair And Services", "check", "teal"],
        ["Hire Invoice", "Create hire invoice", "Hire Charge Invoice", "file", "purple"]
    ];

    const root = $(`
        <div class="ifleet">
            <aside class="ifleet-nav">
                <h4>Fleet Home</h4>
                <div class="ifleet-selected">Fleet Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="ifleet-main">
                <section class="ifleet-banner">
                    <div class="ifleet-logo">${symbol("cart")}</div>
                    <div>
                        <div class="ifleet-brand">IntegraSuite Next ERP</div>
                        <h1>Fleet Module</h1>
                        <p>Manage equipment, fuel receipts, maintenance, logbooks and hiring</p>
                    </div>
                    <div class="ifleet-art">${symbol("briefcase")}</div>
                </section>

                <div class="ifleet-note">Loading fleet data…</div>
                <div class="ifleet-cards"></div>

                <div class="ifleet-middle">
                    <section class="ifleet-panel">
                        <h3>Quick Actions</h3>
                        <div class="ifleet-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" data-new="${esc(dt)}">
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="ifleet-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="ifleet-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="ifleet-bottom">
                    <section class="ifleet-panel">
                        <h3>Fuel Receipt Value Trend</h3>
                        <p class="ifleet-muted">Last 30 days · submitted POL Receive amounts</p>
                        <div class="ifleet-chart"></div>
                    </section>

                    <section class="ifleet-panel">
                        <h3>Fleet Activity Summary</h3>
                        <div class="ifleet-summary"></div>
                    </section>

                    <section class="ifleet-panel">
                        <h3>Recent Fuel Receipts
                            <a href="#" data-list="POL Receive">View all</a>
                        </h3>
                        <div class="ifleet-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .ifleet{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .ifleet-main{min-width:0}
            .ifleet-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .ifleet-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .ifleet-nav a,.ifleet-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .ifleet-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .ifleet-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .ifleet-logo{color:#0fa5b3}.ifleet-logo .icon{width:45px;height:45px}
            .ifleet-brand{font-size:14px;font-weight:700}
            .ifleet-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .ifleet-banner p{font-size:12px;margin:0}
            .ifleet-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .ifleet-art .icon{width:58px;height:58px}
            .ifleet-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .ifleet-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .ifleet-card,.ifleet-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .ifleet-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .ifleet-card .icon{width:28px;height:28px}
            .ifleet-card label{font-size:11px;font-weight:700;margin:0}
            .ifleet-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .ifleet-card small{display:block;font-size:10px;color:var(--text-muted)}
            .ifleet-panel{padding:17px;min-width:0}
            .ifleet-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .ifleet-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .ifleet-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .ifleet-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .ifleet-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .ifleet-actions button:hover{filter:brightness(.97)}
            .ifleet-actions strong{font-size:11px}.ifleet-actions small{font-size:10px}
            .ifleet-actions .icon{width:25px;height:25px}
            .ifleet .blue{background:#edf5ff;color:#365cac}
            .ifleet .green{background:#edf8ee;color:#34834c}
            .ifleet .orange{background:#fff3e7;color:#c17d2e}
            .ifleet .teal{background:#ecf8f6;color:#25877a}
            .ifleet .purple{background:#f3efff;color:#7653bd}
            .ifleet-link{display:block;font-size:12px;margin:9px 0}
            .ifleet-link span{float:right}
            .ifleet-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .ifleet-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .ifleet-muted,.ifleet-empty{font-size:11px;color:var(--text-muted)}
            .ifleet-empty{padding:45px 5px;text-align:center}
            .ifleet-recent{overflow:auto}
            .ifleet-recent table{width:100%;font-size:11px}
            .ifleet-recent th,.ifleet-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .ifleet-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .ifleet-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .ifleet-cards{grid-template-columns:repeat(2,1fr)}
                .ifleet-bottom{grid-template-columns:1fr 1fr}
                .ifleet-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .ifleet{grid-template-columns:1fr}.ifleet-nav{display:none}
                .ifleet-middle,.ifleet-bottom{grid-template-columns:1fr}
                .ifleet-actions{grid-template-columns:repeat(2,1fr)}
                .ifleet-art{display:none}
            }
        </style>
    `);

    root.on("click", "[data-new]", function () {
        frappe.new_doc(this.dataset.new);
    });

    root.on("click", "[data-list]", function (event) {
        event.preventDefault();
        frappe.set_route("List", this.dataset.list);
    });

    function render_chart(rows, currency) {
        const container = root.find(".ifleet-chart").empty();

        if (!rows.length) {
            container.html('<div class="ifleet-empty">No submitted fuel receipts in the last 30 days</div>');
            return;
        }

        const max = Math.max(...rows.map(r => Number(r.value)), 1);
        const width = 450;
        const height = 135;
        const slot = width / rows.length;

        const bars = rows.map((r, i) => {
            const value = Number(r.value);
            const barHeight = Math.max(0, value / max * height);
            const x = 35 + i * slot;
            const date = frappe.datetime.str_to_user(r.transaction_date);

            return `
                <rect x="${x}" y="${155 - barHeight}"
                    width="${slot * 0.65}" height="${barHeight}"
                    rx="3" fill="#36aa6b">
                    <title>${esc(date)}: ${esc(format_currency(value, currency))} · ${Number(r.orders)} receipts</title>
                </rect>
                ${i % Math.max(1, Math.ceil(rows.length / 5)) === 0
                    ? `<text x="${x}" y="178" font-size="10" fill="currentColor">${esc(date.slice(0, 5))}</text>`
                    : ""}
            `;
        }).join("");

        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="Fuel receipt values by date">
                <text x="35" y="12" font-size="11" fill="currentColor">
                    Peak: ${esc(format_currency(max, currency))}
                </text>
                <line x1="30" y1="155" x2="490" y2="155" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".ifleet-note").text("Loading fleet data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.fleet_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Active Equipment", d.equipment ?? "Restricted",
                 "Enabled equipment · company", "package", "#38a462"],
                ["Fuel Receipt Value This Month",
                 d.fuel_value === null ? "Restricted" : money(d.fuel_value),
                 "Submitted POL Receive records", "income", "#e49a37"],
                ["Repair Invoice Value This Month",
                 d.repair_value === null ? "Restricted" : money(d.repair_value),
                 "Submitted repair invoices · grand total", "file", "#38a462"],
                ["Repairs In Process", d.open_repairs ?? "Restricted",
                 "Submitted repair jobs · all time", "check", "#e49a37"]
            ];

            root.find(".ifleet-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="ifleet-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="ifleet-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".ifleet-summary").html([
                ["Fuel Receipts This Month", d.fuel_count ?? "Restricted"],
                ["Completed Repairs · All Time", d.completed_repairs ?? "Restricted"],
                ["Repair Invoices This Month", d.repair_count ?? "Restricted"],
                ["Outstanding Hire Invoices · All Time",
                 d.hire_outstanding === null ? "Restricted" : money(d.hire_outstanding)]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".ifleet-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>Receipt</th><th>Equipment</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.supplier_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="ifleet-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="ifleet-empty">No fuel receipts yet</div>');

            if (d.fuel_access) {
                render_chart(d.trend, d.currency);
            } else {
                root.find(".ifleet-chart, .ifleet-recent")
                    .html('<div class="ifleet-empty">POL Receive read access required</div>');
            }
            root.find(".ifleet-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".ifleet-note").text(
                "Could not load fleet data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "POL Receive", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};