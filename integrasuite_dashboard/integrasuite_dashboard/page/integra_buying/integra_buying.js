frappe.pages["integra-buying"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Buying",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Supplier", "Supplier"],
        ["Purchase Orders", "Purchase Order"],
        ["Purchase Receipts", "Purchase Receipt"],
        ["Purchase Invoices", "Purchase Invoice"],
        ["Request for Quotation", "Request for Quotation"],
        ["Supplier Quotation", "Supplier Quotation"]
    ];

    const actions = [
        ["Purchase Order", "Create PO", "Purchase Order", "cart", "blue"],
        ["Purchase Receipt", "Record receipt", "Purchase Receipt", "check", "green"],
        ["Purchase Invoice", "Record invoice", "Purchase Invoice", "file", "orange"],
        ["Request for Quotation", "Create RFQ", "Request for Quotation", "mail", "teal"],
        ["Supplier", "Create supplier", "Supplier", "users", "purple"]
    ];

    const root = $(`
        <div class="ibuy">
            <aside class="ibuy-nav">
                <h4>Buying Home</h4>
                <div class="ibuy-selected">Buying Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="ibuy-main">
                <section class="ibuy-banner">
                    <div class="ibuy-logo">${symbol("cart")}</div>
                    <div>
                        <div class="ibuy-brand">IntegraSuite Next ERP</div>
                        <h1>Buying Module</h1>
                        <p>Manage procurement, suppliers, purchase orders and purchasing operations</p>
                    </div>
                    <div class="ibuy-art">${symbol("briefcase")}</div>
                </section>

                <div class="ibuy-note">Loading buying data…</div>
                <div class="ibuy-cards"></div>

                <div class="ibuy-middle">
                    <section class="ibuy-panel">
                        <h3>Quick Actions</h3>
                        <div class="ibuy-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" data-new="${esc(dt)}">
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="ibuy-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="ibuy-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="ibuy-bottom">
                    <section class="ibuy-panel">
                        <h3>Purchase Order Trend</h3>
                        <p class="ibuy-muted">Last 30 days · submitted PO value</p>
                        <div class="ibuy-chart"></div>
                    </section>

                    <section class="ibuy-panel">
                        <h3>Key Buying Summary</h3>
                        <div class="ibuy-summary"></div>
                    </section>

                    <section class="ibuy-panel">
                        <h3>Recent Purchase Orders
                            <a href="#" data-list="Purchase Order">View all</a>
                        </h3>
                        <div class="ibuy-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .ibuy{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .ibuy-main{min-width:0}
            .ibuy-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .ibuy-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .ibuy-nav a,.ibuy-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .ibuy-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .ibuy-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .ibuy-logo{color:#0fa5b3}.ibuy-logo .icon{width:45px;height:45px}
            .ibuy-brand{font-size:14px;font-weight:700}
            .ibuy-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .ibuy-banner p{font-size:12px;margin:0}
            .ibuy-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .ibuy-art .icon{width:58px;height:58px}
            .ibuy-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .ibuy-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .ibuy-card,.ibuy-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .ibuy-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .ibuy-card .icon{width:28px;height:28px}
            .ibuy-card label{font-size:11px;font-weight:700;margin:0}
            .ibuy-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .ibuy-card small{display:block;font-size:10px;color:var(--text-muted)}
            .ibuy-panel{padding:17px;min-width:0}
            .ibuy-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .ibuy-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .ibuy-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .ibuy-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .ibuy-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .ibuy-actions button:hover{filter:brightness(.97)}
            .ibuy-actions strong{font-size:11px}.ibuy-actions small{font-size:10px}
            .ibuy-actions .icon{width:25px;height:25px}
            .ibuy .blue{background:#edf5ff;color:#365cac}
            .ibuy .green{background:#edf8ee;color:#34834c}
            .ibuy .orange{background:#fff3e7;color:#c17d2e}
            .ibuy .teal{background:#ecf8f6;color:#25877a}
            .ibuy .purple{background:#f3efff;color:#7653bd}
            .ibuy-link{display:block;font-size:12px;margin:9px 0}
            .ibuy-link span{float:right}
            .ibuy-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .ibuy-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .ibuy-muted,.ibuy-empty{font-size:11px;color:var(--text-muted)}
            .ibuy-empty{padding:45px 5px;text-align:center}
            .ibuy-recent{overflow:auto}
            .ibuy-recent table{width:100%;font-size:11px}
            .ibuy-recent th,.ibuy-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .ibuy-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .ibuy-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .ibuy-cards{grid-template-columns:repeat(2,1fr)}
                .ibuy-bottom{grid-template-columns:1fr 1fr}
                .ibuy-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .ibuy{grid-template-columns:1fr}.ibuy-nav{display:none}
                .ibuy-middle,.ibuy-bottom{grid-template-columns:1fr}
                .ibuy-actions{grid-template-columns:repeat(2,1fr)}
                .ibuy-art{display:none}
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
        const container = root.find(".ibuy-chart").empty();

        if (!rows.length) {
            container.html('<div class="ibuy-empty">No submitted purchase orders in the last 30 days</div>');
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
                    <title>${esc(date)}: ${esc(format_currency(value, currency))} · ${Number(r.orders)} orders</title>
                </rect>
                ${i % Math.max(1, Math.ceil(rows.length / 5)) === 0
                    ? `<text x="${x}" y="178" font-size="10" fill="currentColor">${esc(date.slice(0, 5))}</text>`
                    : ""}
            `;
        }).join("");

        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="Purchase order values by date">
                <text x="35" y="12" font-size="11" fill="currentColor">
                    Peak: ${esc(format_currency(max, currency))}
                </text>
                <line x1="30" y1="155" x2="490" y2="155" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".ibuy-note").text("Loading buying data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.buying_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Total Purchase Orders", d.orders, "Submitted · all time", "cart", "#38a462"],
                ["Total PO Value", money(d.value), "Company currency · all time", "income", "#e49a37"],
                ["Active Suppliers", d.suppliers ?? "Restricted", "Shared supplier masters", "users", "#38a462"],
                ["Pending Receipts", d.pending, "Open orders not fully received", "package", "#e49a37"]
            ];

            root.find(".ibuy-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="ibuy-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="ibuy-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".ibuy-summary").html([
                ["POs This Month", d.month_orders],
                ["Completed POs · All Time", d.completed],
                ["Pending Receipt Orders", d.pending],
                ["Invoiced Purchases This Month", d.purchases === null ? "Restricted" : money(d.purchases)]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".ibuy-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>PO No.</th><th>Supplier</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.supplier_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="ibuy-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="ibuy-empty">No purchase orders yet</div>');

            render_chart(d.trend, d.currency);
            root.find(".ibuy-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".ibuy-note").text(
                "Could not load buying data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "Purchase Order", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};