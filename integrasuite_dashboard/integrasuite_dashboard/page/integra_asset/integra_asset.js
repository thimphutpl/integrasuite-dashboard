frappe.pages["integra-asset"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Asset",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Assets", "Asset"],
        ["Asset Categories", "Asset Category"],
        ["Asset Movements", "Asset Movement"],
        ["Asset Maintenance", "Asset Maintenance"],
        ["Asset Repairs", "Asset Repair"],
        ["Asset Value Adjustments", "Asset Value Adjustment"]
    ];

    const actions = [
        ["Asset", "Register asset", "Asset", "package", "blue"],
        ["Asset Movement", "Move asset", "Asset Movement", "file", "green"],
        ["Asset Maintenance", "Plan maintenance", "Asset Maintenance", "check", "orange"],
        ["Asset Repair", "Record repair", "Asset Repair", "file", "teal"],
        ["Asset Category", "Create category", "Asset Category", "briefcase", "purple"]
    ];

    const root = $(`
        <div class="iasset">
            <aside class="iasset-nav">
                <h4>Asset Home</h4>
                <div class="iasset-selected">Asset Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="iasset-main">
                <section class="iasset-banner">
                    <div class="iasset-logo">${symbol("cart")}</div>
                    <div>
                        <div class="iasset-brand">IntegraSuite Next ERP</div>
                        <h1>Asset Module</h1>
                        <p>Manage assets, total asset costs, movements, maintenance and repairs</p>
                    </div>
                    <div class="iasset-art">${symbol("briefcase")}</div>
                </section>

                <div class="iasset-note">Loading asset data…</div>
                <div class="iasset-cards"></div>

                <div class="iasset-middle">
                    <section class="iasset-panel">
                        <h3>Quick Actions</h3>
                        <div class="iasset-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" data-new="${esc(dt)}">
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="iasset-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="iasset-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="iasset-bottom">
                    <section class="iasset-panel">
                        <h3>Asset Acquisition Trend</h3>
                        <p class="iasset-muted">Last 30 days · total asset cost of submitted assets</p>
                        <div class="iasset-chart"></div>
                    </section>

                    <section class="iasset-panel">
                        <h3>Key Asset Summary</h3>
                        <div class="iasset-summary"></div>
                    </section>

                    <section class="iasset-panel">
                        <h3>Recent Assets
                            <a href="#" data-list="Asset">View all</a>
                        </h3>
                        <div class="iasset-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .iasset{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .iasset-main{min-width:0}
            .iasset-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .iasset-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .iasset-nav a,.iasset-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .iasset-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .iasset-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .iasset-logo{color:#0fa5b3}.iasset-logo .icon{width:45px;height:45px}
            .iasset-brand{font-size:14px;font-weight:700}
            .iasset-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .iasset-banner p{font-size:12px;margin:0}
            .iasset-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .iasset-art .icon{width:58px;height:58px}
            .iasset-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .iasset-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .iasset-card,.iasset-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .iasset-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .iasset-card .icon{width:28px;height:28px}
            .iasset-card label{font-size:11px;font-weight:700;margin:0}
            .iasset-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .iasset-card small{display:block;font-size:10px;color:var(--text-muted)}
            .iasset-panel{padding:17px;min-width:0}
            .iasset-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .iasset-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .iasset-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .iasset-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .iasset-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .iasset-actions button:hover{filter:brightness(.97)}
            .iasset-actions strong{font-size:11px}.iasset-actions small{font-size:10px}
            .iasset-actions .icon{width:25px;height:25px}
            .iasset .blue{background:#edf5ff;color:#365cac}
            .iasset .green{background:#edf8ee;color:#34834c}
            .iasset .orange{background:#fff3e7;color:#c17d2e}
            .iasset .teal{background:#ecf8f6;color:#25877a}
            .iasset .purple{background:#f3efff;color:#7653bd}
            .iasset-link{display:block;font-size:12px;margin:9px 0}
            .iasset-link span{float:right}
            .iasset-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .iasset-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .iasset-muted,.iasset-empty{font-size:11px;color:var(--text-muted)}
            .iasset-empty{padding:45px 5px;text-align:center}
            .iasset-recent{overflow:auto}
            .iasset-recent table{width:100%;font-size:11px}
            .iasset-recent th,.iasset-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .iasset-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .iasset-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .iasset-cards{grid-template-columns:repeat(2,1fr)}
                .iasset-bottom{grid-template-columns:1fr 1fr}
                .iasset-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .iasset{grid-template-columns:1fr}.iasset-nav{display:none}
                .iasset-middle,.iasset-bottom{grid-template-columns:1fr}
                .iasset-actions{grid-template-columns:repeat(2,1fr)}
                .iasset-art{display:none}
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
        const container = root.find(".iasset-chart").empty();

        if (!rows.length) {
            container.html('<div class="iasset-empty">No submitted assets purchased in the last 30 days</div>');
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
                    <title>${esc(date)}: ${esc(format_currency(value, currency))} · ${Number(r.orders)} assets</title>
                </rect>
                ${i % Math.max(1, Math.ceil(rows.length / 5)) === 0
                    ? `<text x="${x}" y="178" font-size="10" fill="currentColor">${esc(date.slice(0, 5))}</text>`
                    : ""}
            `;
        }).join("");

        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="Asset total asset costs by date">
                <text x="35" y="12" font-size="11" fill="currentColor">
                    Peak: ${esc(format_currency(max, currency))}
                </text>
                <line x1="30" y1="155" x2="490" y2="155" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".iasset-note").text("Loading asset data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.asset_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Total Assets", d.orders, "Submitted · all time", "cart", "#38a462"],
                ["Total Asset Cost", money(d.value), "Company currency · all time", "income", "#e49a37"],
                ["Draft Assets", d.suppliers ?? "Restricted", "Awaiting submission", "users", "#38a462"],
                ["Submitted Status", d.pending, "Assets with status Submitted", "package", "#e49a37"]
            ];

            root.find(".iasset-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="iasset-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="iasset-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".iasset-summary").html([
                ["Assets Purchased This Month", d.month_orders],
                ["Fully Depreciated Assets", d.completed],
                ["Assets with Submitted Status", d.pending],
                ["Total Asset Cost This Month", d.purchases === null ? "Restricted" : money(d.purchases)]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".iasset-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>Asset No.</th><th>Asset Name</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.supplier_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="iasset-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="iasset-empty">No assets yet</div>');

            render_chart(d.trend, d.currency);
            root.find(".iasset-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".iasset-note").text(
                "Could not load asset data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "Asset", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};