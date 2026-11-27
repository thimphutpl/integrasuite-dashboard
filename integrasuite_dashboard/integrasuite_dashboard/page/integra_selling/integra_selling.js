frappe.pages["integra-selling"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Selling",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Customer", "Customer"],
        ["Sales Orders", "Sales Order"],
        ["Delivery Notes", "Delivery Note"],
        ["Sales Invoices", "Sales Invoice"],
        ["Quotation", "Quotation"],
        ["Opportunity", "Opportunity"]
    ];

    const actions = [
        ["Sales Order", "Create sales order", "Sales Order", "cart", "blue"],
        ["Delivery Note", "Record delivery", "Delivery Note", "check", "green"],
        ["Sales Invoice", "Record invoice", "Sales Invoice", "file", "orange"],
        ["Quotation", "Create quotation", "Quotation", "mail", "teal"],
        ["Customer", "Create customer", "Customer", "users", "purple"]
    ];

    const root = $(`
        <div class="isell">
            <aside class="isell-nav">
                <h4>Selling Home</h4>
                <div class="isell-selected">Selling Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="isell-main">
                <section class="isell-banner">
                    <div class="isell-logo">${symbol("cart")}</div>
                    <div>
                        <div class="isell-brand">IntegraSuite Next ERP</div>
                        <h1>Selling Module</h1>
                        <p>Manage customers, sales orders, deliveries and sales invoices</p>
                    </div>
                    <div class="isell-art">${symbol("briefcase")}</div>
                </section>

                <div class="isell-note">Loading selling data…</div>
                <div class="isell-cards"></div>

                <div class="isell-middle">
                    <section class="isell-panel">
                        <h3>Quick Actions</h3>
                        <div class="isell-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" data-new="${esc(dt)}">
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="isell-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="isell-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="isell-bottom">
                    <section class="isell-panel">
                        <h3>Sales Order Trend</h3>
                        <p class="isell-muted">Last 30 days · submitted sales order value</p>
                        <div class="isell-chart"></div>
                    </section>

                    <section class="isell-panel">
                        <h3>Key Selling Summary</h3>
                        <div class="isell-summary"></div>
                    </section>

                    <section class="isell-panel">
                        <h3>Recent Sales Orders
                            <a href="#" data-list="Sales Order">View all</a>
                        </h3>
                        <div class="isell-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .isell{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .isell-main{min-width:0}
            .isell-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .isell-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .isell-nav a,.isell-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .isell-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .isell-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .isell-logo{color:#0fa5b3}.isell-logo .icon{width:45px;height:45px}
            .isell-brand{font-size:14px;font-weight:700}
            .isell-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .isell-banner p{font-size:12px;margin:0}
            .isell-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .isell-art .icon{width:58px;height:58px}
            .isell-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .isell-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .isell-card,.isell-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .isell-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .isell-card .icon{width:28px;height:28px}
            .isell-card label{font-size:11px;font-weight:700;margin:0}
            .isell-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .isell-card small{display:block;font-size:10px;color:var(--text-muted)}
            .isell-panel{padding:17px;min-width:0}
            .isell-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .isell-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .isell-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .isell-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .isell-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .isell-actions button:hover{filter:brightness(.97)}
            .isell-actions strong{font-size:11px}.isell-actions small{font-size:10px}
            .isell-actions .icon{width:25px;height:25px}
            .isell .blue{background:#edf5ff;color:#365cac}
            .isell .green{background:#edf8ee;color:#34834c}
            .isell .orange{background:#fff3e7;color:#c17d2e}
            .isell .teal{background:#ecf8f6;color:#25877a}
            .isell .purple{background:#f3efff;color:#7653bd}
            .isell-link{display:block;font-size:12px;margin:9px 0}
            .isell-link span{float:right}
            .isell-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .isell-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .isell-muted,.isell-empty{font-size:11px;color:var(--text-muted)}
            .isell-empty{padding:45px 5px;text-align:center}
            .isell-recent{overflow:auto}
            .isell-recent table{width:100%;font-size:11px}
            .isell-recent th,.isell-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .isell-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .isell-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .isell-cards{grid-template-columns:repeat(2,1fr)}
                .isell-bottom{grid-template-columns:1fr 1fr}
                .isell-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .isell{grid-template-columns:1fr}.isell-nav{display:none}
                .isell-middle,.isell-bottom{grid-template-columns:1fr}
                .isell-actions{grid-template-columns:repeat(2,1fr)}
                .isell-art{display:none}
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
        const container = root.find(".isell-chart").empty();

        if (!rows.length) {
            container.html('<div class="isell-empty">No submitted sales orders in the last 30 days</div>');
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
            <svg viewBox="0 0 500 190" role="img" aria-label="Sales order values by date">
                <text x="35" y="12" font-size="11" fill="currentColor">
                    Peak: ${esc(format_currency(max, currency))}
                </text>
                <line x1="30" y1="155" x2="490" y2="155" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".isell-note").text("Loading selling data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.selling_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Total Sales Orders", d.orders, "Submitted · all time", "cart", "#38a462"],
                ["Total Sales Order Value", money(d.value), "Company currency · all time", "income", "#e49a37"],
                ["Active Customers", d.suppliers ?? "Restricted", "Shared supplier masters", "users", "#38a462"],
                ["Pending Deliveries", d.pending, "Open orders not fully delivered", "package", "#e49a37"]
            ];

            root.find(".isell-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="isell-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="isell-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".isell-summary").html([
                ["Sales Orders This Month", d.month_orders],
                ["Completed Sales Orders · All Time", d.completed],
                ["Pending Delivery Orders", d.pending],
                ["Net Invoiced Sales This Month", d.purchases === null ? "Restricted" : money(d.purchases)]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".isell-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>Order No.</th><th>Customer</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.customer_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="isell-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="isell-empty">No sales orders yet</div>');

            render_chart(d.trend, d.currency);
            root.find(".isell-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".isell-note").text(
                "Could not load selling data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "Sales Order", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};