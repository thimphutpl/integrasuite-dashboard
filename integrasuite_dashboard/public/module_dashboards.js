window.integrasuiteRenderDashboard = function(wrapper, module) {
    const accounting = module === "accounting";
    const title = accounting ? "Accounting" : "Stock";
    const esc = v => frappe.utils.escape_html(String(v ?? ""));
    const links = accounting
        ? ["Account", "Journal Entry", "Sales Invoice", "Purchase Invoice", "Payment Entry"]
        : ["Item", "Warehouse", "Stock Entry", "Stock Reconciliation", "Material Request"];
    const actions = accounting
        ? ["Journal Entry", "Payment Entry", "Sales Invoice", "Purchase Invoice", "Account"]
        : ["Stock Entry", "Stock Reconciliation", "Item", "Warehouse", "Material Request"];

    const page = frappe.ui.make_app_page({
        parent: wrapper, title, single_column: true
    });
    const root = $(`
        <div class="imd">
            <aside>
                <h4>${title} Home</h4>
                <div class="imd-selected">${title} Dashboard</div>
                ${links.map(dt => `<a href="#" data-list="${esc(dt)}">${esc(dt)}</a>`).join("")}
            </aside>
            <main>
                <header class="imd-banner">
                    <div class="imd-logo">⬡</div>
                    <div>
                        <strong>IntegraSuite Next ERP</strong>
                        <h1>${title} Module</h1>
                        <p>${accounting
                            ? "Manage finance, invoices, payments and accounting records"
                            : "Manage items, warehouses, stock movements and inventory value"}</p>
                    </div>
                </header>
                <div class="imd-note">Loading…</div>
                <div class="imd-cards"></div>
                <div class="imd-middle">
                    <section>
                        <h3>Quick Actions</h3>
                        <div class="imd-actions">
                            ${actions.map((dt, i) => `
                                <button class="imd-color-${i}" data-new="${esc(dt)}">
                                    ${frappe.utils.icon(accounting ? "file" : "package", "md")}
                                    <strong>${esc(dt)}</strong>
                                    <small>Create / Manage</small>
                                </button>`).join("")}
                        </div>
                    </section>
                    <section>
                        <h3>Module Navigation</h3>
                        ${links.map(dt => `<a class="imd-link" href="#" data-list="${esc(dt)}">${esc(dt)} <span>›</span></a>`).join("")}
                    </section>
                </div>
                <div class="imd-bottom">
                    <section>
                        <h3 class="imd-chart-title"></h3>
                        <small>Last 30 days · company currency</small>
                        <div class="imd-chart"></div>
                    </section>
                    <section>
                        <h3>Key ${title} Summary</h3>
                        <div class="imd-summary"></div>
                    </section>
                    <section>
                        <h3 class="imd-recent-title"></h3>
                        <div class="imd-recent"></div>
                    </section>
                </div>
            </main>
        </div>
    `).appendTo(page.main);

    root.prepend(`<style>
        .imd{display:grid;grid-template-columns:160px minmax(0,1fr);gap:18px}
        .imd main{min-width:0}
        .imd aside{padding:18px 10px;border-right:1px solid var(--border-color)}
        .imd aside h4{font-size:14px;font-weight:750;margin-bottom:20px}
        .imd aside a,.imd-selected{display:block;padding:11px;border-radius:8px;font-size:12px;margin:4px 0}
        .imd-selected{background:#e4f3fb;color:#245e78;font-weight:700}
        .imd-banner{display:flex;align-items:center;gap:20px;padding:27px;border:1px solid var(--border-color);border-radius:14px;background:linear-gradient(115deg,#f4fbff 72%,#e9f2e5 72%);color:#192f42}
        .imd-logo{font-size:58px;color:#12a7b5}
        .imd-banner strong{font-size:14px}
        .imd-banner h1{font-size:30px;font-weight:800;margin:4px 0}
        .imd-banner p{font-size:12px;margin:0}
        .imd-note{font-size:12px;color:var(--text-muted);margin:12px 0}
        .imd-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}
        .imd-card,.imd section{background:var(--card-bg);border:1px solid var(--border-color);border-radius:13px;padding:18px;min-width:0}
        .imd-card label{font-size:12px;font-weight:700}
        .imd-value{font-size:24px;font-weight:800;color:#27935b;overflow-wrap:anywhere}
        .imd small{display:block;color:var(--text-muted);font-size:10px}
        .imd-middle{display:grid;grid-template-columns:2.3fr 1fr;gap:12px;margin-bottom:12px}
        .imd h3{font-size:14px;font-weight:750;margin:0 0 15px}
        .imd-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
        .imd-actions button{border:0;border-radius:10px;padding:18px 5px;display:flex;flex-direction:column;align-items:center;gap:9px;cursor:pointer}
        .imd-actions strong{font-size:11px}.imd-actions small{color:inherit}
        .imd-color-0{background:#edf5ff;color:#365da9}
        .imd-color-1{background:#edf8ee;color:#33864e}
        .imd-color-2{background:#fff4e7;color:#be7e2c}
        .imd-color-3{background:#ecf8f6;color:#258778}
        .imd-color-4{background:#f3efff;color:#7554b9}
        .imd-link{display:block;font-size:12px;margin:10px 0}.imd-link span{float:right}
        .imd-bottom{display:grid;grid-template-columns:1.1fr .85fr 1.2fr;gap:12px}
        .imd-summary div{display:flex;justify-content:space-between;gap:12px;font-size:12px;padding:12px 0;border-bottom:1px solid var(--border-color)}
        .imd-recent{overflow:auto}.imd table{width:100%;font-size:11px}
        .imd td,.imd th{padding:10px 5px;white-space:nowrap;border-bottom:1px solid var(--border-color)}
        .imd-chart svg{width:100%;height:205px}
        .imd-empty{padding:40px 5px;text-align:center;color:var(--text-muted);font-size:12px}
        @media(max-width:1200px){
            .imd-cards{grid-template-columns:repeat(2,1fr)}
            .imd-bottom{grid-template-columns:1fr 1fr}
            .imd-bottom>section:last-child{grid-column:1/-1}
        }
        @media(max-width:800px){
            .imd{grid-template-columns:1fr}.imd aside{display:none}
            .imd-middle,.imd-bottom{grid-template-columns:1fr}
            .imd-actions{grid-template-columns:repeat(2,1fr)}
        }
    </style>`);

    root.on("click", "[data-new]", function() {
        frappe.new_doc(this.dataset.new);
    });
    root.on("click", "[data-list]", function(event) {
        event.preventDefault();
        frappe.set_route("List", this.dataset.list);
    });

    function chart(data) {
        const container = root.find(".imd-chart");
        if (!data.trend.length) {
            container.html('<div class="imd-empty">No records in this period</div>');
            return;
        }
        const peak = Math.max(...data.trend.flatMap(r => [Number(r[1]), Number(r[2])]), 1);
        const slot = 430 / data.trend.length;
        const width = slot * .34;
        const bars = data.trend.map((r, i) => {
            const x = 40 + i * slot;
            return [1, 2].map((s, j) => {
                const value = Math.max(Number(r[s]), 0);
                const h = value / peak * 125;
                return `<rect x="${x + j * width}" y="${150-h}" width="${width}" height="${h}" rx="2" fill="${j ? "#eaaa3c" : "#34aa6b"}">
                    <title>${esc(r[0])} · ${esc(data.series[j])}: ${esc(format_currency(value, data.currency))}</title>
                </rect>`;
            }).join("") + (
                i % Math.max(1, Math.ceil(data.trend.length / 4)) === 0
                    ? `<text x="${x}" y="170" font-size="10" fill="currentColor">${esc(r[0].slice(5))}</text>`
                    : ""
            );
        }).join("");
        container.html(`
            <svg viewBox="0 0 500 190" role="img" aria-label="${esc(data.chart_title)}">
                <text x="40" y="15" font-size="10" fill="currentColor">
                    Peak: ${esc(format_currency(peak, data.currency))}
                </text>
                <line x1="35" y1="150" x2="480" y2="150" stroke="#dce3e8"/>
                ${bars}
            </svg>
            <small>Green: ${esc(data.series[0])} · Amber: ${esc(data.series[1])}</small>
        `);
    }

    async function refresh() {
        root.find(".imd-note").text("Loading…");
        try {
            const {message: d} = await frappe.call({
                method: "integrasuite_dashboard.module_dashboards.get_data",
                args: {module}
            });
            const money = v => esc(format_currency(v, d.currency));

            root.find(".imd-cards").html(d.cards.map(([label,value,currency,sub]) => `
                <div class="imd-card">
                    <label>${esc(label)}</label>
                    <div class="imd-value">${currency ? money(value) : esc(value)}</div>
                    <small>${esc(sub)}</small>
                </div>`).join(""));

            root.find(".imd-summary").html(d.summary.map(([label,value,currency]) => `
                <div><span>${esc(label)}</span>
                <strong>${currency ? money(value) : esc(value)}</strong></div>
            `).join(""));

            root.find(".imd-chart-title").text(d.chart_title);
            root.find(".imd-recent-title").text(d.recent_title);
            chart(d);

            root.find(".imd-recent").html(d.recent.length ? `
                <table>
                    <thead><tr><th>Reference</th><th>Date</th><th>${esc(d.value_label)}</th><th>Status</th></tr></thead>
                    <tbody>${d.recent.map(r => `
                        <tr>
                            <td><a href="#" data-document="${esc(r.name)}">${esc(r.name)}</a></td>
                            <td>${esc(frappe.datetime.str_to_user(r.date))}</td>
                            <td>${money(r.value)}</td><td>${esc(r.status)}</td>
                        </tr>`).join("")}
                    </tbody>
                </table>` : '<div class="imd-empty">No records yet</div>');

            root.find("[data-document]").on("click", function(event) {
                event.preventDefault();
                frappe.set_route("Form", d.doctype, this.dataset.document);
            });
            root.find(".imd-note").text(
                `${d.company} · Records permitted for your user · Refresh to update`
            );
        } catch(error) {
            root.find(".imd-note").text("Could not load data. Check the error message.");
            console.error(error);
        }
    }
    page.set_primary_action("Refresh", refresh, "refresh");
    refresh();
};
