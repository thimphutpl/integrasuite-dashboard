frappe.pages["integra-budget"].on_page_load = function (wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Budget",
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const symbol = name => frappe.utils.icon(name, "md");

    const navigation = [
        ["Budgets", "Budget"],
        ["Committed Budgets", "Committed Budget"],
        ["Consumed Budgets", "Consumed Budget"],
        ["Supplementary Budgets", "Supplementary Budget"],
        ["Budget Reappropriations", "Budget Reappropiation"],
        ["Budget Types", "Budget Type"]
    ];

    const actions = [
        ["Budget", "Create budget", "Budget", "file", "blue"],
        ["Supplementary Budget", "Add supplementary budget", "Supplementary Budget", "income", "green"],
        ["Reappropriation", "Transfer budget", "Budget Reappropiation", "file", "orange"],
        ["Consumed Budget", "View consumption", "Consumed Budget", "check", "teal"],
        ["Committed Budget", "View commitments", "Committed Budget", "briefcase", "purple"]
    ];

    const root = $(`
        <div class="ibudget">
            <aside class="ibudget-nav">
                <h4>Budget Home</h4>
                <div class="ibudget-selected">Budget Dashboard</div>
                ${navigation.map(([label, dt]) => `
                    <a href="#" data-list="${esc(dt)}">${esc(label)}</a>
                `).join("")}
            </aside>

            <main class="ibudget-main">
                <section class="ibudget-banner">
                    <div class="ibudget-logo">${symbol("cart")}</div>
                    <div>
                        <div class="ibudget-brand">IntegraSuite Next ERP</div>
                        <h1>Budget Module</h1>
                        <p>Monitor budget commitments, consumption, supplementary budgets and transfers</p>
                    </div>
                    <div class="ibudget-art">${symbol("briefcase")}</div>
                </section>

                <div class="ibudget-note">Loading budget data…</div>
                <div class="ibudget-cards"></div>

                <div class="ibudget-middle">
                    <section class="ibudget-panel">
                        <h3>Quick Actions</h3>
                        <div class="ibudget-actions">
                            ${actions.map(([label, sub, dt, icon, color]) => `
                                <button class="${color}" ${["Consumed Budget", "Committed Budget"].includes(dt) ? `data-list="${esc(dt)}"` : `data-new="${esc(dt)}"`}>
                                    ${symbol(icon)}
                                    <strong>${label}</strong>
                                    <small>${sub}</small>
                                </button>
                            `).join("")}
                        </div>
                    </section>

                    <section class="ibudget-panel">
                        <h3>Module Navigation</h3>
                        ${navigation.map(([label, dt]) => `
                            <a class="ibudget-link" href="#" data-list="${esc(dt)}">
                                ${label}<span>›</span>
                            </a>
                        `).join("")}
                    </section>
                </div>

                <div class="ibudget-bottom">
                    <section class="ibudget-panel">
                        <h3>Budget Consumption Trend</h3>
                        <p class="ibudget-muted">Last 30 days · submitted consumption amounts</p>
                        <div class="ibudget-chart"></div>
                    </section>

                    <section class="ibudget-panel">
                        <h3>Budget Activity Summary</h3>
                        <div class="ibudget-summary"></div>
                    </section>

                    <section class="ibudget-panel">
                        <h3>Recent Budget Consumption
                            <a href="#" data-list="Consumed Budget">View all</a>
                        </h3>
                        <div class="ibudget-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`
        <style>
            .ibudget{display:grid;grid-template-columns:165px minmax(0,1fr);gap:18px}
            .ibudget-main{min-width:0}
            .ibudget-nav{padding:18px 10px;border-right:1px solid var(--border-color)}
            .ibudget-nav h4{font-size:15px;font-weight:750;margin-bottom:22px}
            .ibudget-nav a,.ibudget-selected{display:block;padding:11px 12px;margin:5px 0;border-radius:8px;font-size:12px}
            .ibudget-selected{background:#e3f3fb;color:#225e79;font-weight:700}
            .ibudget-banner{display:flex;align-items:center;gap:18px;padding:25px;border:1px solid var(--border-color);border-radius:15px;background:linear-gradient(115deg,#f5fbff 68%,#f5e9d4 68%);color:#172b3b}
            .ibudget-logo{color:#0fa5b3}.ibudget-logo .icon{width:45px;height:45px}
            .ibudget-brand{font-size:14px;font-weight:700}
            .ibudget-banner h1{font-size:30px;font-weight:800;margin:3px 0}
            .ibudget-banner p{font-size:12px;margin:0}
            .ibudget-art{margin-left:auto;padding:12px 25px;color:#b58335}
            .ibudget-art .icon{width:58px;height:58px}
            .ibudget-note{font-size:12px;color:var(--text-muted);margin:12px 0}
            .ibudget-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
            .ibudget-card,.ibudget-panel{border:1px solid var(--border-color);background:var(--card-bg);border-radius:13px;box-shadow:0 2px 5px #17334d05}
            .ibudget-card{display:flex;gap:12px;align-items:center;padding:20px 15px}
            .ibudget-card .icon{width:28px;height:28px}
            .ibudget-card label{font-size:11px;font-weight:700;margin:0}
            .ibudget-number{font-size:23px;font-weight:800;overflow-wrap:anywhere}
            .ibudget-card small{display:block;font-size:10px;color:var(--text-muted)}
            .ibudget-panel{padding:17px;min-width:0}
            .ibudget-panel h3{font-size:14px;font-weight:750;margin:0 0 15px}
            .ibudget-panel h3 a{float:right;font-size:11px;color:#397dcc}
            .ibudget-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
            .ibudget-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
            .ibudget-actions button{display:flex;flex-direction:column;align-items:center;gap:8px;border:0;border-radius:10px;padding:18px 6px;cursor:pointer}
            .ibudget-actions button:hover{filter:brightness(.97)}
            .ibudget-actions strong{font-size:11px}.ibudget-actions small{font-size:10px}
            .ibudget-actions .icon{width:25px;height:25px}
            .ibudget .blue{background:#edf5ff;color:#365cac}
            .ibudget .green{background:#edf8ee;color:#34834c}
            .ibudget .orange{background:#fff3e7;color:#c17d2e}
            .ibudget .teal{background:#ecf8f6;color:#25877a}
            .ibudget .purple{background:#f3efff;color:#7653bd}
            .ibudget-link{display:block;font-size:12px;margin:9px 0}
            .ibudget-link span{float:right}
            .ibudget-bottom{display:grid;grid-template-columns:1.15fr .85fr 1.25fr;gap:12px}
            .ibudget-summary div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-color);font-size:12px}
            .ibudget-muted,.ibudget-empty{font-size:11px;color:var(--text-muted)}
            .ibudget-empty{padding:45px 5px;text-align:center}
            .ibudget-recent{overflow:auto}
            .ibudget-recent table{width:100%;font-size:11px}
            .ibudget-recent th,.ibudget-recent td{padding:10px 5px;border-bottom:1px solid var(--border-color);white-space:nowrap}
            .ibudget-status{background:#eef4f8;border-radius:12px;padding:4px 7px}
            .ibudget-chart svg{width:100%;height:195px}
            @media(max-width:1200px){
                .ibudget-cards{grid-template-columns:repeat(2,1fr)}
                .ibudget-bottom{grid-template-columns:1fr 1fr}
                .ibudget-bottom>section:last-child{grid-column:1/-1}
            }
            @media(max-width:800px){
                .ibudget{grid-template-columns:1fr}.ibudget-nav{display:none}
                .ibudget-middle,.ibudget-bottom{grid-template-columns:1fr}
                .ibudget-actions{grid-template-columns:repeat(2,1fr)}
                .ibudget-art{display:none}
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
        const container = root.find(".ibudget-chart").empty();

        if (!rows.length) {
            container.html('<div class="ibudget-empty">No submitted consumption in the last 30 days</div>');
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
                    <title>${esc(date)}: ${esc(format_currency(value, currency))} · ${Number(r.orders)} records</title>
                </rect>
                ${i % Math.max(1, Math.ceil(rows.length / 5)) === 0
                    ? `<text x="${x}" y="178" font-size="10" fill="currentColor">${esc(date.slice(0, 5))}</text>`
                    : ""}
            `;
        }).join("");

        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="Budget consumption by reference date">
                <text x="35" y="12" font-size="11" fill="currentColor">
                    Peak: ${esc(format_currency(max, currency))}
                </text>
                <line x1="30" y1="155" x2="490" y2="155" stroke="#dce4e9"/>
                ${bars}
            </svg>
        `);
    }

    async function refresh() {
        root.find(".ibudget-note").text("Loading budget data…");

        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.budget_dashboard.get_data"
            });

            const money = value => esc(format_currency(value, d.currency));

            const cards = [
                ["Open Unconsumed Commitments",
                 d.open_commitments === null ? "Restricted" : money(d.open_commitments),
                 "Submitted · open commitments · all time", "briefcase", "#38a462"],
                ["Consumed Budget",
                 d.consumed === null ? "Restricted" : money(d.consumed),
                 "Submitted consumption · all time", "income", "#e49a37"],
                ["Supplementary Budgets", d.supplementary ?? "Restricted",
                 "Submitted documents · all time", "file", "#38a462"],
                ["Reappropriations", d.reappropriations ?? "Restricted",
                 "Submitted documents · all time", "file", "#e49a37"]
            ];

            root.find(".ibudget-cards").html(cards.map(
                ([title, value, sub, icon, color]) => `
                    <div class="ibudget-card">
                        <span style="color:${color}">${symbol(icon)}</span>
                        <div>
                            <label>${title}</label>
                            <div class="ibudget-number">${value}</div>
                            <small>${sub}</small>
                        </div>
                    </div>
                `
            ).join(""));

            root.find(".ibudget-summary").html([
                ["Commitment Records · All Time", d.commitment_count ?? "Restricted"],
                ["Consumption Records · All Time", d.consumption_count ?? "Restricted"],
                ["Consumed This Month",
                 d.month_consumed === null ? "Restricted" : money(d.month_consumed)],
                ["Reappropriation Amount · All Time",
                 d.reappropriation_amount === null ? "Restricted" : money(d.reappropriation_amount)]
            ].map(([label, value]) => `
                <div><span>${label}</span><strong>${value}</strong></div>
            `).join(""));

            root.find(".ibudget-recent").html(d.recent.length ? `
                <table>
                    <thead><tr>
                        <th>Record</th><th>Reference</th>
                        <th>Amount (${esc(d.currency)})</th><th>Status</th>
                    </tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-order="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(r.supplier_name)}</td>
                            <td>${money(r.base_grand_total)}</td>
                            <td><span class="ibudget-status">${esc(r.status)}</span></td>
                        </tr>
                    `).join("")}</tbody>
                </table>
            ` : '<div class="ibudget-empty">No budget consumption records yet</div>');

            if (d.consumption_access) {
                render_chart(d.trend, d.currency);
            } else {
                root.find(".ibudget-chart, .ibudget-recent")
                    .html('<div class="ibudget-empty">Consumed Budget read access required</div>');
            }
            root.find(".ibudget-note").text(
                `${d.company} · Live data available to your user · Refresh to update`
            );
        } catch (error) {
            root.find(".ibudget-note").text(
                "Could not load budget data. Check the error message."
            );
            console.error(error);
        }
    }

    root.on("click", "[data-order]", function (event) {
        event.preventDefault();
        frappe.set_route("Form", "Consumed Budget", this.dataset.order);
    });

    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};