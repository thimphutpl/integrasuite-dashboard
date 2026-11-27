frappe.pages["integra-auction"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Auction",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Lot Cards", "Lot Card"],
        ["Auction Invoices", "Auction Invoice"],
        ["Growers", "Grower"],
        ["Bidders", "Bidder"],
        ["Party Registrations", "Party Registration"]
    ];

    const actions = [
        ["Lot Card", "Create lot card", "Lot Card", "package", "blue"],
        ["Auction Invoice", "Create invoice", "Auction Invoice", "file", "green"],
        ["Grower", "Register grower", "Grower", "users", "orange"],
        ["Bidder", "Register bidder", "Bidder", "users", "teal"],
        ["Party Registration", "Register party", "Party Registration", "file", "purple"]
    ];

    const root = $(`
        <div class="iauction">
            <aside class="iauction-nav">
                <h4>Auction Home</h4>
                <div class="iauction-selected">Auction Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="iauction-main">
                <section class="iauction-banner">
                    <div class="iauction-logo">${symbol("cart")}</div>
                    <div>
                        <div class="iauction-brand">IntegraSuite Next ERP</div>
                        <h1>Auction Module</h1>
                        <p>Manage lot cards, growers, bidders, registrations and auction invoices</p>
                    </div>
                    <div class="iauction-art">${symbol("briefcase")}</div>
                </section>

                <div class="iauction-note">Loading auction data…</div>
                <div class="iauction-cards"></div>

                <div class="iauction-middle">
                    <section class="iauction-panel">
                        <h3>Quick Actions</h3>
                        <div class="iauction-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" data-new="${esc(dt)}">
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="iauction-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="iauction-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="iauction-bottom">
                    <section class="iauction-panel">
                        <h3>Auction Invoice Trend</h3>
                        <p class="iauction-muted">Last 30 days · net submitted invoice value including returns</p>
                        <div class="iauction-chart"></div>
                    </section>

                    <section class="iauction-panel">
                        <h3>Auction Activity Summary</h3>
                        <div class="iauction-summary"></div>
                    </section>

                    <section class="iauction-panel">
                        <h3>Recent Auction Invoices
                            <a href="#" data-list="Auction Invoice">View all</a>
                        </h3>
                        <div class="iauction-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .iauction{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .iauction-main{min-width:0}
            .iauction-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .iauction-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .iauction-nav a,.iauction-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .iauction-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .iauction-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .iauction-logo{color:#0fa5b3}.iauction-logo .icon{width:45px;height:45px}
            .iauction-brand{font-size:14px;font-weight:700}
            .iauction-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .iauction-banner p{font-size:12px;margin:0}
            .iauction-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .iauction-art .icon{width:58px;height:58px}
            .iauction-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .iauction-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .iauction-card,.iauction-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .iauction-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .iauction-card .icon{width:28px;height:28px}
            .iauction-card label{font-size:11px;font-weight:700;margin:0}
            .iauction-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .iauction-card small{display:block;font-size:10px;color:var(--text-muted)}
            .iauction-panel{padding:17px;min-width:0}
            .iauction-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .iauction-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .iauction-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .iauction-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .iauction-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .iauction-actions button:hover{filter:brightness(.97)}
            .iauction-actions strong{font-size:11px}.iauction-actions small{font-size:10px}
            .iauction-actions .icon{width:25px;height:25px}
            .iauction .blue{background:#edf5ff;color:#365cac}
            .iauction .green{background:#edf8ee;color:#34834c}
            .iauction .orange{background:#fff3e7;color:#c17d2e}
            .iauction .teal{background:#ecf8f6;color:#25877a}
            .iauction .purple{background:#f3efff;color:#7653bd}
            .iauction-link{display:block;font-size:12px;margin:9px 0}
            .iauction-link span{float:right}
            .iauction-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .iauction-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .iauction-muted,.iauction-empty{font-size:11px;color:var(--text-muted)}
            .iauction-empty{padding:45px 5px;text-align:center}
            .iauction-recent{overflow:auto}
            .iauction-recent table{width:100%;font-size:11px}
            .iauction-recent th,.iauction-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .iauction-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .iauction-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .iauction-cards{grid-template-columns:repeat(2,1fr)}
                .iauction-bottom{grid-template-columns:1fr 1fr}
                .iauction-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .iauction{grid-template-columns:1fr}.iauction-nav{display:none}
                .iauction-middle,.iauction-bottom{grid-template-columns:1fr}
                .iauction-actions{grid-template-columns:repeat(2,1fr)}
                .iauction-art{display:none}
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
        const container = root.find(".iauction-chart").empty();

        if (!rows.length) {
            container.html('<div class="iauction-empty">No submitted auction invoices in the last 30 days</div>');
            return;
        }

        const values = rows.map(r => Number(r.value) || 0);
        const low = Math.min(0, ...values);
        const high = Math.max(0, ...values);
        const span = high - low || 1;
        const y = value => 20 + (high - value) / span * 130;
        const baseline = y(0);
        const slot = 450 / rows.length;
        const bars = rows.map((r, i) => {
            const value = values[i];
            const x = 35 + i * slot;
            const date = frappe.datetime.str_to_user(r.transaction_date);
            return `
                <rect x="${x}" y="${Math.min(y(value), baseline)}"
                    width="${slot * .65}" height="${Math.abs(y(value) - baseline)}"
                    rx="2" fill="${value < 0 ? "#d65c5c" : "#36aa6b"}">
                    <title>${esc(date)}: ${esc(format_currency(value, currency))} · ${Number(r.orders)} invoices</title>
                </rect>
                ${i % Math.max(1, Math.ceil(rows.length / 5)) === 0
                    ? `<text x="${x}" y="178" font-size="10" fill="currentColor">${esc(date.slice(0, 5))}</text>`
                    : ""}
            `;
        }).join("");

        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="Net auction invoice values by date">
                <line x1="30" y1="${baseline}" x2="490" y2="${baseline}" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".iauction-note").text("Loading auction data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.auction_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Lot Cards", d.lots ?? "Restricted",
                 "Submitted · company · all time", "package", "#38a462"],
                ["Net Invoice Value",
                 d.invoice_value === null ? "Restricted" : money(d.invoice_value),
                 "Submitted · includes returns · all time", "income", "#e49a37"],
                ["Active Growers", d.growers ?? "Restricted",
                 "Shared masters · permitted records", "users", "#38a462"],
                ["Active Bidders", d.bidders ?? "Restricted",
                 "Shared masters · permitted records", "users", "#e49a37"]
            ];

            root.find(".iauction-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="iauction-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="iauction-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".iauction-summary").html([
                ["Invoices This Month", d.month_invoices ?? "Restricted"],
                ["Net Invoice Value This Month",
                 d.month_value === null ? "Restricted" : money(d.month_value)],
                ["Draft Auction Invoices", d.drafts ?? "Restricted"],
                ["Submitted Party Registrations", d.registrations ?? "Restricted"]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".iauction-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>Invoice</th><th>Bidder</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.supplier_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="iauction-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="iauction-empty">No auction invoices yet</div>');

            if (d.invoice_access) {
                render_chart(d.trend, d.currency);
            } else {
                root.find(".iauction-chart, .iauction-recent")
                    .html('<div class="iauction-empty">Auction Invoice read access required</div>');
            }
            root.find(".iauction-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".iauction-note").text(
                "Could not load auction data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "Auction Invoice", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};